-- Postgres DDL for attendance project
CREATE TABLE IF NOT EXISTS students (
  id SERIAL PRIMARY KEY,
  student_id TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  parent_email TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS attendance (
  id SERIAL PRIMARY KEY,
  student_id TEXT NOT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  method TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS heartbeats (
  id SERIAL PRIMARY KEY,
  student_id TEXT NOT NULL,
  bpm INTEGER,
  raw_json TEXT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS face_embeddings (
  id SERIAL PRIMARY KEY,
  student_id TEXT NOT NULL UNIQUE,
  embedding BYTEA NOT NULL
);
