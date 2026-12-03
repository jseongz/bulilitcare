const router = require('express').Router();
const db = require('../config/db');
const isStaff = (u) => ['superadmin', 'admin', 'health_worker'].includes(u.role);

router.get('/', async (req, res) => {
  try {
    const where = []; const args = [];
    if (!isStaff(req.user)) { where.push('c.parent_id = ?'); args.push(req.user.id); }
    if (req.query.child_id) { where.push('l.child_id = ?'); args.push(req.query.child_id); }
    if (req.query.fever === '1') where.push('l.temperature >= 38.5');
    if (req.query.q) { where.push('(c.first_name LIKE ? OR c.last_name LIKE ? OR l.symptoms LIKE ?)'); args.push(...Array(3).fill(`%${req.query.q}%`)); }
    const [rows] = await db.query(
      `SELECT l.*, c.first_name, c.last_name, p.name AS parent_name, p.phone
       FROM symptom_logs l JOIN children c ON c.id = l.child_id JOIN users p ON p.id = c.parent_id
       ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY l.id DESC LIMIT 200`, args);
    res.json({ success: true, logs: rows });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Failed to load symptom logs' }); }
});

router.post('/', async (req, res) => {
  try {
    const { child_id, vaccine_name, temperature, symptoms, care_notes } = req.body;
    if (!child_id) return res.status(400).json({ message: 'Choose a child' });
    const temp = temperature === '' || temperature == null ? null : Number(temperature);
    if (temp !== null && (Number.isNaN(temp) || temp < 30 || temp > 45)) return res.status(400).json({ message: 'Temperature must be between 30 and 45 °C' });
    if (temp === null && !String(symptoms || '').trim()) return res.status(400).json({ message: 'Enter a temperature or describe the symptoms' });
    if (!isStaff(req.user)) {
      const [c] = await db.execute('SELECT id FROM children WHERE id = ? AND parent_id = ?', [child_id, req.user.id]);
      if (!c.length) return res.status(403).json({ message: 'Not allowed' });
    }
    await db.execute('INSERT INTO symptom_logs (child_id, vaccine_name, temperature, symptoms, care_notes, logged_by) VALUES (?, ?, ?, ?, ?, ?)',
      [child_id, vaccine_name || null, temp, (symptoms || '').slice(0, 250) || null, (care_notes || '').slice(0, 250) || null, req.user.id]);
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Could not save entry' }); }
});

router.delete('/:id', async (req, res) => {
  const staff = isStaff(req.user);
  await db.execute(
    staff ? 'DELETE FROM symptom_logs WHERE id = ?' : 'DELETE l FROM symptom_logs l JOIN children c ON c.id = l.child_id WHERE l.id = ? AND c.parent_id = ?',
    staff ? [req.params.id] : [req.params.id, req.user.id]);
  res.json({ success: true });
});
module.exports = router;