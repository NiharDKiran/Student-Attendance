const { Client } = require('pg');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

async function migrate() {
  const DATABASE_URL = process.env.DATABASE_URL;
  if (!DATABASE_URL) { console.error('Please set DATABASE_URL env var to your Postgres connection string'); process.exit(1); }

  const client = new Client({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();

  // Run Postgres DDL
  const ddl = require('fs').readFileSync(path.join(__dirname, 'pg_init.sql'), 'utf8');
  await client.query(ddl);

  // Open sqlite
  const dbFile = path.join(__dirname, 'attendance.db');
  const sdb = new sqlite3.Database(dbFile);

  // Helper to run queries returning Promise
  const runAll = (sql, params=[]) => new Promise((res, rej) => sdb.all(sql, params, (err, rows) => err ? rej(err) : res(rows)));

  try {
    const students = await runAll('SELECT * FROM students');
    for (const s of students) {
      await client.query(
        'INSERT INTO students (student_id, full_name, password_hash, parent_email, created_at) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (student_id) DO NOTHING',
        [s.student_id, s.full_name, s.password_hash, s.parent_email, s.created_at]
      );
    }

    const attendance = await runAll('SELECT * FROM attendance');
    for (const a of attendance) {
      await client.query('INSERT INTO attendance (student_id, timestamp, method) VALUES ($1,$2,$3)', [a.student_id, a.timestamp, a.method]);
    }

    const heartbeats = await runAll('SELECT * FROM heartbeats');
    for (const h of heartbeats) {
      await client.query('INSERT INTO heartbeats (student_id, bpm, raw_json, timestamp) VALUES ($1,$2,$3,$4)', [h.student_id, h.bpm, h.raw_json, h.timestamp]);
    }

    const faces = await runAll('SELECT * FROM face_embeddings');
    for (const f of faces) {
      // sqlite BLOB -> Buffer
      const buf = f.embedding ? Buffer.from(f.embedding) : null;
      if (buf) await client.query('INSERT INTO face_embeddings (student_id, embedding) VALUES ($1,$2) ON CONFLICT (student_id) DO NOTHING', [f.student_id, buf]);
    }

    console.log('Migration complete');
  } catch (err) {
    console.error('Migration error', err);
  } finally {
    sdb.close();
    await client.end();
  }
}

migrate();
