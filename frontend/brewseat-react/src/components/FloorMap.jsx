import { CAFE_TABLES } from '../data/mockData';

export default function FloorMap({
  date,
  slotLabel,
  slotId,
  duration,
  guests,
  selectedTableId,
  onSelectTable,
  onNext,
  onBack,
}) {
  const selectedTable = CAFE_TABLES.find((t) => t.id === selectedTableId);

  return (
    <div className="panel-grid map-layout">
      <div className="card">
        <div className="map-header">
          <div>
            <h2>Select Your Table</h2>
            <p className="muted">
              {date} • {slotLabel} ({duration} mins) • {guests} Guest(s)
            </p>
          </div>
          <div className="legend">
            <span className="leg-item"><i className="dot avail" /> Available</span>
            <span className="leg-item"><i className="dot booked" /> Booked</span>
            <span className="leg-item"><i className="dot selected" /> Selected</span>
          </div>
        </div>

        <div className="floor-plan">
          <div className="zone-label window-zone">☀️ Window &amp; Street View (Power Outlets)</div>
          <div className="zone-label work-zone">💻 Quiet Work Zone (Outlets + Fast Wi-Fi)</div>
          <div className="zone-label patio-zone">🌿 Outdoor Patio (Pet-Friendly)</div>
          <div className="coffee-bar">☕ Espresso Bar &amp; Pickup Counter</div>

          {CAFE_TABLES.map((t) => {
            const isBooked = t.bookedSlots.includes(slotId) || t.seats < guests;
            const isSelected = selectedTableId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                disabled={isBooked}
                onClick={() => onSelectTable(t)}
                className={`table-node ${isBooked ? 'booked' : ''} ${isSelected ? 'selected' : ''}`}
                style={{ left: t.x, top: t.y, width: t.w, height: t.h }}
              >
                <strong>{t.name}</strong>
                <span>{t.seats < guests ? `Max ${t.seats}` : `${t.seats} Seats`}</span>
              </button>
            );
          })}
        </div>
      </div>

      <aside className="card summary-card">
        <h3>Table Details</h3>
        {selectedTable ? (
          <div className="table-detail-card">
            <strong>
              Table {selectedTable.name} — {selectedTable.zone}
            </strong>
            <p className="muted" style={{ margin: '4px 0 8px' }}>
              Capacity: Up to {selectedTable.seats} guests • 15-min arrival grace period
            </p>
            <div className="tag-row">
              {selectedTable.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="empty-state">
            Click any available table on the floor map to inspect seats, amenities, and lock it for 7 minutes.
          </div>
        )}

        <div className="actions-stack">
          <button type="button" className="btn primary" disabled={!selectedTable} onClick={onNext}>
            Pre-Order Food &amp; Coffee →
          </button>
          <button type="button" className="btn ghost" onClick={onBack}>
            ← Change Time Slot
          </button>
        </div>
      </aside>
    </div>
  );
}
