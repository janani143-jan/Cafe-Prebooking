const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

// Enable WAL mode for better concurrency
db.pragma('journal_mode = WAL');

// Create initial tables tailored to BrewSeat cafe bookings/items
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    table_number TEXT DEFAULT 'T1',
    status TEXT DEFAULT 'confirmed',
    amount REAL DEFAULT 0,
    user_email TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'customer',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT NOT NULL,
    txn_id TEXT,
    gateway TEXT NOT NULL,
    amount REAL NOT NULL,
    status TEXT DEFAULT 'created',
    mode TEXT DEFAULT 'sandbox',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed 2 sample rows if the items table is empty
const rowCount = db.prepare('SELECT COUNT(*) AS count FROM items').get().count;
if (rowCount === 0) {
  const insert = db.prepare(
    'INSERT INTO items (title, table_number, status, amount) VALUES (?, ?, ?, ?)'
  );
  insert.run('Iced Caramel Latte + Croissant (Aarav)', 'T2', 'confirmed', 420);
  insert.run('Pour-Over Coffee + Avocado Toast (Meera)', 'T5', 'preparing', 560);
}

module.exports = db;
