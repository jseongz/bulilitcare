const router = require('express').Router();
const db = require('../config/db');
const { loadAll } = require('../services/schedules');
const { ageInMonths } = require('../utils/dates');

// Data for printing offline health cards: GET /api/reports/cards?ids=1,2,3  (or ids=all)
router.get('/cards', async (req, res) => {
  try {
    const { children } = await loadAll();
    const raw = String(req.query.ids || '');
    const ids = raw === 'all' ? null : raw.split(',').map(Number).filter(Number.isInteger);
    const chosen = children.filter((c) => !ids || ids.includes(c.id)).slice(0, 200);
    if (!chosen.length) return res.json({ success: true, cards: [] });

    const [growth] = await db.query('SELECT * FROM growth_records WHERE child_id IN (?) ORDER BY record_date, id', [chosen.map((c) => c.id)]);
    const [named] = await db.query(
      `SELECT v.child_id, v.vaccine_id, u.name AS given_by_name FROM vaccinations v LEFT JOIN users u ON u.id = v.given_by
       WHERE v.child_id IN (?)`,
      [chosen.map((c) => c.id)]
    );
    const who = new Map(named.map((n) => [`${n.child_id}-${n.vaccine_id}`, n.given_by_name]));

    const cards = chosen.map((c) => ({
      child: {
        id: c.id, first_name: c.first_name, last_name: c.last_name, birth_date: c.birth_date, sex: c.sex,
        address: c.address, parent_name: c.parent_name, parent_phone: c.parent_phone, created_at: c.created_at
      },
      schedule: c.schedule.map((s) => (s.given ? { ...s, given: { ...s.given, given_by_name: who.get(`${c.id}-${s.id}`) || null } } : s)),
      growth: growth
        .filter((g) => g.child_id === c.id)
        .map((g) => ({
          id: g.id, record_date: g.record_date, weight_kg: Number(g.weight_kg), height_cm: Number(g.height_cm),
          age_months: Number(ageInMonths(c.birth_date, g.record_date).toFixed(1))
        }))
    }));
    res.json({ success: true, cards });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to load cards' });
  }
});

module.exports = router;
