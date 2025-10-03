const path = require('path');

// Simple DB client that uses Postgres (if DATABASE_URL present) otherwise falls back to sqlite for local dev
if (process.env.DATABASE_URL) {
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

  module.exports = {
    query: (text, params) => pool.query(text, params),
    close: () => pool.end()
  };
} else {
  // Fallback: sqlite (local development). Requires backend/attendance.db to exist
  const sqlite3 = require('sqlite3').verbose();
  const fs = require('fs');
  const dbFile = path.join(process.cwd(), 'backend', 'attendance.db');
  if (!fs.existsSync(dbFile)) {
    console.warn('SQLite DB file not found at', dbFile, '- some APIs may fail in local dev. Run migrations in backend via npm run migrate');
  }
  const db = new sqlite3.Database(dbFile);

  function run(sql, params=[]) {
    return new Promise((resolve, reject) => {
      db.run(sql, params, function(err){ if (err) reject(err); else resolve({ lastID: this.lastID, changes: this.changes }); });
    });
  }
  function get(sql, params=[]) {
    return new Promise((resolve, reject) => db.get(sql, params, (err, row) => err ? reject(err) : resolve(row)));
  }
  function all(sql, params=[]) {
    return new Promise((resolve, reject) => db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows)));
  }

  module.exports = {
    query: async (text, params=[]) => {
      // Normalize minimal interface: return object with rows for SELECT, or result for others
      const t = text.trim().toLowerCase();
      if (t.startsWith('select')) {
        const rows = await all(text, params);
        return { rows };
      } else {
        const r = await run(text, params);
        return { result: r };
      }
    },
    close: () => { db.close(); }
  };
}
