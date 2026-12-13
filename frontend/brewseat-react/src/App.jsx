import { useEffect, useState } from 'react';
import { INITIAL_BOOKINGS, TIME_SLOTS } from './data/mockData';
import FloorMap from './components/FloorMap';
import MenuOrder from './components/MenuOrder';
import QrPass from './components/QrPass';
import StaffDashboard from './components/StaffDashboard';
import PaymentModal from './components/PaymentModal';
import AuthModal from './components/AuthModal';
import {
  checkHealth,
  fetchItems,
  createItem,
  createPaymentOrder,
  verifyPayment,
  sendQrNotification,
} from './api';

export default function App() {
  const [mode, setMode] = useState('customer');
  const [staffAlert, setStaffAlert] = useState(false);

  const [step, setStep] = useState(1);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [guests, setGuests] = useState(2);
  const [duration, setDuration] = useState(90);
  const [selectedSlot, setSelectedSlot] = useState('11:30');
  const [selectedTableId, setSelectedTableId] = useState(null);

  const [lockSeconds, setLockSeconds] = useState(0);
  const [cart, setCart] = useState([]);
  const [prepMode, setPrepMode] = useState('on_arrival');
  const [paymentOption, setPaymentOption] = useState('full');

  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [activeBookingCode, setActiveBookingCode] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [backendConnected, setBackendConnected] = useState(false);
  const [user, setUser] = useState(null);
  const [staffUnlocked, setStaffUnlocked] = useState(false);
  const [authModalTab, setAuthModalTab] = useState(null);

  useEffect(() => {
    let active = true;
    checkHealth()
      .then(() => fetchItems())
      .then((items) => {
        if (!active) return;
        setBackendConnected(true);
        if (Array.isArray(items) && items.length > 0) {
          const mapped = items.map((item) => ({
            code: `DB-${item.id}`,
            customer: item.title,
            tableId: item.table_number || 'T1',
            slot: '11:30 AM',
            duration: 90,
            guests: 2,
            items: [{ name: item.title, qty: 1, note: '' }],
            prepMode: 'on_arrival',
            payment: { amount: item.amount || 0, gateway: 'SQLite' },
            arrivalState: 'booked',
            kitchenState: item.status === 'preparing' ? 'preparing' : 'waiting',
          }));
          setBookings((prev) => {
            const existingCodes = new Set(prev.map((b) => b.code));
            const fresh = mapped.filter((m) => !existingCodes.has(m.code));
            return [...fresh, ...prev];
          });
        }
      })
      .catch(() => {
        if (active) setBackendConnected(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const slotObj = TIME_SLOTS.find((s) => s.id === selectedSlot) || TIME_SLOTS[0];
  const activeBooking = bookings.find((b) => b.code === activeBookingCode);

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockSeconds((prev) => {
        if (prev <= 1) {
          setSelectedTableId(null);
          setStep(2);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  const handleSelectTable = (table) => {
    setSelectedTableId(table.id);
    setLockSeconds(7 * 60);
  };

  const handleAddToCart = (item, note) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id && c.note === note);
      if (existing) {
        return prev.map((c) =>
          c.id === item.id && c.note === note ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [...prev, { id: item.id, name: item.name, price: item.price, qty: 1, note }];
    });
  };

  const handleRemoveFromCart = (idx) => {
    setCart((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleConfirmBooking = (paymentInfo) => {
    setShowPaymentModal(false);
    setLockSeconds(0);
    const code = 'BS-' + Math.floor(1000 + Math.random() * 9000);
    const newBooking = {
      code,
      customer: user?.name || 'You (Guest)',
      tableId: selectedTableId,
      slot: slotObj.label,
      duration,
      guests,
      items: cart.map((c) => ({ name: c.name, qty: c.qty, note: c.note })),
      prepMode,
      payment: paymentInfo,
      arrivalState: 'booked',
      kitchenState: prepMode === 'exact_time' ? 'queued' : 'waiting',
    };
    setBookings((prev) => [newBooking, ...prev]);
    setActiveBookingCode(code);
    setStaffAlert(true);
    setStep(4);

    // Persist booking to SQLite backend
    const itemSummary =
      cart.length > 0
        ? cart.map((c) => `${c.qty}x ${c.name}`).join(', ')
        : `Table ${selectedTableId} Reservation`;
    createItem({
      title: `${itemSummary} (${code})`,
      table_number: selectedTableId || 'T1',
      status: prepMode === 'exact_time' ? 'queued' : 'confirmed',
      amount: paymentInfo?.amount || 0,
      user_email: user?.email || paymentInfo?.email || '',
    }).catch(() => {});

    createPaymentOrder({
      amount: paymentInfo?.amount || 0,
      gateway: paymentInfo?.gateway || 'razorpay',
    })
      .then((ord) =>
        verifyPayment({
          orderId: ord.orderId,
          gateway: paymentInfo?.gateway || 'razorpay',
          amount: paymentInfo?.amount || 0,
        })
      )
      .catch(() => {});

    sendQrNotification({
      bookingCode: code,
      email: paymentInfo?.email || user?.email || '',
      phone: paymentInfo?.phone || '',
      tableId: selectedTableId || 'T1',
    }).catch(() => {});
  };

  const handleTriggerOnMyWay = (code) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.code === code
          ? {
              ...b,
              arrivalState: 'on_way',
              kitchenState: b.items.length > 0 ? 'queued' : b.kitchenState,
            }
          : b
      )
    );
    setStaffAlert(true);
  };

  const handleUpdateArrival = (code, arrivalState) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.code === code
          ? {
              ...b,
              arrivalState,
              kitchenState:
                arrivalState === 'checked_in' && b.items.length > 0 && b.kitchenState === 'waiting'
                  ? 'queued'
                  : b.kitchenState,
            }
          : b
      )
    );
  };

  const handleUpdateKitchen = (code, kitchenState) => {
    setBookings((prev) =>
      prev.map((b) => (b.code === code ? { ...b, kitchenState } : b))
    );
  };

  const handleNewBooking = () => {
    setSelectedTableId(null);
    setCart([]);
    setActiveBookingCode(null);
    setStep(1);
  };

  const lockMins = String(Math.floor(lockSeconds / 60)).padStart(2, '0');
  const lockSecs = String(lockSeconds % 60).padStart(2, '0');

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-icon">☕</span>
            <div>
              <div className="brand-name">BrewSeat</div>
              <div className="brand-sub">Roastery &amp; Work Cafe • Downtown</div>
            </div>
          </div>

          <nav className="mode-switch" aria-label="Application View">
            <button
              type="button"
              className={`mode-btn ${mode === 'customer' ? 'active' : ''}`}
              onClick={() => setMode('customer')}
            >
              Customer App
            </button>
            <button
              type="button"
              className={`mode-btn ${mode === 'staff' ? 'active' : ''}`}
              onClick={() => {
                if (!staffUnlocked) {
                  setAuthModalTab('staff');
                  return;
                }
                setMode('staff');
                setStaffAlert(false);
              }}
            >
              {staffUnlocked ? 'Staff & Kitchen' : '🔒 Staff & Kitchen'}
              {staffAlert && <span className="badge-dot" />}
            </button>
            <button
              type="button"
              className="mode-btn"
              onClick={() => (user ? setUser(null) : setAuthModalTab('customer'))}
              title={user ? 'Click to sign out' : 'Sign in or create account'}
            >
              {user ? `👤 ${user.name} (Sign Out)` : 'Sign In'}
            </button>
          </nav>
        </div>
      </header>

      {mode === 'customer' ? (
        <main className="container">
          <section className="booking-header">
            <div className="stepper">
              {[
                { num: 1, label: 'Time & Guests' },
                { num: 2, label: 'Pick Table' },
                { num: 3, label: 'Pre-Order Food' },
                { num: 4, label: 'QR Pass' },
              ].map((s) => (
                <button
                  key={s.num}
                  type="button"
                  className={`step ${step === s.num ? 'active' : ''} ${step > s.num ? 'done' : ''}`}
                  onClick={() => s.num < step && setStep(s.num)}
                >
                  <span className="step-num">{s.num}</span> {s.label}
                </button>
              ))}
            </div>

            {lockSeconds > 0 && selectedTableId && (
              <div className="lock-banner">
                <span className="lock-pulse" />
                <span>
                  Table <strong>{selectedTableId}</strong> locked for{' '}
                  <strong>
                    {lockMins}:{lockSecs}
                  </strong>
                </span>
              </div>
            )}
          </section>

          {step === 1 && (
            <div className="panel-grid">
              <div className="card">
                <h2>When are you visiting?</h2>
                <p className="muted">
                  Select your arrival slot and stay duration, just like picking a movie showtime.
                </p>

                <div className="form-row">
                  <label className="field">
                    <span>Date</span>
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                  </label>
                  <label className="field">
                    <span>Guests</span>
                    <select
                      value={guests}
                      onChange={(e) => {
                        setGuests(Number(e.target.value));
                        setSelectedTableId(null);
                      }}
                    >
                      <option value={1}>1 Guest (Solo)</option>
                      <option value={2}>2 Guests</option>
                      <option value={4}>4 Guests</option>
                      <option value={6}>6 Guests (Group)</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>Stay Duration</span>
                    <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
                      <option value={60}>60 mins (Quick Coffee)</option>
                      <option value={90}>90 mins (Standard)</option>
                      <option value={120}>120 mins (Work / Study)</option>
                    </select>
                  </label>
                </div>

                <h3>Available Arrival Slots</h3>
                <div className="slot-grid">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={slot.disabled}
                      className={`slot-btn ${selectedSlot === slot.id ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedSlot(slot.id);
                        setSelectedTableId(null);
                      }}
                    >
                      <strong>{slot.label}</strong>
                      <span>{slot.status}</span>
                    </button>
                  ))}
                </div>

                <div className="actions-end">
                  <button type="button" className="btn primary" onClick={() => setStep(2)}>
                    Choose Your Table →
                  </button>
                </div>
              </div>

              <aside className="card info-card">
                <h3>Cafe Highlights</h3>
                <ul className="perk-list">
                  <li>
                    <strong>⚡ 300 Mbps Fiber Wi-Fi</strong> — Dedicated Quiet Work Zone
                  </li>
                  <li>
                    <strong>🔌 Power Outlets</strong> — At all Window &amp; Work tables
                  </li>
                  <li>
                    <strong>☕ Fresh-On-Arrival</strong> — Baristas start your espresso when you tap{' '}
                    <em>&ldquo;I&apos;m 10 mins away&rdquo;</em>
                  </li>
                  <li>
                    <strong>⏱️ 15-Min Grace Period</strong> — Tables held for 15 mins past slot start
                  </li>
                </ul>
              </aside>
            </div>
          )}

          {step === 2 && (
            <FloorMap
              date={date}
              slotLabel={slotObj.label}
              slotId={selectedSlot}
              duration={duration}
              guests={guests}
              selectedTableId={selectedTableId}
              onSelectTable={handleSelectTable}
              onNext={() => setStep(3)}
              onBack={() => setStep(1)}
            />
          )}

          {step === 3 && (
            <MenuOrder
              selectedTableId={selectedTableId}
              slotLabel={slotObj.label}
              duration={duration}
              cart={cart}
              onAddToCart={handleAddToCart}
              onRemoveFromCart={handleRemoveFromCart}
              prepMode={prepMode}
              onChangePrepMode={setPrepMode}
              paymentOption={paymentOption}
              onChangePaymentOption={setPaymentOption}
              onConfirm={() => setShowPaymentModal(true)}
              onBack={() => setStep(2)}
            />
          )}

          {showPaymentModal && (
            <PaymentModal
              amount={
                paymentOption === 'deposit'
                  ? 150
                  : cart.reduce((sum, c) => sum + c.price * c.qty, 0)
              }
              paymentOption={paymentOption}
              onClose={() => setShowPaymentModal(false)}
              onSuccess={handleConfirmBooking}
            />
          )}

          {step === 4 && (
            <QrPass
              booking={activeBooking}
              date={date}
              onTriggerOnMyWay={handleTriggerOnMyWay}
              onNewBooking={handleNewBooking}
            />
          )}
        </main>
      ) : (
        <main className="container">
          <StaffDashboard
            bookings={bookings}
            onUpdateArrival={handleUpdateArrival}
            onUpdateKitchen={handleUpdateKitchen}
          />
        </main>
      )}

      {authModalTab && (
        <AuthModal
          initialTab={authModalTab}
          onClose={() => setAuthModalTab(null)}
          onCustomerSuccess={(u) => setUser(u)}
          onStaffSuccess={() => {
            setStaffUnlocked(true);
            setMode('staff');
            setStaffAlert(false);
          }}
        />
      )}
    </>
  );
}
