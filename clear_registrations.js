const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'attendance.db');
const db = new sqlite3.Database(dbPath);

function run(sql, params=[]) {
  return new Promise((resolve, reject) => db.run(sql, params, function(err){ if (err) reject(err); else resolve(this); }));
}
function get(sql, params=[]) {
  return new Promise((resolve, reject) => db.get(sql, params, (err, row) => err ? reject(err) : resolve(row)));
}

async function clearAll() {
  try {
    const beforeStudents = await get('SELECT COUNT(*) AS c FROM students');
    const beforeAttendance = await get('SELECT COUNT(*) AS c FROM attendance');
    const beforeHeart = await get('SELECT COUNT(*) AS c FROM heartbeats');
    const beforeFaces = await get('SELECT COUNT(*) AS c FROM face_embeddings');
    console.log('Before counts:', {
      students: beforeStudents?.c || 0,
      attendance: beforeAttendance?.c || 0,
      heartbeats: beforeHeart?.c || 0,
      face_embeddings: beforeFaces?.c || 0,
    });

    // Delete dependent tables first, then students
    await run('DELETE FROM attendance');
    await run('DELETE FROM heartbeats');
    await run('DELETE FROM face_embeddings');
    await run('DELETE FROM students');

    const afterStudents = await get('SELECT COUNT(*) AS c FROM students');
    const afterAttendance = await get('SELECT COUNT(*) AS c FROM attendance');
    const afterHeart = await get('SELECT COUNT(*) AS c FROM heartbeats');
    const afterFaces = await get('SELECT COUNT(*) AS c FROM face_embeddings');
    console.log('After counts:', {
      students: afterStudents?.c || 0,
      attendance: afterAttendance?.c || 0,
      heartbeats: afterHeart?.c || 0,
      face_embeddings: afterFaces?.c || 0,
    });
  } catch (err) {
    console.error('Error clearing registrations:', err.message || err);
  } finally {
    db.close();
  }
}

clearAll();
