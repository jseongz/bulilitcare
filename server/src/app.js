require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const db = require('./config/db');
const { auth, staffOnly, adminOnly, superOnly } = require('./middleware/auth');
const { logActivity } = require('./services/activity');
const { generateReminders } = require('./services/reminders');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// Activity log: every successful change (POST/PUT/PATCH/DELETE) is recorded automatically
app.use('/api', (req, res, next) => {
  if (req.method === 'GET' || req.path.startsWith('/auth/login')) return next();
  res.on('finish', () => {
    if (res.statusCode >= 400 || !req.user) return;
    const verb = { POST: 'CREATE', PUT: 'UPDATE', PATCH: 'UPDATE', DELETE: 'DELETE' }[req.method] || req.method;
    logActivity(req.user.id, verb, req.path.split('/')[1], `${req.method} /api${req.path}`, req.ip);
  });
  next();
});

app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ success: true, message: 'API and database connected' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: 'Database connection failed' });
  }
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/logs', auth, superOnly, require('./routes/logs'));
app.use('/api/appointments', auth, require('./routes/appointments'));
app.use('/api/announcements', auth, require('./routes/announcements'));
app.use('/api/stock', auth, staffOnly, require('./routes/stock'));
app.use('/api/purok', auth, staffOnly, require('./routes/purok'));
app.use('/api/slots', auth, require('./routes/slots'));
app.use('/api/symptoms', auth, require('./routes/symptoms'));
app.use('/api/followups', auth, staffOnly, require('./routes/followups'));
app.use('/api/dupcheck', auth, staffOnly, require('./routes/dupcheck'));
app.use('/api/public', require('./routes/public'));
app.use('/api/settings', auth, require('./routes/settings'));
app.use('/api/parents', auth, staffOnly, require('./routes/parents'));
app.use('/api/staff', auth, adminOnly, require('./routes/staff'));
app.use('/api/children', auth, require('./routes/children'));
app.use('/api/dashboard', auth, staffOnly, require('./routes/dashboard'));
app.use('/api/due', auth, staffOnly, require('./routes/due'));
app.use('/api/reports', auth, staffOnly, require('./routes/reports'));
app.use('/api/notifications', auth, require('./routes/notifications'));
app.use('/api', auth, require('./routes/records'));

// Automatic reminders every day at 8:00 AM (Philippine time)
cron.schedule(
  '0 8 * * *',
  () => generateReminders().then((n) => console.log(`Reminders created: ${n}`)).catch(console.error),
  { timezone: 'Asia/Manila' }
);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Bulilit Care API running on http://localhost:${PORT}`));