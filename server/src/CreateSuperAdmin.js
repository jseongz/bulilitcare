require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./config/db');
(async () => {
  const [ex] = await db.execute("SELECT id FROM users WHERE username = 'superadmin'");
  if (ex.length) console.log('superadmin already exists');
  else {
    await db.execute("INSERT INTO users (name, username, password_hash, role) VALUES (?, 'superadmin', ?, 'superadmin')", ['Super Administrator', await bcrypt.hash('super123', 10)]);
    console.log('Created -> superadmin / super123  (change this password after first login!)');
  }
  process.exit(0);
})();