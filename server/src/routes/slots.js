const router = require('express').Router();
const db = require('../config/db');
const { staffOnly } = require('../middleware/auth');

// Barangay vaccination days. GET ?month=YYYY-MM -> each day with capacity and booked (pending + approved)
router.get('/', async (req, res) => {
  try {
    const month = /^\d{4}-\d{2}$/.test(req.query.month || '') ? req.query.month : new Date().toISOString().slice(0, 7);
    const [rows] = await db.query(
      `SELECT DATE_FORMAT(s.slot_date, '%Y-%m-%d') AS date, s.capacity, s.note,
              (SELECT COUNT(*) FROM appointments a WHERE a.preferred_date = s.slot_date AND a.status IN ('pending','approved')) AS booked
       FROM barangay_slots s WHERE DATE_FORMAT(s.slot_date, '%Y-%m') = ? ORDER BY s.slot_date`, [month]);
    res.json({ success: true, slots: rows });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Failed to load schedule' }); }
});

router.post('/', staffOnly, async (req, res) => {
  const { date, capacity, note } = req.body;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return res.status(400).json({ message: 'Valid date is required' });
  const cap = Math.max(1, parseInt(capacity, 10) || 15);
  await db.execute('INSERT INTO barangay_slots (slot_date, capacity, note) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE capacity = VALUES(capacity), note = VALUES(note)', [date, cap, note || null]);
  res.json({ success: true });
});

router.post('/generate', staffOnly, async (req, res) => {
  const { month, weekdays, capacity } = req.body;
  if (!/^\d{4}-\d{2}$/.test(month || '') || !Array.isArray(weekdays) || !weekdays.length) return res.status(400).json({ message: 'Choose a month and at least one weekday' });
  const cap = Math.max(1, parseInt(capacity, 10) || 15);
  const [y, m] = month.split('-').map(Number);
  let count = 0;
  for (let d = 1; d <= new Date(y, m, 0).getDate(); d += 1) {
    if (!weekdays.includes(new Date(y, m - 1, d).getDay())) continue;
    await db.execute('INSERT INTO barangay_slots (slot_date, capacity) VALUES (?, ?) ON DUPLICATE KEY UPDATE capacity = VALUES(capacity)', [`${month}-${String(d).padStart(2, '0')}`, cap]);
    count += 1;
  }
  res.json({ success: true, count });
});

router.delete('/:date', staffOnly, async (req, res) => {
  await db.execute('DELETE FROM barangay_slots WHERE slot_date = ?', [req.params.date]);
  res.json({ success: true });
});
module.exports = router;