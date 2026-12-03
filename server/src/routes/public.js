const router = require('express').Router();
const crypto = require('crypto');
const db = require('../config/db');
const { auth } = require('../middleware/auth');
const { getSettings } = require('../services/settings');

// Owner / staff: get (or create) the secret token used inside the record's QR code
router.get('/token/:childId', auth, async (req, res) => {
  const [rows] = await db.execute('SELECT id, parent_id, verify_token FROM children WHERE id = ?', [req.params.childId]);
  const c = rows[0];
  if (!c) return res.status(404).json({ message: 'Child not found' });
  if (req.user.role === 'parent' && c.parent_id !== req.user.id) return res.status(403).json({ message: 'Not allowed' });
  let token = c.verify_token;
  if (!token) { token = crypto.randomBytes(12).toString('hex'); await db.execute('UPDATE children SET verify_token = ? WHERE id = ?', [token, c.id]); }
  res.json({ success: true, token });
});

// Public (no login): minimal details only, to protect the child's privacy
router.get('/verify/:token', async (req, res) => {
  if (!/^[a-f0-9]{16,40}$/.test(req.params.token)) return res.status(404).json({ valid: false });
  const [rows] = await db.execute(
    `SELECT c.id, c.first_name, c.last_name, TIMESTAMPDIFF(MONTH, c.birth_date, CURDATE()) AS age_months,
            (SELECT COUNT(*) FROM vaccinations x WHERE x.child_id = c.id) AS given,
            (SELECT COUNT(*) FROM vaccines v WHERE v.age_days <= DATEDIFF(CURDATE(), c.birth_date)) AS expected,
            (SELECT COUNT(*) FROM vaccines v WHERE DATE_ADD(c.birth_date, INTERVAL v.age_days DAY) < CURDATE()
               AND NOT EXISTS (SELECT 1 FROM vaccinations x WHERE x.child_id = c.id AND x.vaccine_id = v.id)) AS overdue,
            (SELECT DATE_FORMAT(MAX(x.date_given), '%Y-%m-%d') FROM vaccinations x WHERE x.child_id = c.id) AS last_given
     FROM children c WHERE c.verify_token = ?`, [req.params.token]);
  if (!rows.length) return res.status(404).json({ valid: false });
  const r = rows[0];
  const s = await getSettings();
  res.json({ valid: true, initials: `${r.first_name[0]}. ${r.last_name[0]}.`, age_months: r.age_months, given: +r.given, expected: +r.expected,
    overdue: +r.overdue, last_given: r.last_given, center: s.center_name });
});
module.exports = router;