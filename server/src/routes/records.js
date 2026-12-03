const router = require('express').Router();
const db = require('../config/db');
const { staffOnly, loadChild } = require('../middleware/auth');
const { buildSchedule } = require('../utils/schedule');
const { parseYMD, todayLocal, ageInMonths } = require('../utils/dates');
const { weightReference, weightStatus, heightReference, heightStatus } = require('../utils/growthStandards');

/* ---------- VACCINATIONS ---------- */

// Full vaccine schedule of a child with status: given / overdue / due_soon / upcoming
router.get('/children/:id/schedule', loadChild, async (req, res) => {
  try {
    const [vaccines] = await db.query('SELECT * FROM vaccines ORDER BY age_days, id');
    const [given] = await db.execute(
      `SELECT v.*, u.name AS given_by_name FROM vaccinations v
       LEFT JOIN users u ON u.id = v.given_by WHERE v.child_id = ?`,
      [req.child.id]
    );
    const map = new Map(given.map((g) => [g.vaccine_id, g]));
    res.json({ success: true, schedule: buildSchedule(req.child.birth_date, vaccines, map) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to load vaccination schedule' });
  }
});

router.post('/children/:id/vaccinations', staffOnly, loadChild, async (req, res) => {
  try {
    const { vaccine_id, date_given, remarks } = req.body;
    const d = parseYMD(date_given);
    if (!Number.isInteger(Number(vaccine_id)) || !d) {
      return res.status(400).json({ message: 'Vaccine and a valid date are required' });
    }
    if (d > todayLocal()) return res.status(400).json({ message: 'Date given cannot be in the future' });
    if (d < parseYMD(req.child.birth_date)) return res.status(400).json({ message: 'Date given is before birth date' });
    await db.execute(
      `INSERT INTO vaccinations (child_id, vaccine_id, date_given, remarks, given_by) VALUES (?, ?, ?, ?, ?)`,
      [req.child.id, Number(vaccine_id), date_given, remarks || null, req.user.id]
    );
    res.status(201).json({ success: true });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'This vaccine is already recorded' });
    console.error(e);
    res.status(500).json({ message: 'Failed to save vaccination' });
  }
});

router.delete('/vaccinations/:id', staffOnly, async (req, res) => {
  try {
    const [r] = await db.execute('DELETE FROM vaccinations WHERE id = ?', [req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ message: 'Record not found' });
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to delete vaccination' });
  }
});

/* ---------- GROWTH ---------- */

router.get('/children/:id/growth', loadChild, async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM growth_records WHERE child_id = ? ORDER BY record_date, id',
      [req.child.id]
    );
    const records = rows.map((r) => {
      const months = ageInMonths(req.child.birth_date, r.record_date);
      return {
        ...r,
        weight_kg: Number(r.weight_kg),
        height_cm: Number(r.height_cm),
        age_months: Number(months.toFixed(1)),
        reference: weightReference(req.child.sex, months),
        status: weightStatus(req.child.sex, months, r.weight_kg),
        height_reference: heightReference(req.child.sex, months),
        height_status: heightStatus(req.child.sex, months, r.height_cm)
      };
    });
    res.json({ success: true, records });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to load growth records' });
  }
});

router.post('/children/:id/growth', staffOnly, loadChild, async (req, res) => {
  try {
    const { record_date, weight_kg, height_cm, notes } = req.body;
    const d = parseYMD(record_date);
    const w = Number(weight_kg);
    const h = Number(height_cm);
    if (!d || !(w > 0 && w < 40) || !(h > 0 && h < 150)) {
      return res.status(400).json({ message: 'Valid date, weight (kg), and height (cm) are required' });
    }
    if (d > todayLocal()) return res.status(400).json({ message: 'Date cannot be in the future' });
    if (d < parseYMD(req.child.birth_date)) return res.status(400).json({ message: 'Date is before birth date' });
    await db.execute(
      `INSERT INTO growth_records (child_id, record_date, weight_kg, height_cm, notes, recorded_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.child.id, record_date, w, h, notes || null, req.user.id]
    );
    res.status(201).json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to save growth record' });
  }
});

router.delete('/growth/:id', staffOnly, async (req, res) => {
  try {
    const [r] = await db.execute('DELETE FROM growth_records WHERE id = ?', [req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ message: 'Record not found' });
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to delete growth record' });
  }
});

module.exports = router;
