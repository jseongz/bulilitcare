const router = require('express').Router();
const db = require('../config/db');
// Staff only (mounted with staffOnly). Vaccine inventory: JOIN vaccines + vaccine_stock, plus doses given from vaccinations
router.get('/', async (req, res) => {
  const [rows] = await db.query(
    `SELECT v.id AS vaccine_id, v.name, v.age_label, COALESCE(s.quantity, 0) AS quantity, COALESCE(s.low_threshold, 10) AS low_threshold,
            DATE_FORMAT(s.expiry_date, '%Y-%m-%d') AS expiry_date, DATEDIFF(s.expiry_date, CURDATE()) AS days_to_expiry,
            (SELECT COUNT(*) FROM vaccinations x WHERE x.vaccine_id = v.id) AS doses_given
     FROM vaccines v LEFT JOIN vaccine_stock s ON s.vaccine_id = v.id ORDER BY v.id`);
  res.json({ success: true, stock: rows, low: rows.filter((r) => r.quantity <= r.low_threshold).length, near_expiry: rows.filter((r) => r.days_to_expiry !== null && r.days_to_expiry <= 30).length });
});
router.put('/:vaccineId', async (req, res) => {
  const q = Math.max(0, parseInt(req.body.quantity, 10) || 0);
  const l = Math.max(0, parseInt(req.body.low_threshold, 10) || 10);
  const exp = /^\d{4}-\d{2}-\d{2}$/.test(req.body.expiry_date || '') ? req.body.expiry_date : null;
  await db.execute('INSERT INTO vaccine_stock (vaccine_id, quantity, low_threshold, expiry_date) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE quantity = VALUES(quantity), low_threshold = VALUES(low_threshold), expiry_date = VALUES(expiry_date)', [req.params.vaccineId, q, l, exp]);
  res.json({ success: true });
});
module.exports = router;