export default function StaffDashboard({ bookings, onUpdateArrival, onUpdateKitchen }) {
  return (
    <div className="staff-grid">
      <section className="card">
        <div className="staff-header">
          <div>
            <h2>Host Desk — Live Reservations</h2>
            <p className="muted">Check in arriving guests via QR or release no-shows.</p>
          </div>
        </div>
        <div className="staff-list">
          {bookings.map((b) => (
            <div key={b.code} className={`staff-card ${b.arrivalState === 'on_way' ? 'urgent' : ''}`}>
              <div className="staff-card-head">
                <strong>
                  #{b.code} • Table {b.tableId} ({b.guests}p)
                </strong>
                <span className={`status-pill ${b.arrivalState}`}>
                  {b.arrivalState.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              <div className="muted" style={{ margin: 0 }}>
                {b.customer} • {b.slot} ({b.duration}m)
              </div>
              <div className="staff-actions">
                <button
                  type="button"
                  className="btn primary sm"
                  onClick={() => onUpdateArrival(b.code, 'checked_in')}
                >
                  Scan QR / Check In
                </button>
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={() => onUpdateArrival(b.code, 'no_show')}
                >
                  Mark No-Show
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="staff-header">
          <div>
            <h2>Barista &amp; Kitchen Queue (KDS)</h2>
            <p className="muted">Orders auto-highlight when guests tap &ldquo;I&apos;m 10 mins away&rdquo; or check in.</p>
          </div>
        </div>
        <div className="staff-list">
          {bookings
            .filter((b) => b.items.length > 0)
            .map((b) => (
              <div key={b.code} className={`staff-card ${b.kitchenState === 'queued' ? 'urgent' : ''}`}>
                <div className="staff-card-head">
                  <strong>
                    #{b.code} • Table {b.tableId}
                  </strong>
                  <span className={`status-pill ${b.kitchenState}`}>{b.kitchenState.toUpperCase()}</span>
                </div>
                <div style={{ fontSize: '0.86rem', margin: '6px 0' }}>
                  {b.items.map((i, idx) => (
                    <div key={idx}>
                      • <strong>{i.qty}× {i.name}</strong> <span className="muted">({i.note})</span>
                    </div>
                  ))}
                </div>
                <div className="muted" style={{ margin: 0, fontSize: '0.78rem' }}>
                  {b.kitchenState === 'waiting'
                    ? '⏳ Holding until guest taps "I\'m 10 mins away" or checks in'
                    : '🔥 Active in prep queue'}
                </div>
                <div className="staff-actions">
                  <button
                    type="button"
                    className="btn accent sm"
                    onClick={() => onUpdateKitchen(b.code, 'preparing')}
                  >
                    Start Preparing
                  </button>
                  <button
                    type="button"
                    className="btn primary sm"
                    onClick={() => onUpdateKitchen(b.code, 'ready')}
                  >
                    Mark Ready
                  </button>
                </div>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
