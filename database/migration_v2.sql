-- Run this ONLY if you already created the database with the first version of schema.sql.
USE bulilitcare_db;
ALTER TABLE users
  ADD COLUMN language VARCHAR(5) NOT NULL DEFAULT 'en',
  ADD COLUMN active TINYINT(1) NOT NULL DEFAULT 1;
CREATE TABLE IF NOT EXISTS settings (
  k VARCHAR(60) PRIMARY KEY,
  v TEXT NOT NULL
);
