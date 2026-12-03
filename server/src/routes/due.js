const router = require('express').Router();
const { getDueItems } = require('../services/due');

// Staff only (see app.js)
router.get('/', async (req, res) => {
  try {
    res.json({ success: true, items: await getDueItems() });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to load due vaccines' });
  }
});

module.exports = router;
