const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { auth } = require('../middleware/auth');
const { logActivity } = require('../services/activity');

// Brute-force protection: 5 wrong passwords -> locked for 5 minutes (per username + IP)
const attempts = new Map();
const MAX_TRIES = 5, LOCK_MS = 5 * 60 * 1000;

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: 'Username and password are required' });
    const key = `${String(username).trim().toLowerCase()}|${req.ip}`;
    const rec = attempts.get(key);
    if (rec && rec.lockedUntil > Date.now()) {
      const mins = Math.ceil((rec.lockedUntil - Date.now()) / 60000);
      return res.status(429).json({ message: `Too many failed attempts. Please try again in ${mins} minute${mins > 1 ? 's' : ''}.` });
    }
    const [rows] = await db.execute('SELECT * FROM users WHERE username = ?', [String(username).trim()]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(String(password), user.password_hash))) {
      await logActivity(user && user.id, 'LOGIN_FAILED', 'auth', `Failed login: ${String(username).slice(0, 40)}`, req.ip);
      const r = rec && rec.lockedUntil > Date.now() - LOCK_MS ? rec : { count: 0, lockedUntil: 0 };
      r.count += 1;
      if (r.count >= MAX_TRIES) { r.lockedUntil = Date.now() + LOCK_MS; r.count = 0; }
      attempts.set(key, r);
      const left = MAX_TRIES - r.count;
      return res.status(401).json({ message: r.lockedUntil > Date.now() ? `Too many failed attempts. Please try again in 5 minutes.` : `Wrong username or password. ${left} attempt${left > 1 ? 's' : ''} left.` });
    }
    attempts.delete(key);
    if (!user.active) return res.status(403).json({ message: 'This account is disabled. Please contact the health center.' });
    const payload = { id: user.id, role: user.role, name: user.name };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });
    await logActivity(user.id, 'LOGIN', 'auth', 'Signed in', req.ip);
    res.json({ success: true, token, user: { ...payload, language: user.language, terms: !!user.terms_accepted_at, must_change: !!user.must_change_password } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Login failed' });
  }
});

router.get('/me', auth, (req, res) => res.json({ user: req.user }));

// Saves the user's preferred language ('en' | 'tl'). Parents also receive SMS in this language.
router.put('/language', auth, async (req, res) => {
  const language = req.body.language === 'tl' ? 'tl' : 'en';
  await db.execute('UPDATE users SET language = ? WHERE id = ?', [language, req.user.id]);
  res.json({ success: true, language });
});

router.post('/change-password', auth, async (req, res) => {
  const { current_password, new_password } = req.body;
  if (!current_password || !new_password) return res.status(400).json({ message: 'Fill in all fields' });
  if (String(new_password).length < 8 || !/\d/.test(new_password) || !/[A-Za-z]/.test(new_password)) {
    return res.status(400).json({ message: 'New password must be at least 8 characters with letters and numbers' });
  }
  const [rows] = await db.execute('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
  if (!rows.length || !(await bcrypt.compare(String(current_password), rows[0].password_hash))) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }
  await db.execute('UPDATE users SET password_hash = ?, must_change_password = 0 WHERE id = ?', [await bcrypt.hash(String(new_password), 10), req.user.id]);
  await logActivity(req.user.id, 'PASSWORD', 'auth', 'Changed own password', req.ip);
  res.json({ success: true });
});

router.post('/accept-terms', auth, async (req, res) => {
  await db.execute('UPDATE users SET terms_accepted_at = NOW() WHERE id = ?', [req.user.id]);
  res.json({ success: true });
});

module.exports = router;