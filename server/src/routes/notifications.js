const router = require('express').Router();
const db = require('../config/db');
const { staffOnly } = require('../middleware/auth');
const { generateReminders, sendReminder } = require('../services/reminders');
const { getDueItems } = require('../services/due');

// Parent: own notifications. Staff: latest 100 sent to everyone (SMS log).
router.get('/', async (req, res) => {
  try {
    const isParent = req.user.role === 'parent';
    const [rows] = await db.query(
      `SELECT n.*, c.first_name, c.last_name, u.name AS parent_name, u.phone AS parent_phone, v.name AS vaccine_name
       FROM notifications n
       JOIN children c ON c.id = n.child_id
       JOIN users u ON u.id = n.user_id
       JOIN vaccines v ON v.id = n.vaccine_id
       ${isParent ? 'WHERE n.user_id = ?' : ''}
       ORDER BY n.created_at DESC, n.id DESC LIMIT 100`,
      isParent ? [req.user.id] : []
    );
    res.json({ success: true, notifications: rows });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to load notifications' });
  }
});

router.patch('/:id/read', async (req, res) => {
  await db.execute('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  res.json({ success: true });
});

// Send a reminder for ONE child + vaccine right now (the "SMS" button)
router.post('/send', staffOnly, async (req, res) => {
  try {
    const items = await getDueItems();
    const item = items.find((i) => i.child_id === Number(req.body.child_id) && i.vaccine_id === Number(req.body.vaccine_id));
    if (!item) return res.status(404).json({ message: 'This vaccine is no longer due' });
    const r = await sendReminder(item, { force: true });
    res.json({ success: true, ...r });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to send reminder' });
  }
});

// Send reminders for ALL due/overdue items (the "Batch SMS" button)
router.post('/batch', staffOnly, async (req, res) => {
  try {
    res.json({ success: true, created: await generateReminders({ force: true }) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to send batch reminders' });
  }
});

// Same as the daily job (skips reminders already sent in the last 7 days)
router.post('/run', staffOnly, async (req, res) => {
  try {
    res.json({ success: true, created: await generateReminders() });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to run reminders' });
  }
});

module.exports = router;
