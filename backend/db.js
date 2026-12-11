const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

// Enable WAL mode for better concurrency
db.pragma('journal_mode = WAL');

// Create initial table tailored to BrewSeat cafe bookings/items
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    table_number TEXT DEFAULT 'T1',
    status TEXT DEFAULT 'confirmed',
    amount REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Seed 2 sample rows if the table is empty
const rowCount = db.prepare('SELECT COUNT(*) AS count FROM items').get().count;
if (rowCount === 0) {
  const insert = db.prepare(
    'INSERT INTO items (title, table_number, status, amount) VALUES (?, ?, ?, ?)'
  );
  insert.run('Iced Caramel Latte + Croissant (Aarav)', 'T2', 'confirmed', 420);
  insert.run('Pour-Over Coffee + Avocado Toast (Meera)', 'T5', 'preparing', 560);
}

module.exports = db;
