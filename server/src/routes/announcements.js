const router = require('express').Router();
const db = require('../config/db');
const { staffOnly } = require('../middleware/auth');

router.get('/', async (req, res) => {
  const [rows] = await db.query('SELECT a.*, u.name AS author FROM announcements a LEFT JOIN users u ON u.id = a.created_by ORDER BY a.id DESC LIMIT 50');
  res.json({ success: true, announcements: rows });
});
router.post('/', staffOnly, async (req, res) => {
  const { title, body, tag } = req.body;
  if (!title || !body) return res.status(400).json({ message: 'Title and message are required' });
  await db.execute('INSERT INTO announcements (title, body, tag, created_by) VALUES (?, ?, ?, ?)', [title, body, tag || 'Notice', req.user.id]);
  res.json({ success: true });
});
router.put('/:id', staffOnly, async (req, res) => {
  const { title, body, tag } = req.body;
  await db.execute('UPDATE announcements SET title = ?, body = ?, tag = ? WHERE id = ?', [title, body, tag || 'Notice', req.params.id]);
  res.json({ success: true });
});
router.delete('/:id', staffOnly, async (req, res) => {
  await db.execute('DELETE FROM announcements WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});
module.exports = router;
