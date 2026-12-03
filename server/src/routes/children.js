const router = require('express').Router();
const db = require('../config/db');
const { staffOnly, loadChild } = require('../middleware/auth');
const { summarize } = require('../services/summary');
const { parseYMD, todayLocal } = require('../utils/dates');

function validate(b) {
  if (!b.first_name?.trim() || !b.last_name?.trim()) return 'First and last name are required';
  if (!['M', 'F'].includes(b.sex)) return 'Sex must be M or F';
  const bd = parseYMD(b.birth_date);
  if (!bd) return 'A valid birth date is required';
  if (bd > todayLocal()) return 'Birth date cannot be in the future';
  if (!Number.isInteger(Number(b.parent_id))) return 'Parent is required';
  return null;
}

// LIST / SEARCH (parents only see their own children)
router.get('/', async (req, res) => {
  try {
    const search = String(req.query.search || '').trim();
    let sql = `SELECT c.*, u.name AS parent_name, u.phone AS parent_phone
               FROM children c JOIN users u ON u.id = c.parent_id
               WHERE CONCAT(c.first_name, ' ', c.last_name) LIKE ?`;
    const params = [`%${search}%`];
    if (req.user.role === 'parent') {
      sql += ' AND c.parent_id = ?';
      params.push(req.user.id);
    }
    sql += ' ORDER BY c.last_name, c.first_name';
    const [rows] = await db.execute(sql, params);
    const sums = await summarize(rows);
    res.json({ success: true, children: rows.map((c) => ({ ...c, ...sums.get(c.id) })) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to retrieve children' });
  }
});

// CREATE
router.post('/', staffOnly, async (req, res) => {
  try {
    const err = validate(req.body);
    if (err) return res.status(400).json({ message: err });
    const b = req.body;
    const [r] = await db.execute(
      `INSERT INTO children (first_name, last_name, birth_date, sex, address, parent_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [b.first_name.trim(), b.last_name.trim(), b.birth_date, b.sex, b.address || null, Number(b.parent_id)]
    );
    res.status(201).json({ success: true, id: r.insertId });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to create child profile' });
  }
});

// READ ONE
router.get('/:id', loadChild, async (req, res) => {
  const [rows] = await db.execute(
    `SELECT c.*, u.name AS parent_name, u.phone AS parent_phone
     FROM children c JOIN users u ON u.id = c.parent_id WHERE c.id = ?`,
    [req.child.id]
  );
  res.json({ success: true, child: rows[0] });
});

// UPDATE
router.put('/:id', staffOnly, async (req, res) => {
  try {
    const err = validate(req.body);
    if (err) return res.status(400).json({ message: err });
    const b = req.body;
    const [r] = await db.execute(
      `UPDATE children SET first_name=?, last_name=?, birth_date=?, sex=?, address=?, parent_id=? WHERE id=?`,
      [b.first_name.trim(), b.last_name.trim(), b.birth_date, b.sex, b.address || null, Number(b.parent_id), req.params.id]
    );
    if (!r.affectedRows) return res.status(404).json({ message: 'Child not found' });
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to update child profile' });
  }
});

// DELETE (also deletes vaccinations, growth records, notifications)
router.delete('/:id', staffOnly, async (req, res) => {
  try {
    const [r] = await db.execute('DELETE FROM children WHERE id = ?', [req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ message: 'Child not found' });
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to delete child' });
  }
});

module.exports = router;
