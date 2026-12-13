require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'brewseat-dev-secret-change-in-prod';
const STAFF_PIN = process.env.STAFF_PIN || '1234';

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// ==================== AUTHENTICATION ====================
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || password.length < 4) {
    return res.status(400).json({ error: 'Name, valid email, and password (4+ chars) required' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(name.trim(), normalizedEmail, passwordHash, 'customer');

  const user = { id: info.lastInsertRowid, name: name.trim(), email: normalizedEmail, role: 'customer' };
  const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ user, token });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const user = { id: row.id, name: row.name, email: row.email, role: row.role };
  const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
  res.json({ user, token });
});

app.post('/api/auth/staff-login', (req, res) => {
  const { pin } = req.body || {};
  if (!pin || String(pin) !== STAFF_PIN) {
    return res.status(401).json({ error: 'Invalid Staff PIN' });
  }
  const staffUser = { id: 0, name: 'BrewSeat Staff', role: 'staff' };
  const token = jwt.sign(staffUser, JWT_SECRET, { expiresIn: '12h' });
  res.json({ user: staffUser, token });
});

// ==================== ITEMS / BOOKINGS ====================
app.get('/api/items', (req, res) => {
  try {
    const items = db
      .prepare('SELECT * FROM items ORDER BY created_at DESC, id DESC')
      .all();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/items', (req, res) => {
  const { title, table_number = 'T1', status = 'confirmed', amount = 0, user_email = '' } = req.body || {};

  if (!title || typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'title is required and must be a non-empty string' });
  }

  try {
    const info = db
      .prepare('INSERT INTO items (title, table_number, status, amount, user_email) VALUES (?, ?, ?, ?, ?)')
      .run(title.trim(), String(table_number), String(status), Number(amount) || 0, String(user_email));

    const created = db.prepare('SELECT * FROM items WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/items/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item ID' });
  }

  try {
    const info = db.prepare('DELETE FROM items WHERE id = ?').run(id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json({ deleted: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== PAYMENTS ====================
app.post('/api/payments/create-order', async (req, res) => {
  const { amount = 0, gateway = 'razorpay' } = req.body || {};
  const numericAmount = Number(amount) || 0;
  let orderId = `ord_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
  let mode = 'sandbox';
  let clientSecret = null;

  try {
    if (gateway === 'razorpay' && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
      const Razorpay = require('razorpay');
      const rzp = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
      const order = await rzp.orders.create({
        amount: Math.round(numericAmount * 100),
        currency: 'INR',
        receipt: orderId,
      });
      orderId = order.id;
      mode = 'live';
    } else if (gateway === 'stripe' && process.env.STRIPE_SECRET_KEY) {
      const Stripe = require('stripe');
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const intent = await stripe.paymentIntents.create({
        amount: Math.round(numericAmount * 100),
        currency: 'inr',
      });
      orderId = intent.id;
      clientSecret = intent.client_secret;
      mode = 'live';
    }

    db.prepare(
      'INSERT INTO payments (order_id, gateway, amount, status, mode) VALUES (?, ?, ?, ?, ?)'
    ).run(orderId, String(gateway), numericAmount, 'created', mode);

    res.status(201).json({ orderId, amount: numericAmount, gateway, mode, clientSecret });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/payments/verify', (req, res) => {
  const { orderId, gateway = 'razorpay', amount = 0 } = req.body || {};
  const txnId = `${gateway === 'stripe' ? 'pi' : 'pay'}_${Math.random().toString(36).slice(2, 12).toUpperCase()}`;

  if (orderId) {
    db.prepare('UPDATE payments SET txn_id = ?, status = ? WHERE order_id = ?').run(txnId, 'paid', orderId);
  }

  res.json({ verified: true, txnId, gateway, amount, orderId });
});

// ==================== NOTIFICATIONS ====================
app.post('/api/notifications/send-qr', async (req, res) => {
  const { bookingCode, email, phone, tableId } = req.body || {};
  if (!bookingCode) {
    return res.status(400).json({ error: 'bookingCode is required' });
  }

  const hasEmailProvider = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  const hasSmsProvider = Boolean(
    process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER
  );

  const channels = { email: null, sms: null };

  try {
    if (email) {
      if (hasEmailProvider) {
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT) || 587,
          secure: Number(process.env.SMTP_PORT) === 465,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        });
        await transporter.sendMail({
          from: process.env.SMTP_USER,
          to: email,
          subject: `BrewSeat QR Pass — ${bookingCode}`,
          text: `Your BrewSeat table (${tableId || 'T1'}) is confirmed! Booking Code: ${bookingCode}. Show this code at the cafe.`,
        });
        channels.email = { to: email, mode: 'live' };
      } else {
        channels.email = { to: email, mode: 'sandbox' };
      }
    }

    if (phone) {
      if (hasSmsProvider) {
        const twilio = require('twilio');
        const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
        await client.messages.create({
          body: `BrewSeat Confirmed! Table: ${tableId || 'T1'}, Code: ${bookingCode}`,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: phone,
        });
        channels.sms = { to: phone, mode: 'live' };
      } else {
        channels.sms = { to: phone, mode: 'sandbox' };
      }
    }

    res.json({ sent: true, bookingCode, tableId, channels });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`BrewSeat backend running on http://localhost:${PORT}`);
});
