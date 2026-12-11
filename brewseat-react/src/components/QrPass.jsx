import { useEffect, useRef, useState } from 'react';

export default function QrPass({ booking, date, onTriggerOnMyWay, onNewBooking }) {
  const canvasRef = useRef(null);
  const [resentMsg, setResentMsg] = useState('');

  useEffect(() => {
    if (!booking || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cells = 16;
    const size = canvas.width / cells;
    let hash = 0;
    for (let i = 0; i < booking.code.length; i++) {
      hash = booking.code.charCodeAt(i) + ((hash << 5) - hash);
    }

    ctx.fillStyle = '#231914';
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        const isCorner =
          (r < 4 && c < 4) || (r < 4 && c >= cells - 4) || (r >= cells - 4 && c < 4);
        const val = Math.abs(Math.sin(hash + r * 31 + c * 17));
        if (isCorner || val > 0.52) {
          ctx.fillRect(c * size, r * size, size - 1, size - 1);
        }
      }
    }
  }, [booking]);

  if (!booking) return null;

  const isOnWay = booking.arrivalState === 'on_way' || booking.arrivalState === 'checked_in';

  return (
    <div className="pass-wrapper">
      <div className="ticket-card">
        <div className="ticket-top">
          <span className="ticket-badge">CONFIRMED PRE-BOOKING</span>
          <h2>#{booking.code}</h2>
          <p>
            {date} • {booking.slot} ({booking.duration} mins) • Table {booking.tableId}
          </p>
        </div>

        <div className="ticket-qr-area">
          <canvas ref={canvasRef} width="160" height="160" aria-label="Booking QR Code" />
          <p className="muted" style={{ margin: '6px 0 0' }}>
            Show this QR code to the host or scan at the pickup counter
          </p>
        </div>

        <div className="ticket-details">
          {booking.payment && (
            <div className="notify-banner">
              ✓ Paid ₹{booking.payment.amount} via {booking.payment.gateway} ({booking.payment.txnId})
              <br />
              ✓ QR Pass sent to{' '}
              {[booking.payment.email, booking.payment.phone].filter(Boolean).join(' & ')}
            </div>
          )}
          <div>
            <strong>Guests:</strong> {booking.guests}
          </div>
          <div>
            <strong>Prep Trigger:</strong>{' '}
            {booking.prepMode === 'on_arrival'
              ? 'Starts when you tap "I\'m 10 Mins Away" or Check In'
              : 'Scheduled for arrival time'}
          </div>
          <div>
            <strong>Pre-Order:</strong>
            {booking.items.length === 0 ? (
              <div>Table-only reservation (no pre-ordered food)</div>
            ) : (
              booking.items.map((i, idx) => (
                <div key={idx}>
                  {i.qty}× {i.name} ({i.note})
                </div>
              ))
            )}
          </div>
        </div>

        <div className="ticket-actions">
          <button
            type="button"
            className="btn accent"
            disabled={isOnWay}
            onClick={() => onTriggerOnMyWay(booking.code)}
          >
            {isOnWay ? '✓ Barista Notified!' : "🚶 I'm 10 Mins Away (Start Coffee)"}
          </button>
          {booking.payment && (
            <button
              type="button"
              className="btn ghost"
              onClick={() =>
                setResentMsg(
                  `QR Pass re-sent to ${[booking.payment.email, booking.payment.phone]
                    .filter(Boolean)
                    .join(' & ')}`
                )
              }
            >
              📩 Resend QR via Email / SMS
            </button>
          )}
          <button type="button" className="btn ghost" onClick={onNewBooking}>
            Make Another Booking
          </button>
        </div>

        {resentMsg && <p className="live-status-msg">{resentMsg}</p>}

        {isOnWay && (
          <p className="live-status-msg">
            Live Update: Kitchen received your &ldquo;10 mins away&rdquo; alert. Switch to Staff &amp; Kitchen tab to see it!
          </p>
        )}
      </div>
    </div>
  );
}
