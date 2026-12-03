const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');

const lang = (v) => (v === 'tl' ? 'tl' : 'en');

// All routes here are staff-only (see app.js)
router.get('/', async (req, res) => {
  try {
    const search = String(req.query.search || '').trim();
    const [parents] = await db.execute(
      `SELECT u.id, u.name, u.username, u.phone, u.language, u.created_at,
              (SELECT COUNT(*) FROM children c WHERE c.parent_id = u.id) AS children_count
       FROM users u WHERE u.role = 'parent' AND (u.name LIKE ? OR u.username LIKE ?)
       ORDER BY u.name`,
      [`%${search}%`, `%${search}%`]
    );
    res.json({ success: true, parents });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to retrieve parents' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, username, password, phone, language } = req.body;
    if (!name?.trim() || !username?.trim() || !password || String(password).length < 6) {
      return res.status(400).json({ message: 'Name, username, and a password of at least 6 characters are required' });
    }
    const hash = await bcrypt.hash(String(password), 10);
    const [r] = await db.execute(
      `INSERT INTO users (name, username, password_hash, role, phone, language, must_change_password) VALUES (?, ?, ?, 'parent', ?, ?, 1)`,
      [name.trim(), username.trim(), hash, phone || null, lang(language)]
    );
    res.status(201).json({ success: true, id: r.insertId });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Username already exists' });
    console.error(e);
    res.status(500).json({ message: 'Failed to create parent account' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, phone, password, language } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: 'Name is required' });
    let sql = `UPDATE users SET name = ?, phone = ?, language = ?`;
    const params = [name.trim(), phone || null, lang(language)];
    if (password) {
      if (String(password).length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
      sql += ', password_hash = ?';
      params.push(await bcrypt.hash(String(password), 10));
    }
    sql += ` WHERE id = ? AND role = 'parent'`;
    params.push(req.params.id);
    const [r] = await db.execute(sql, params);
    if (!r.affectedRows) return res.status(404).json({ message: 'Parent not found' });
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to update parent' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const [r] = await db.execute(`DELETE FROM users WHERE id = ? AND role = 'parent'`, [req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ message: 'Parent not found' });
    res.json({ success: true });
  } catch (e) {
    if (e.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ message: "Delete or reassign this parent's children first" });
    }
    console.error(e);
    res.status(500).json({ message: 'Failed to delete parent' });
  }
});

router.post('/:id/reset-password', async (req, res) => {
  const pw = String(req.body.password || '');
  if (pw.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
  await db.execute('UPDATE users SET password_hash = ?, must_change_password = 1 WHERE id = ? AND role = ?', [await require('bcryptjs').hash(pw, 10), req.params.id, 'parent']);
  res.json({ success: true });
});
module.exports = router;