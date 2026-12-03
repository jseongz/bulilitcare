const router = require('express').Router();
const db = require('../config/db');
// Duplicate child warning: same first name + last name + birth date
router.get('/', async (req, res) => {
  const { first_name = '', last_name = '', birth_date = '', exclude_id = 0 } = req.query;
  if (!first_name.trim() || !last_name.trim() || !birth_date) return res.json({ success: true, matches: [] });
  const [rows] = await db.execute(
    `SELECT c.id, c.first_name, c.last_name, p.name AS parent_name FROM children c JOIN users p ON p.id = c.parent_id
     WHERE LOWER(c.first_name) = LOWER(?) AND LOWER(c.last_name) = LOWER(?) AND c.birth_date = ? AND c.id <> ?`,
    [first_name.trim(), last_name.trim(), birth_date, Number(exclude_id) || 0]);
  res.json({ success: true, matches: rows });
});
module.exports = router;