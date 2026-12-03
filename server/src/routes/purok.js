const router = require('express').Router();
const db = require('../config/db');
// One barangay only: group children by purok (first part of the address) using JOINs + subqueries
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT purok, COUNT(*) AS children, COUNT(DISTINCT parent_id) AS parents, SUM(given) AS given, SUM(expected) AS expected,
              SUM(given >= expected) AS up_to_date
       FROM (
         SELECT c.id, c.parent_id, TRIM(SUBSTRING_INDEX(COALESCE(NULLIF(c.address, ''), 'No purok'), ',', 1)) AS purok,
           (SELECT COUNT(*) FROM vaccinations x WHERE x.child_id = c.id) AS given,
           (SELECT COUNT(*) FROM vaccines vc WHERE vc.age_days <= DATEDIFF(CURDATE(), c.birth_date)) AS expected
         FROM children c JOIN users u ON u.id = c.parent_id
       ) t GROUP BY purok ORDER BY purok`);
    res.json({ success: true, rows: rows.map((r) => ({ ...r, given: +r.given, expected: +r.expected, up_to_date: +r.up_to_date,
      coverage: r.expected ? Math.round((r.given / r.expected) * 100) : 100 })) });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Failed to load purok report' }); }
});
module.exports = router;
