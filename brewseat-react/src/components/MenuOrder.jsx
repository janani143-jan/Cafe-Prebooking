import { useState } from 'react';
import { MENU_ITEMS } from '../data/mockData';

export default function MenuOrder({
  selectedTableId,
  slotLabel,
  duration,
  cart,
  onAddToCart,
  onRemoveFromCart,
  prepMode,
  onChangePrepMode,
  paymentOption,
  onChangePaymentOption,
  onConfirm,
  onBack,
}) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [customizingItem, setCustomizingItem] = useState(null);
  const [optSize, setOptSize] = useState('Regular');
  const [optMilk, setOptMilk] = useState('Whole Milk');
  const [optNote, setOptNote] = useState('');

  const categories = ['All', ...new Set(MENU_ITEMS.map((i) => i.cat))];
  const visibleItems =
    activeCategory === 'All' ? MENU_ITEMS : MENU_ITEMS.filter((i) => i.cat === activeCategory);

  const foodTotal = cart.reduce((sum, c) => sum + c.price * c.qty, 0);
  const payableNow = paymentOption === 'deposit' ? 150 : foodTotal;

  const openModal = (item) => {
    setCustomizingItem(item);
    setOptSize('Regular');
    setOptMilk('Whole Milk');
    setOptNote('');
  };

  const handleAddCustomized = () => {
    if (!customizingItem) return;
    const extraPrice = optSize === 'Large' ? 40 : 0;
    const details = [optSize, optMilk, optNote.trim()].filter(Boolean).join(' • ');
    onAddToCart({ ...customizingItem, price: customizingItem.price + extraPrice }, details);
    setCustomizingItem(null);
  };

  return (
    <>
      <div className="panel-grid map-layout">
        <div className="card">
          <div className="menu-header">
            <div>
              <h2>Pre-Order Food &amp; Coffee</h2>
              <p className="muted">Customize your drinks &amp; meals. Skip the counter line when you arrive.</p>
            </div>
            <div className="category-tabs">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`cat-tab ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="menu-grid">
            {visibleItems.map((item) => (
              <div key={item.id} className="menu-item">
                <div>
                  <div className="menu-item-top">
                    <span className="menu-emoji">{item.emoji}</span>
                    <span className="menu-price">₹{item.price}</span>
                  </div>
                  <strong>{item.name}</strong>
                  {item.tag && (
                    <span className="tag" style={{ marginLeft: 6 }}>
                      {item.tag}
                    </span>
                  )}
                  <p className="menu-desc">{item.desc}</p>
                </div>
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={() => (item.customizable ? openModal(item) : onAddToCart(item, 'Standard'))}
                >
                  + {item.customizable ? 'Customize & Add' : 'Add'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <aside className="card summary-card">
          <h3>Your Pre-Order Cart</h3>
          <div className="cart-meta">
            Table <strong>{selectedTableId || '-'}</strong> • {slotLabel} ({duration}m)
          </div>

          <div className="cart-items">
            {cart.length === 0 ? (
              <div className="empty-state">
                No food added yet. You can pre-order now or book table-only.
              </div>
            ) : (
              cart.map((c, idx) => (
                <div key={`${c.id}-${c.note}`} className="cart-row">
                  <div>
                    <strong>
                      {c.qty}× {c.name}
                    </strong>
                    <small>{c.note}</small>
                  </div>
                  <div>
                    <span>₹{c.price * c.qty}</span>
                    <button
                      type="button"
                      className="icon-btn"
                      title="Remove"
                      style={{ fontSize: '0.9rem', marginLeft: 6 }}
                      onClick={() => onRemoveFromCart(idx)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="prep-trigger-box">
            <label className="prep-label">When should we prepare your order?</label>
            <label className="radio-card">
              <input
                type="radio"
                name="prepMode"
                value="on_arrival"
                checked={prepMode === 'on_arrival'}
                onChange={(e) => onChangePrepMode(e.target.value)}
              />
              <div>
                <strong>When I tap &ldquo;I&apos;m 10 mins away&rdquo; or Check In</strong>
                <small>Recommended — keeps espresso &amp; food hot</small>
              </div>
            </label>
            <label className="radio-card">
              <input
                type="radio"
                name="prepMode"
                value="exact_time"
                checked={prepMode === 'exact_time'}
                onChange={(e) => onChangePrepMode(e.target.value)}
              />
              <div>
                <strong>Ready at my exact booking time</strong>
                <small>Best for grab-and-go or tight schedules</small>
              </div>
            </label>
          </div>

          <div className="payment-mode-box">
            <label className="prep-label">Payment Option</label>
            <select value={paymentOption} onChange={(e) => onChangePaymentOption(e.target.value)}>
              <option value="full">Pay Full Amount Now (Fastest Check-In)</option>
              <option value="deposit">Pay ₹150 Table Deposit Now (Balance at Cafe)</option>
            </select>
          </div>

          <div className="totals">
            <div className="total-line">
              <span>Pre-Order Food Total</span>
              <span>₹{foodTotal}</span>
            </div>
            <div className="total-line grand">
              <span>Payable Now ({paymentOption === 'deposit' ? 'Table Deposit' : 'Full Pre-Pay'})</span>
              <span>₹{payableNow}</span>
            </div>
          </div>

          <div className="actions-stack">
            <button type="button" className="btn primary" onClick={onConfirm}>
              Confirm &amp; Get QR Pass
            </button>
            <button type="button" className="btn ghost" onClick={onBack}>
              ← Change Table
            </button>
          </div>
        </aside>
      </div>

      {customizingItem && (
        <div className="modal-backdrop">
          <div className="modal" role="dialog" aria-modal="true">
            <div className="modal-head">
              <h3>
                {customizingItem.emoji} Customize {customizingItem.name}
              </h3>
              <button type="button" className="icon-btn" onClick={() => setCustomizingItem(null)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <label>
                Size
                <select value={optSize} onChange={(e) => setOptSize(e.target.value)}>
                  <option value="Regular">Regular (+₹0)</option>
                  <option value="Large">Large (+₹40)</option>
                </select>
              </label>
              <label>
                Milk / Base Preference
                <select value={optMilk} onChange={(e) => setOptMilk(e.target.value)}>
                  <option value="Whole Milk">Whole Milk</option>
                  <option value="Oat Milk">Oat Milk</option>
                  <option value="Almond Milk">Almond Milk</option>
                  <option value="Dairy-Free / No Milk">Dairy-Free / No Milk</option>
                </select>
              </label>
              <label>
                Sugar / Spice / Allergy Note
                <input
                  type="text"
                  value={optNote}
                  onChange={(e) => setOptNote(e.target.value)}
                  placeholder="e.g., Less sugar, no nuts"
                />
              </label>
            </div>
            <div className="modal-foot">
              <button type="button" className="btn ghost" onClick={() => setCustomizingItem(null)}>
                Cancel
              </button>
              <button type="button" className="btn primary" onClick={handleAddCustomized}>
                Add to Pre-Order
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
