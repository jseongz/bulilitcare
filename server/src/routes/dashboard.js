const router = require('express').Router();
const { buildOverview } = require('../services/reports');
const { getDueItems } = require('../services/due');

router.get('/', async (req, res) => {
  try {
    const [overview, items] = await Promise.all([buildOverview(), getDueItems()]);
    res.json({ success: true, ...overview, due_items: items.slice(0, 5), due_total: items.length });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to load dashboard' });
  }
});

module.exports = router;
