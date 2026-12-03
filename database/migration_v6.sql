USE bulilitcare_db;
ALTER TABLE users MODIFY role ENUM('superadmin','admin','health_worker','parent') NOT NULL DEFAULT 'parent';
