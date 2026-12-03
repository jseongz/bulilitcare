const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');

// Super Admin: manages Admin + Health Worker accounts.  Admin: manages Health Worker accounts only.
const isSuper = (req) => req.user.role === 'superadmin';
const manageable = (req) => (isSuper(req) ? "('admin','health_worker')" : "('health_worker')");
const roleFor = (req, v) => (v === 'admin' && isSuper(req) ? 'admin' : 'health_worker');

router.get('/', async (req, res) => {
  const [staff] = await db.query(
    `SELECT id, name, username, role, phone, language, active, created_at
     FROM users WHERE role IN ('superadmin','admin','health_worker') ORDER BY FIELD(role, 'superadmin', 'admin', 'health_worker'), name`
  );
  res.json({ success: true, staff, canManage: isSuper(req) ? ['admin', 'health_worker'] : ['health_worker'] });
});

router.post('/', async (req, res) => {
  try {
    const { name, username, password, phone } = req.body;
    if (!name?.trim() || !username?.trim() || !password || String(password).length < 6) {
      return res.status(400).json({ message: 'Name, username, and a password of at least 6 characters are required' });
    }
    const hash = await bcrypt.hash(String(password), 10);
    const [r] = await db.execute(
      'INSERT INTO users (name, username, password_hash, role, phone, must_change_password) VALUES (?, ?, ?, ?, ?, 1)',
      [name.trim(), username.trim(), hash, roleFor(req, req.body.role), phone || null]
    );
    res.status(201).json({ success: true, id: r.insertId });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Username already exists' });
    console.error(e);
    res.status(500).json({ message: 'Failed to create staff account' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, phone, password } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: 'Name is required' });
    const isSelf = Number(req.params.id) === req.user.id;
    if (isSelf && (req.body.active === false || req.body.active === 0 || (req.body.role && !['admin', 'superadmin'].includes(req.body.role)))) {
      return res.status(400).json({ message: 'You cannot disable or demote your own account' });
    }
    let sql = `UPDATE users SET name = ?, phone = ?, role = IF(role = 'superadmin' OR id = ${Number(req.user.id)}, role, ?), active = ?`;
    const params = [name.trim(), phone || null, roleFor(req, req.body.role), req.body.active === false || req.body.active === 0 ? 0 : 1];
    if (password) {
      if (String(password).length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
      sql += ', password_hash = ?';
      params.push(await bcrypt.hash(String(password), 10));
    }
    sql += isSelf ? " WHERE id = ? AND role IN ('superadmin','admin','health_worker')" : ` WHERE id = ? AND role IN ${manageable(req)}`;
    params.push(req.params.id);
    const [r] = await db.execute(sql, params);
    if (!r.affectedRows) return res.status(403).json({ message: 'You are not allowed to change this account' });
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to update account' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    if (Number(req.params.id) === req.user.id) return res.status(400).json({ message: 'You cannot delete your own account' });
    const [r] = await db.execute(`DELETE FROM users WHERE id = ? AND role IN ${manageable(req)}`, [req.params.id]);
    if (!r.affectedRows) return res.status(403).json({ message: 'You are not allowed to delete this account' });
    res.json({ success: true });
  } catch (e) {
    if (e.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ message: 'This account already has vaccination/growth records. Disable it instead of deleting.' });
    }
    console.error(e);
    res.status(500).json({ message: 'Failed to delete account' });
  }
});

router.post('/:id/reset-password', async (req, res) => {
  const pw = String(req.body.password || '');
  if (pw.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
  const [r] = await db.execute(`UPDATE users SET password_hash = ?, must_change_password = 1 WHERE id = ? AND role IN ${manageable(req)}`, [await bcrypt.hash(pw, 10), req.params.id]);
  if (!r.affectedRows) return res.status(403).json({ message: 'You are not allowed to reset this account' });
  res.json({ success: true });
});
module.exports = router;