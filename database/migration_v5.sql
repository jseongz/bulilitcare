USE bulilitcare_db;
CREATE TABLE IF NOT EXISTS barangay_slots (
  slot_date DATE PRIMARY KEY,
  capacity INT NOT NULL DEFAULT 15,
  note VARCHAR(100)
);
CREATE TABLE IF NOT EXISTS symptom_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  child_id INT NOT NULL,
  vaccine_name VARCHAR(100),
  temperature DECIMAL(3,1) NULL,
  symptoms VARCHAR(255),
  care_notes VARCHAR(255),
  logged_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS followups (
  id INT AUTO_INCREMENT PRIMARY KEY,
  child_id INT NOT NULL,
  status ENUM('contacted','scheduled','unreachable','refused') NOT NULL,
  note VARCHAR(255),
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
);
ALTER TABLE vaccine_stock ADD COLUMN expiry_date DATE NULL;
ALTER TABLE users ADD COLUMN must_change_password TINYINT(1) NOT NULL DEFAULT 0;
ALTER TABLE children ADD COLUMN verify_token VARCHAR(40) NULL;
-- sample barangay schedule: every Wednesday and Friday of this and next month, 15 slots per day
INSERT IGNORE INTO barangay_slots (slot_date, capacity)
SELECT d, 15 FROM (
  SELECT DATE_ADD(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL n DAY) AS d
  FROM (SELECT a.N + b.N * 10 AS n FROM
    (SELECT 0 N UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) a,
    (SELECT 0 N UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5) b) nums
) days WHERE DAYOFWEEK(d) IN (4, 6) AND d >= CURDATE() AND d < DATE_ADD(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 2 MONTH);
