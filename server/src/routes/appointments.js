const router = require('express').Router();
const db = require('../config/db');
const isStaff = (u) => ['superadmin', 'admin', 'health_worker'].includes(u.role);

const BASE = `SELECT a.*, DATE_FORMAT(a.preferred_date, '%Y-%m-%d') AS preferred_date,
    DATE_FORMAT(a.rescheduled_from, '%Y-%m-%d') AS rescheduled_from,
    (a.preferred_date > CURDATE() AND a.status IN ('pending','approved')) AS can_change,
    (a.preferred_date <= CURDATE() AND a.status IN ('pending','approved')) AS can_no_show,
    c.first_name, c.last_name, v.name AS vaccine, p.name AS parent_name, p.phone
  FROM appointments a JOIN children c ON c.id = a.child_id JOIN vaccines v ON v.id = a.vaccine_id JOIN users p ON p.id = c.parent_id`;

// A barangay day must exist and still have free slots (cancelled / rejected / no-show do not take a slot)
async function slotProblem(date) {
  const [rows] = await db.query(
    `SELECT capacity, (SELECT COUNT(*) FROM appointments WHERE preferred_date = ? AND status IN ('pending','approved')) AS booked FROM barangay_slots WHERE slot_date = ?`,
    [date, date]);
  if (!rows.length) return [400, 'There is no barangay vaccination schedule on that date'];
  if (rows[0].booked >= rows[0].capacity) return [409, 'That day is already full. Please pick another date.'];
  return null;
}

async function loadOwn(req, res) {
  const [rows] = await db.query(
    `SELECT a.id, a.status, DATE_FORMAT(a.preferred_date, '%Y-%m-%d') AS old_date, (a.preferred_date > CURDATE()) AS future, (a.preferred_date <= CURDATE()) AS past, c.parent_id
     FROM appointments a JOIN children c ON c.id = a.child_id WHERE a.id = ?`, [req.params.id]);
  const a = rows[0];
  if (!a) { res.status(404).json({ message: 'Request not found' }); return null; }
  if (!isStaff(req.user) && a.parent_id !== req.user.id) { res.status(403).json({ message: 'Not allowed' }); return null; }
  return a;
}
const changeProblem = (req, a) => {
  if (!['pending', 'approved'].includes(a.status)) return 'This request can no longer be changed';
  if (!isStaff(req.user) && !a.future) return 'Same-day or past appointments cannot be changed here. Please contact your health worker.';
  return null;
};

router.get('/', async (req, res) => {
  try {
    const where = []; const args = [];
    if (!isStaff(req.user)) { where.push('c.parent_id = ?'); args.push(req.user.id); }
    if (req.query.status) { where.push('a.status = ?'); args.push(req.query.status); }
    if (req.query.q) { where.push('(c.first_name LIKE ? OR c.last_name LIKE ? OR v.name LIKE ?)'); args.push(...Array(3).fill(`%${req.query.q}%`)); }
    const [rows] = await db.query(`${BASE} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY a.id DESC`, args);
    res.json({ success: true, appointments: rows });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Failed to load appointments' }); }
});

router.post('/', async (req, res) => {
  try {
    const { child_id, vaccine_id, preferred_date, note } = req.body;
    if (!child_id || !vaccine_id || !preferred_date) return res.status(400).json({ message: 'Child, vaccine and date are required' });
    if (!isStaff(req.user)) {
      const [c] = await db.execute('SELECT id FROM children WHERE id = ? AND parent_id = ?', [child_id, req.user.id]);
      if (!c.length) return res.status(403).json({ message: 'Not allowed' });
    }
    const [dup] = await db.execute("SELECT id FROM appointments WHERE child_id = ? AND vaccine_id = ? AND status = 'pending'", [child_id, vaccine_id]);
    if (dup.length) return res.status(409).json({ message: 'You already have a pending request for this vaccine' });
    const problem = await slotProblem(preferred_date);
    if (problem) return res.status(problem[0]).json({ message: problem[1] });
    await db.execute('INSERT INTO appointments (child_id, vaccine_id, preferred_date, note) VALUES (?, ?, ?, ?)', [child_id, vaccine_id, preferred_date, note || null]);
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Could not send request' }); }
});

// Staff: approve / reject / no-show
router.patch('/:id', async (req, res) => {
  if (!isStaff(req.user)) return res.status(403).json({ message: 'Health workers only' });
  const { status, staff_note } = req.body;
  if (!['approved', 'rejected', 'pending', 'no_show'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const a = await loadOwn(req, res); if (!a) return;
  if (status === 'no_show') {
    if (!['pending', 'approved'].includes(a.status)) return res.status(400).json({ message: 'Only active requests can be marked as no-show' });
    if (!a.past) return res.status(400).json({ message: 'You can mark a no-show only on or after the appointment date' });
  }
  await db.execute('UPDATE appointments SET status = ?, staff_note = ?, decided_by = ? WHERE id = ?', [status, staff_note || null, req.user.id, req.params.id]);
  res.json({ success: true });
});

// Parent or staff: cancel with a reason. The slot returns to the pool right away.
router.post('/:id/cancel', async (req, res) => {
  const reason = String(req.body.reason || '').trim();
  if (reason.length < 3) return res.status(400).json({ message: 'Please tell us the reason (for example: the child is sick)' });
  const a = await loadOwn(req, res); if (!a) return;
  const problem = changeProblem(req, a);
  if (problem) return res.status(400).json({ message: problem });
  await db.execute("UPDATE appointments SET status = 'cancelled', reason = ?, cancelled_by = ? WHERE id = ?", [reason.slice(0, 250), req.user.id, a.id]);
  res.json({ success: true });
});

// Parent or staff: move to another barangay day with a reason
router.post('/:id/reschedule', async (req, res) => {
  const reason = String(req.body.reason || '').trim();
  const newDate = String(req.body.new_date || '');
  if (reason.length < 3) return res.status(400).json({ message: 'Please tell us the reason for rescheduling' });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) return res.status(400).json({ message: 'Choose a new date on the calendar' });
  const a = await loadOwn(req, res); if (!a) return;
  const problem = changeProblem(req, a);
  if (problem) return res.status(400).json({ message: problem });
  if (newDate === a.old_date) return res.status(400).json({ message: 'Please choose a different date' });
  const [[chk]] = await db.query('SELECT (? > CURDATE()) AS ok', [newDate]);
  if (!chk.ok) return res.status(400).json({ message: 'The new date must be in the future' });
  const slot = await slotProblem(newDate);
  if (slot) return res.status(slot[0]).json({ message: slot[1] });
  // a parent's change goes back to "pending" so the health worker can confirm it again
  await db.execute('UPDATE appointments SET preferred_date = ?, rescheduled_from = ?, reason = ?, status = ? WHERE id = ?',
    [newDate, a.old_date, reason.slice(0, 250), isStaff(req.user) ? a.status : 'pending', a.id]);
  res.json({ success: true });
});

router.delete('/:id', async (req, res) => {
  if (!isStaff(req.user)) return res.status(403).json({ message: 'Use Cancel and give a reason' });
  await db.execute('DELETE FROM appointments WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});
module.exports = router;