USE bulilitcare_db;
ALTER TABLE appointments MODIFY status ENUM('pending','approved','rejected','cancelled','no_show') NOT NULL DEFAULT 'pending';
ALTER TABLE appointments ADD COLUMN reason VARCHAR(255) NULL;
ALTER TABLE appointments ADD COLUMN cancelled_by INT NULL;
ALTER TABLE appointments ADD COLUMN rescheduled_from DATE NULL;
