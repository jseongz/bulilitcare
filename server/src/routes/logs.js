const router = require('express').Router();
const db = require('../config/db');
// Admin only. JOIN activity_logs + users, with search / action / role filters + paging
router.get('/', async (req, res) => {
  try {
    const { q = '', action = '', role = '', page = 1 } = req.query;
    const where = []; const args = [];
    if (q) { where.push('(u.name LIKE ? OR l.detail LIKE ? OR l.entity LIKE ?)'); args.push(`%${q}%`, `%${q}%`, `%${q}%`); }
    if (action) { where.push('l.action = ?'); args.push(action); }
    if (role) { where.push('u.role = ?'); args.push(role); }
    const w = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const off = (Math.max(1, Number(page)) - 1) * 20;
    const [logs] = await db.query(
      `SELECT l.id, l.action, l.entity, l.detail, l.ip, l.created_at, u.name AS user_name, u.role
       FROM activity_logs l LEFT JOIN users u ON u.id = l.user_id ${w}
       ORDER BY l.id DESC LIMIT 20 OFFSET ${off}`, args);
    const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total FROM activity_logs l LEFT JOIN users u ON u.id = l.user_id ${w}`, args);
    res.json({ success: true, logs, total });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Failed to load logs' }); }
});
module.exports = router;
