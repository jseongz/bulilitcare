const router = require('express').Router();
const db = require('../config/db');

// Children with overdue vaccines (JOIN children + users + vaccines, NOT EXISTS vaccinations), grouped per child, filter by purok / status
const OVERDUE = `FROM vaccines v WHERE DATE_ADD(c.birth_date, INTERVAL v.age_days DAY) < CURDATE()
  AND NOT EXISTS (SELECT 1 FROM vaccinations x WHERE x.child_id = c.id AND x.vaccine_id = v.id)`;

// Children who need a follow-up: overdue vaccines OR an unresolved no-show (JOIN children + users, subqueries on vaccines / appointments / followups)
router.get('/', async (req, res) => {
  try {
    const where = []; const args = [];
    if (req.query.q) { where.push('(first_name LIKE ? OR last_name LIKE ? OR parent_name LIKE ?)'); args.push(...Array(3).fill(`%${req.query.q}%`)); }
    if (req.query.purok) { where.push('purok = ?'); args.push(req.query.purok); }
    if (req.query.status) { where.push(req.query.status === 'none' ? 'last_status IS NULL' : 'last_status = ?'); if (req.query.status !== 'none') args.push(req.query.status); }
    const [rows] = await db.query(
      `SELECT * FROM (
         SELECT c.id AS child_id, c.first_name, c.last_name,
                TRIM(SUBSTRING_INDEX(COALESCE(NULLIF(c.address, ''), 'No purok'), ',', 1)) AS purok,
                p.name AS parent_name, p.phone,
                (SELECT COUNT(*) ${OVERDUE}) AS overdue_count,
                COALESCE((SELECT DATEDIFF(CURDATE(), MIN(DATE_ADD(c.birth_date, INTERVAL v.age_days DAY))) ${OVERDUE}), 0) AS days_overdue,
                (SELECT GROUP_CONCAT(v.name ORDER BY v.age_days SEPARATOR ', ') ${OVERDUE}) AS vaccines,
                (SELECT COUNT(*) FROM appointments a WHERE a.child_id = c.id AND a.status = 'no_show'
                   AND NOT EXISTS (SELECT 1 FROM vaccinations x WHERE x.child_id = a.child_id AND x.vaccine_id = a.vaccine_id)) AS no_shows,
                (SELECT f.status FROM followups f WHERE f.child_id = c.id ORDER BY f.id DESC LIMIT 1) AS last_status,
                (SELECT f.note FROM followups f WHERE f.child_id = c.id ORDER BY f.id DESC LIMIT 1) AS last_note,
                (SELECT f.created_at FROM followups f WHERE f.child_id = c.id ORDER BY f.id DESC LIMIT 1) AS last_contact
         FROM children c JOIN users p ON p.id = c.parent_id
       ) t WHERE (overdue_count > 0 OR no_shows > 0) ${where.length ? 'AND ' + where.join(' AND ') : ''}
       ORDER BY no_shows DESC, days_overdue DESC`, args);
    const puroks = {};
    rows.forEach((r) => { puroks[r.purok] = (puroks[r.purok] || 0) + 1; });
    res.json({ success: true, rows, puroks });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Failed to load follow-ups' }); }
});

router.post('/', async (req, res) => {
  const { child_id, status, note } = req.body;
  if (!child_id || !['contacted', 'scheduled', 'unreachable', 'refused'].includes(status)) return res.status(400).json({ message: 'Invalid follow-up' });
  await db.execute('INSERT INTO followups (child_id, status, note, created_by) VALUES (?, ?, ?, ?)', [child_id, status, (note || '').slice(0, 250) || null, req.user.id]);
  res.json({ success: true });
});
module.exports = router;