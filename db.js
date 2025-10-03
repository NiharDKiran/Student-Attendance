const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbFile = path.join(__dirname, 'attendance.db');
const db = new sqlite3.Database(dbFile);

const migrationSql = fs.readFileSync(path.join(__dirname, 'migrations', 'init.sql'), 'utf8');

db.exec(migrationSql, (err) => {
  if (err) {
    console.error('Migration Error', err);
  } else {
    console.log('Migrations ran successfully.');
  }
  db.close();
});
