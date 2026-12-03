CREATE DATABASE IF NOT EXISTS bulilitcare_db;
USE bulilitcare_db;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  username VARCHAR(60) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','health_worker','parent') NOT NULL DEFAULT 'parent',
  phone VARCHAR(20),
  language VARCHAR(5) NOT NULL DEFAULT 'en',   -- 'en' or 'tl' (also used for SMS language)
  active TINYINT(1) NOT NULL DEFAULT 1,
  terms_accepted_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE children (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(80) NOT NULL,
  last_name VARCHAR(80) NOT NULL,
  birth_date DATE NOT NULL,
  sex ENUM('M','F') NOT NULL,
  address VARCHAR(255),
  parent_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parent_id) REFERENCES users(id)
);

CREATE TABLE vaccines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  age_days INT NOT NULL,          -- recommended age (in days) for this dose
  age_label VARCHAR(40) NOT NULL
);

CREATE TABLE vaccinations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  child_id INT NOT NULL,
  vaccine_id INT NOT NULL,
  date_given DATE NOT NULL,
  remarks VARCHAR(255),
  given_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_child_vaccine (child_id, vaccine_id),
  FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE,
  FOREIGN KEY (vaccine_id) REFERENCES vaccines(id),
  FOREIGN KEY (given_by) REFERENCES users(id)
);

CREATE TABLE growth_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  child_id INT NOT NULL,
  record_date DATE NOT NULL,
  weight_kg DECIMAL(5,2) NOT NULL,
  height_cm DECIMAL(5,1) NOT NULL,
  notes VARCHAR(255),
  recorded_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE,
  FOREIGN KEY (recorded_by) REFERENCES users(id)
);

CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  child_id INT NOT NULL,
  vaccine_id INT NOT NULL,
  kind ENUM('due','overdue') NOT NULL,
  message VARCHAR(400) NOT NULL,
  sms_status VARCHAR(20) DEFAULT 'pending',
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE,
  FOREIGN KEY (vaccine_id) REFERENCES vaccines(id)
);

CREATE TABLE settings (
  k VARCHAR(60) PRIMARY KEY,
  v TEXT NOT NULL
);

-- Vaccine schedule (based on the Philippine EPI). Verify against the latest DOH schedule.
INSERT INTO vaccines (name, age_days, age_label) VALUES
('BCG', 0, 'Birth'),
('Hepatitis B', 0, 'Birth'),
('Pentavalent 1', 42, '6 weeks'),
('OPV 1', 42, '6 weeks'),
('PCV 1', 42, '6 weeks'),
('Pentavalent 2', 70, '10 weeks'),
('OPV 2', 70, '10 weeks'),
('PCV 2', 70, '10 weeks'),
('Pentavalent 3', 98, '14 weeks'),
('OPV 3', 98, '14 weeks'),
('IPV 1', 98, '14 weeks'),
('PCV 3', 98, '14 weeks'),
('IPV 2', 274, '9 months'),
('MMR 1', 274, '9 months'),
('Vitamin A Supplement', 180, '6 months'),
('MMR 2', 365, '12 months'),
('Deworming Tablet', 365, '12 months');

CREATE TABLE activity_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  action VARCHAR(40) NOT NULL,
  entity VARCHAR(60),
  detail VARCHAR(255),
  ip VARCHAR(60),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  child_id INT NOT NULL,
  vaccine_id INT NOT NULL,
  preferred_date DATE NOT NULL,
  note VARCHAR(255),
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  staff_note VARCHAR(255),
  decided_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE,
  FOREIGN KEY (vaccine_id) REFERENCES vaccines(id),
  FOREIGN KEY (decided_by) REFERENCES users(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS announcements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  body VARCHAR(500) NOT NULL,
  tag VARCHAR(30) DEFAULT 'Notice',
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS vaccine_stock (
  vaccine_id INT PRIMARY KEY,
  quantity INT NOT NULL DEFAULT 50,
  low_threshold INT NOT NULL DEFAULT 10,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (vaccine_id) REFERENCES vaccines(id)
);
INSERT IGNORE INTO vaccine_stock (vaccine_id, quantity, low_threshold) SELECT id, 50, 10 FROM vaccines;
