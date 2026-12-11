// ==================== MOCK DATA ====================
const TIME_SLOTS = [
  { id: '09:30', label: '09:30 AM', status: 'Available' },
  { id: '10:30', label: '10:30 AM', status: 'Available' },
  { id: '11:30', label: '11:30 AM', status: 'Filling Fast' },
  { id: '12:30', label: '12:30 PM', status: 'Sold Out', disabled: true },
  { id: '14:00', label: '02:00 PM', status: 'Available' },
  { id: '16:00', label: '04:00 PM', status: 'Available' },
  { id: '18:00', label: '06:00 PM', status: 'Peak Hour' },
  { id: '20:00', label: '08:00 PM', status: 'Available' }
];

const CAFE_TABLES = [
  // Window Zone
  { id: 'W1', name: 'W1', zone: 'Window View', seats: 2, tags: ['Window', 'Power Outlet'], bookedSlots: ['11:30'], x: 24, y: 48, w: 92, h: 68 },
  { id: 'W2', name: 'W2', zone: 'Window View', seats: 2, tags: ['Window', 'Power Outlet'], bookedSlots: [], x: 136, y: 48, w: 92, h: 68 },
  { id: 'W3', name: 'W3', zone: 'Window View', seats: 4, tags: ['Window', 'Sofa', 'Power Outlet'], bookedSlots: ['18:00'], x: 250, y: 48, w: 122, h: 68 },

  // Quiet Work Zone
  { id: 'Q1', name: 'Q1', zone: 'Quiet Work Zone', seats: 1, tags: ['Solo Desk', 'Power Outlet', 'Quiet'], bookedSlots: [], x: 24, y: 200, w: 84, h: 72 },
  { id: 'Q2', name: 'Q2', zone: 'Quiet Work Zone', seats: 2, tags: ['Power Outlet', 'Quiet'], bookedSlots: ['10:30'], x: 124, y: 200, w: 96, h: 72 },
  { id: 'Q3', name: 'Q3', zone: 'Quiet Work Zone', seats: 4, tags: ['Power Outlet', 'Meeting'], bookedSlots: [], x: 236, y: 200, w: 120, h: 72 },
  { id: 'Q4', name: 'Q4', zone: 'Quiet Work Zone', seats: 6, tags: ['Group Booth', 'Power Outlet'], bookedSlots: [], x: 24, y: 292, w: 160, h: 70 },

  // Patio Zone
  { id: 'P1', name: 'P1', zone: 'Outdoor Patio', seats: 2, tags: ['Pet-Friendly', 'Open Air'], bookedSlots: [], x: 430, y: 54, w: 96, h: 74 },
  { id: 'P2', name: 'P2', zone: 'Outdoor Patio', seats: 4, tags: ['Pet-Friendly', 'Shade'], bookedSlots: ['11:30'], x: 430, y: 150, w: 118, h: 82 },
  { id: 'P3', name: 'P3', zone: 'Outdoor Patio', seats: 6, tags: ['Group Table', 'Pet-Friendly'], bookedSlots: [], x: 430, y: 258, w: 128, h: 88 }
];

const MENU_ITEMS = [
  { id: 'm1', cat: 'Hot Coffee', emoji: '☕', name: 'Artisan Cappuccino', price: 220, desc: 'Double espresso with velvety steamed milk.', customizable: true },
  { id: 'm2', cat: 'Hot Coffee', emoji: '🤎', name: 'Caramel Flat White', price: 250, desc: 'Rich microfoam with house-made salted caramel.', customizable: true },
  { id: 'm3', cat: 'Cold Brew', emoji: '🧊', name: 'Iced Oat Latte', price: 260, desc: '18-hour cold brew concentrate over oat milk.', customizable: true, tag: 'Vegan' },
  { id: 'm4', cat: 'Cold Brew', emoji: '🍊', name: 'Espresso Tonic', price: 240, desc: 'Bright single-origin shot over botanical tonic.', customizable: false, tag: 'Vegan' },
  { id: 'm5', cat: 'Bakery', emoji: '🥐', name: 'Butter Croissant', price: 180, desc: 'Flaky French-butter pastry baked fresh.', customizable: false },
  { id: 'm6', cat: 'Bakery', emoji: '🧁', name: 'Almond Berry Muffin', price: 195, desc: 'Gluten-free almond flour muffin.', customizable: false, tag: 'GF' },
  { id: 'm7', cat: 'Breakfast', emoji: '🥑', name: 'Avocado Sourdough Toast', price: 340, desc: 'Smashed avo, chili flakes, poached egg or vegan.', customizable: true, tag: 'Vegan Option' },
  { id: 'm8', cat: 'Breakfast', emoji: '🥪', name: 'Pesto Grilled Panini', price: 320, desc: 'Basil pesto, mozzarella & sun-dried tomatoes.', customizable: false }
];

// ==================== STATE ====================
const state = {
  currentStep: 1,
  date: new Date().toISOString().split('T')[0],
  guests: 2,
  duration: 90,
  selectedSlot: '11:30',
  selectedTableId: null,
  lockSecondsLeft: 0,
  lockTimerInterval: null,
  activeCategory: 'All',
  cart: [],
  prepMode: 'on_arrival',
  paymentOption: 'full',
  customizingItem: null,
  // Live bookings shared with Staff & Kitchen view
  bookings: [
    {
      code: 'BS-4790',
      customer: 'Aarav M.',
      tableId: 'W1',
      slot: '11:30 AM',
      duration: 90,
      guests: 2,
      items: [{ name: 'Artisan Cappuccino', qty: 2, note: 'Oat Milk, Less Sugar' }],
      prepMode: 'on_arrival',
      arrivalState: 'on_way', // booked | on_way | checked_in | no_show
      kitchenState: 'preparing' // waiting | queued | preparing | ready
    }
  ],
  activeBookingCode: null
};

// ==================== DOM REFS ====================
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ==================== INITIALIZATION ====================
function init() {
  $('#bookingDate').value = state.date;
  bindNavigation();
  renderSlots();
  renderMenuCategories();
  renderMenu();
  renderStaffDashboard();
}

function bindNavigation() {
  // Customer vs Staff mode switch
  $$('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.mode-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.dataset.mode;
      $('#customerView').hidden = mode !== 'customer';
      $('#staffView').hidden = mode !== 'staff';
      if (mode === 'staff') {
        $('#staffAlertDot').hidden = true;
        renderStaffDashboard();
      }
    });
  });

  // Stepper clicks (only allow going back or to unlocked steps)
  $$('.step').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.step);
      if (target < state.currentStep) goToStep(target);
    });
  });

  $$('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => goToStep(Number(btn.dataset.goto)));
  });

  $('#bookingDate').addEventListener('change', (e) => { state.date = e.target.value; });
  $('#guestCount').addEventListener('change', (e) => {
    state.guests = Number(e.target.value);
    state.selectedTableId = null;
    if (state.currentStep === 2) renderFloorPlan();
  });
  $('#stayDuration').addEventListener('change', (e) => { state.duration = Number(e.target.value); });

  $('#toStep2Btn').addEventListener('click', () => {
    goToStep(2);
    renderFloorPlan();
  });

  $('#toStep3Btn').addEventListener('click', () => {
    goToStep(3);
    renderCart();
  });

  $$('input[name="prepMode"]').forEach((r) => {
    r.addEventListener('change', (e) => { state.prepMode = e.target.value; });
  });

  $('#paymentOption').addEventListener('change', (e) => {
    state.paymentOption = e.target.value;
    renderCart();
  });

  $('#confirmBookingBtn').addEventListener('click', openPaymentModal);
  $('#onMyWayBtn').addEventListener('click', triggerOnMyWay);
  $('#newBookingBtn').addEventListener('click', resetForNewBooking);

  // Payment modal controls
  $$('.gateway-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.gateway-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      updatePayBtnLabel();
    });
  });
  $('#closePayModalBtn').addEventListener('click', closePaymentModal);
  $('#cancelPayBtn').addEventListener('click', closePaymentModal);
  $('#paymentForm').addEventListener('submit', handlePaymentSubmit);

  // Modal controls
  $('#closeModalBtn').addEventListener('click', closeModal);
  $('#cancelModalBtn').addEventListener('click', closeModal);
  $('#addCustomItemBtn').addEventListener('click', addCustomizedItem);
}

function goToStep(stepNum) {
  state.currentStep = stepNum;
  $$('.panel').forEach((p, idx) => p.classList.toggle('active', idx + 1 === stepNum));
  $$('.step').forEach((s, idx) => {
    s.classList.toggle('active', idx + 1 === stepNum);
    s.classList.toggle('done', idx + 1 < stepNum);
  });
}

// ==================== STEP 1: SLOTS ====================
function renderSlots() {
  const grid = $('#slotGrid');
  grid.innerHTML = '';
  TIME_SLOTS.forEach((slot) => {
    const btn = document.createElement('button');
    btn.className = `slot-btn ${state.selectedSlot === slot.id ? 'selected' : ''}`;
    btn.disabled = !!slot.disabled;
    btn.innerHTML = `<strong>${slot.label}</strong><span>${slot.status}</span>`;
    btn.addEventListener('click', () => {
      state.selectedSlot = slot.id;
      state.selectedTableId = null;
      renderSlots();
    });
    grid.appendChild(btn);
  });
}

// ==================== STEP 2: FLOOR PLAN & LOCK TIMER ====================
function renderFloorPlan() {
  const slotObj = TIME_SLOTS.find((s) => s.id === state.selectedSlot);
  $('#mapSlotSummary').textContent = `${state.date} • ${slotObj.label} (${state.duration} mins) • ${state.guests} Guest(s)`;

  const plan = $('#floorPlan');
  plan.querySelectorAll('.table-node').forEach((n) => n.remove());

  CAFE_TABLES.forEach((t) => {
    const isBooked = t.bookedSlots.includes(state.selectedSlot) || t.seats < state.guests;
    const isSelected = state.selectedTableId === t.id;

    const node = document.createElement('button');
    node.className = `table-node ${isBooked ? 'booked' : ''} ${isSelected ? 'selected' : ''}`;
    node.style.left = `${t.x}px`;
    node.style.top = `${t.y}px`;
    node.style.width = `${t.w}px`;
    node.style.height = `${t.h}px`;
    node.disabled = isBooked;

    const subText = t.seats < state.guests ? `Max ${t.seats}` : `${t.seats} Seats`;
    node.innerHTML = `<strong>${t.name}</strong><span>${subText}</span>`;

    node.addEventListener('click', () => selectTable(t));
    plan.appendChild(node);
  });

  renderTableDetails();
}

function selectTable(table) {
  state.selectedTableId = table.id;
  startLockTimer(table.name);
  renderFloorPlan();
}

function renderTableDetails() {
  const box = $('#tableDetailBox');
  const nextBtn = $('#toStep3Btn');
  const table = CAFE_TABLES.find((t) => t.id === state.selectedTableId);

  if (!table) {
    box.className = 'empty-state';
    box.textContent = 'Click any available table on the floor map to inspect seats, amenities, and lock it for 7 minutes.';
    nextBtn.disabled = true;
    return;
  }

  box.className = 'table-detail-card';
  box.innerHTML = `
    <strong>Table ${table.name} — ${table.zone}</strong>
    <p class="muted" style="margin:4px 0 8px;">Capacity: Up to ${table.seats} guests • 15-min arrival grace period</p>
    <div class="tag-row">
      ${table.tags.map((tag) => `<span class="tag">${tag}</span>`).join('')}
    </div>
  `;
  nextBtn.disabled = false;
}

function startLockTimer(tableName) {
  clearInterval(state.lockTimerInterval);
  state.lockSecondsLeft = 7 * 60;
  $('#lockedTableName').textContent = tableName;
  $('#lockBanner').hidden = false;
  updateCountdownDisplay();

  state.lockTimerInterval = setInterval(() => {
    state.lockSecondsLeft -= 1;
    updateCountdownDisplay();
    if (state.lockSecondsLeft <= 0) {
      clearInterval(state.lockTimerInterval);
      $('#lockBanner').hidden = true;
      state.selectedTableId = null;
      alert('Your 7-minute table lock expired. Please re-select a table.');
      goToStep(2);
      renderFloorPlan();
    }
  }, 1000);
}

function updateCountdownDisplay() {
  const mins = String(Math.floor(state.lockSecondsLeft / 60)).padStart(2, '0');
  const secs = String(state.lockSecondsLeft % 60).padStart(2, '0');
  $('#lockCountdown').textContent = `${mins}:${secs}`;
}

// ==================== STEP 3: MENU & CART ====================
function renderMenuCategories() {
  const cats = ['All', ...new Set(MENU_ITEMS.map((i) => i.cat))];
  const tabs = $('#categoryTabs');
  tabs.innerHTML = '';
  cats.forEach((cat) => {
    const btn = document.createElement('button');
    btn.className = `cat-tab ${state.activeCategory === cat ? 'active' : ''}`;
    btn.textContent = cat;
    btn.addEventListener('click', () => {
      state.activeCategory = cat;
      renderMenuCategories();
      renderMenu();
    });
    tabs.appendChild(btn);
  });
}

function renderMenu() {
  const grid = $('#menuGrid');
  grid.innerHTML = '';
  const items = state.activeCategory === 'All'
    ? MENU_ITEMS
    : MENU_ITEMS.filter((i) => i.cat === state.activeCategory);

  items.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'menu-item';
    card.innerHTML = `
      <div>
        <div class="menu-item-top">
          <span class="menu-emoji">${item.emoji}</span>
          <span class="menu-price">₹${item.price}</span>
        </div>
        <strong>${item.name}</strong>
        ${item.tag ? `<span class="tag" style="margin-left:6px;">${item.tag}</span>` : ''}
        <p class="menu-desc">${item.desc}</p>
      </div>
      <button class="btn ghost sm">+ ${item.customizable ? 'Customize & Add' : 'Add'}</button>
    `;
    card.querySelector('button').addEventListener('click', () => {
      if (item.customizable) openCustomizeModal(item);
      else addToCart(item, 'Standard');
    });
    grid.appendChild(card);
  });
}

function openCustomizeModal(item) {
  state.customizingItem = item;
  $('#modalItemTitle').textContent = `${item.emoji} Customize ${item.name}`;
  $('#modalBody').innerHTML = `
    <label>Size
      <select id="optSize">
        <option value="Regular">Regular (+₹0)</option>
        <option value="Large">Large (+₹40)</option>
      </select>
    </label>
    <label>Milk / Base Preference
      <select id="optMilk">
        <option value="Whole Milk">Whole Milk</option>
        <option value="Oat Milk">Oat Milk</option>
        <option value="Almond Milk">Almond Milk</option>
        <option value="Dairy-Free / No Milk">Dairy-Free / No Milk</option>
      </select>
    </label>
    <label>Sugar / Spice / Allergy Note
      <input type="text" id="optNote" placeholder="e.g., Less sugar, no nuts" />
    </label>
  `;
  $('#customModal').hidden = false;
}

function closeModal() {
  $('#customModal').hidden = true;
  state.customizingItem = null;
}

function addCustomizedItem() {
  const item = state.customizingItem;
  if (!item) return;
  const size = $('#optSize').value;
  const milk = $('#optMilk').value;
  const note = $('#optNote').value.trim();
  const extraPrice = size === 'Large' ? 40 : 0;
  const details = [size, milk, note].filter(Boolean).join(' • ');

  addToCart({ ...item, price: item.price + extraPrice }, details);
  closeModal();
}

function addToCart(item, note) {
  const existing = state.cart.find((c) => c.id === item.id && c.note === note);
  if (existing) existing.qty += 1;
  else state.cart.push({ id: item.id, name: item.name, price: item.price, qty: 1, note });
  renderCart();
}

function removeFromCart(index) {
  state.cart.splice(index, 1);
  renderCart();
}

function renderCart() {
  const slotObj = TIME_SLOTS.find((s) => s.id === state.selectedSlot);
  $('#cartMeta').innerHTML = `Table <strong>${state.selectedTableId || '-'}</strong> • ${slotObj.label} (${state.duration}m)`;

  const list = $('#cartItems');
  if (state.cart.length === 0) {
    list.innerHTML = '<div class="empty-state">No food added yet. You can pre-order now or book table-only.</div>';
  } else {
    list.innerHTML = '';
    state.cart.forEach((c, idx) => {
      const row = document.createElement('div');
      row.className = 'cart-row';
      row.innerHTML = `
        <div>
          <strong>${c.qty}× ${c.name}</strong>
          <small>${c.note}</small>
        </div>
        <div>
          <span>₹${c.price * c.qty}</span>
          <button class="icon-btn" title="Remove" style="font-size:0.9rem;margin-left:6px;">✕</button>
        </div>
      `;
      row.querySelector('button').addEventListener('click', () => removeFromCart(idx));
      list.appendChild(row);
    });
  }

  const foodTotal = state.cart.reduce((sum, c) => sum + c.price * c.qty, 0);
  const payableNow = state.paymentOption === 'deposit' ? 150 : foodTotal;
  $('#cartTotals').innerHTML = `
    <div class="total-line"><span>Pre-Order Food Total</span><span>₹${foodTotal}</span></div>
    <div class="total-line grand"><span>Payable Now (${state.paymentOption === 'deposit' ? 'Table Deposit' : 'Full Pre-Pay'})</span><span>₹${payableNow}</span></div>
  `;
}

// ==================== STEP 4: PAYMENT, QR PASS & STAFF SYNC ====================
function getPayableAmount() {
  const foodTotal = state.cart.reduce((sum, c) => sum + c.price * c.qty, 0);
  return state.paymentOption === 'deposit' ? 150 : foodTotal;
}

function updatePayBtnLabel() {
  const gw = $('.gateway-btn.active')?.dataset.gw || 'Razorpay';
  $('#submitPayBtn').textContent = `Pay ₹${getPayableAmount()} via ${gw}`;
}

function openPaymentModal() {
  const amt = getPayableAmount();
  $('#payAmountSummary').innerHTML = `<strong>Amount Due:</strong> ₹${amt} <span class="muted">(${state.paymentOption === 'deposit' ? 'Table Deposit' : 'Full Pre-Pay'})</span>`;
  $('#payError').hidden = true;
  updatePayBtnLabel();
  $('#paymentModal').hidden = false;
}

function closePaymentModal() {
  $('#paymentModal').hidden = true;
}

function handlePaymentSubmit(e) {
  e.preventDefault();
  const email = $('#payEmail').value.trim();
  const phone = $('#payPhone').value.trim();
  if (!email && !phone) {
    $('#payError').textContent = 'Please enter an email or phone number to receive your QR pass.';
    $('#payError').hidden = false;
    return;
  }
  $('#payError').hidden = true;
  const gw = $('.gateway-btn.active')?.dataset.gw || 'Razorpay';
  const submitBtn = $('#submitPayBtn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Processing Payment...';

  setTimeout(() => {
    submitBtn.disabled = false;
    closePaymentModal();
    confirmBooking({
      gateway: gw,
      txnId: (gw === 'Razorpay' ? 'pay_' : 'pi_') + Math.random().toString(36).slice(2, 10).toUpperCase(),
      amount: getPayableAmount(),
      email,
      phone
    });
  }, 900);
}

function confirmBooking(paymentInfo) {
  clearInterval(state.lockTimerInterval);
  $('#lockBanner').hidden = true;

  const slotObj = TIME_SLOTS.find((s) => s.id === state.selectedSlot);
  const code = 'BS-' + Math.floor(1000 + Math.random() * 9000);
  state.activeBookingCode = code;

  const newBooking = {
    code,
    customer: 'You (Guest)',
    tableId: state.selectedTableId,
    slot: slotObj.label,
    duration: state.duration,
    guests: state.guests,
    items: state.cart.map((c) => ({ name: c.name, qty: c.qty, note: c.note })),
    prepMode: state.prepMode,
    arrivalState: 'booked',
    kitchenState: state.prepMode === 'exact_time' ? 'queued' : 'waiting'
  };

  state.bookings.unshift(newBooking);
  $('#staffAlertDot').hidden = false;

  // Populate Ticket
  $('#ticketCode').textContent = `#${code}`;
  $('#ticketSlotInfo').textContent = `${state.date} • ${slotObj.label} (${state.duration} mins) • Table ${state.selectedTableId}`;

  const itemSummary = newBooking.items.length
    ? newBooking.items.map((i) => `${i.qty}× ${i.name} (${i.note})`).join('<br>')
    : 'Table-only reservation (no pre-ordered food)';

  const notifyTargets = [paymentInfo?.email, paymentInfo?.phone].filter(Boolean).join(' & ');
  const payBanner = paymentInfo
    ? `<div class="notify-banner">✓ Paid ₹${paymentInfo.amount} via ${paymentInfo.gateway} (${paymentInfo.txnId})<br>✓ QR Pass sent to ${notifyTargets}</div>`
    : '';

  $('#ticketDetails').innerHTML = `
    ${payBanner}
    <div><strong>Guests:</strong> ${state.guests}</div>
    <div><strong>Prep Trigger:</strong> ${state.prepMode === 'on_arrival' ? 'Starts when you tap "I\'m 10 Mins Away" or Check In' : 'Scheduled for arrival time'}</div>
    <div><strong>Pre-Order:</strong><br>${itemSummary}</div>
  `;

  const resendBtn = $('#resendQrBtn');
  resendBtn.hidden = !paymentInfo;
  resendBtn.onclick = () => {
    $('#customerLiveStatus').textContent = `QR Pass re-sent to ${notifyTargets}`;
  };

  $('#onMyWayBtn').disabled = false;
  $('#onMyWayBtn').textContent = '🚶 I\'m 10 Mins Away (Start Coffee)';
  $('#customerLiveStatus').textContent = '';

  drawPseudoQR(code);
  goToStep(4);
  renderStaffDashboard();
}

function triggerOnMyWay() {
  const booking = state.bookings.find((b) => b.code === state.activeBookingCode);
  if (!booking) return;
  booking.arrivalState = 'on_way';
  if (booking.items.length > 0) booking.kitchenState = 'queued';

  $('#onMyWayBtn').disabled = true;
  $('#onMyWayBtn').textContent = '✓ Barista Notified!';
  $('#customerLiveStatus').textContent = 'Live Update: Kitchen received your "10 mins away" alert. Switch to Staff & Kitchen tab to see it!';
  $('#staffAlertDot').hidden = false;
  renderStaffDashboard();
}

function resetForNewBooking() {
  state.selectedTableId = null;
  state.cart = [];
  state.activeBookingCode = null;
  goToStep(1);
  renderSlots();
}

function drawPseudoQR(seedText) {
  const canvas = $('#qrCanvas');
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cells = 16;
  const size = canvas.width / cells;
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) hash = seedText.charCodeAt(i) + ((hash << 5) - hash);

  ctx.fillStyle = '#231914';
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const isCorner = (r < 4 && c < 4) || (r < 4 && c >= cells - 4) || (r >= cells - 4 && c < 4);
      const val = Math.abs(Math.sin(hash + r * 31 + c * 17));
      if (isCorner || val > 0.52) {
        ctx.fillRect(c * size, r * size, size - 1, size - 1);
      }
    }
  }
}

// ==================== STAFF & KITCHEN DASHBOARD ====================
function renderStaffDashboard() {
  const hostList = $('#hostBookingsList');
  const kitchenList = $('#kitchenQueueList');
  hostList.innerHTML = '';
  kitchenList.innerHTML = '';

  state.bookings.forEach((b) => {
    // Host Card
    const hCard = document.createElement('div');
    hCard.className = `staff-card ${b.arrivalState === 'on_way' ? 'urgent' : ''}`;
    hCard.innerHTML = `
      <div class="staff-card-head">
        <strong>#${b.code} • Table ${b.tableId} (${b.guests}p)</strong>
        <span class="status-pill ${b.arrivalState}">${b.arrivalState.replace('_', ' ').toUpperCase()}</span>
      </div>
      <div class="muted" style="margin:0;">${b.customer} • ${b.slot} (${b.duration}m)</div>
      <div class="staff-actions">
        <button class="btn primary sm" data-act="checkin">Scan QR / Check In</button>
        <button class="btn ghost sm" data-act="noshow">Mark No-Show</button>
      </div>
    `;
    hCard.querySelector('[data-act="checkin"]').addEventListener('click', () => {
      b.arrivalState = 'checked_in';
      if (b.items.length > 0 && b.kitchenState === 'waiting') b.kitchenState = 'queued';
      renderStaffDashboard();
    });
    hCard.querySelector('[data-act="noshow"]').addEventListener('click', () => {
      b.arrivalState = 'no_show';
      renderStaffDashboard();
    });
    hostList.appendChild(hCard);

    // Kitchen Card (only if food items exist)
    if (b.items.length > 0) {
      const kCard = document.createElement('div');
      kCard.className = `staff-card ${b.kitchenState === 'queued' ? 'urgent' : ''}`;
      kCard.innerHTML = `
        <div class="staff-card-head">
          <strong>#${b.code} • Table ${b.tableId}</strong>
          <span class="status-pill ${b.kitchenState}">${b.kitchenState.toUpperCase()}</span>
        </div>
        <div style="font-size:0.86rem;margin:6px 0;">
          ${b.items.map((i) => `<div>• <strong>${i.qty}× ${i.name}</strong> <span class="muted">(${i.note})</span></div>`).join('')}
        </div>
        <div class="muted" style="margin:0;font-size:0.78rem;">
          ${b.kitchenState === 'waiting' ? '⏳ Holding until guest taps "I\'m 10 mins away" or checks in' : '🔥 Active in prep queue'}
        </div>
        <div class="staff-actions">
          <button class="btn accent sm" data-k="preparing">Start Preparing</button>
          <button class="btn primary sm" data-k="ready">Mark Ready</button>
        </div>
      `;
      kCard.querySelector('[data-k="preparing"]').addEventListener('click', () => {
        b.kitchenState = 'preparing';
        renderStaffDashboard();
      });
      kCard.querySelector('[data-k="ready"]').addEventListener('click', () => {
        b.kitchenState = 'ready';
        renderStaffDashboard();
      });
      kitchenList.appendChild(kCard);
    }
  });
}

init();
