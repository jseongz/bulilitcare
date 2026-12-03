const router = require('express').Router();
const { superOnly } = require('../middleware/auth');
const { getSettings, saveSettings } = require('../services/settings');

const str = (v, max) => String(v ?? '').trim().slice(0, max);
const int = (v, min, max, fallback) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
};

router.get('/', async (req, res) => {
  res.json({ success: true, settings: await getSettings() });
});

router.put('/', superOnly, async (req, res) => {
  try {
    const b = req.body || {};
    const out = {
      center_name: str(b.center_name, 120),
      zone: str(b.zone, 120),
      address: str(b.address, 200),
      open_days: Array.isArray(b.open_days)
        ? [...new Set(b.open_days.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6))]
        : [1, 2, 3, 4, 5],
      open_hour: int(b.open_hour, 0, 23, 8),
      close_hour: int(b.close_hour, 1, 24, 17),
      coverage_target: int(b.coverage_target, 1, 100, 85),
      announcement: { title: str(b.announcement?.title, 120), tag: str(b.announcement?.tag, 30), text: str(b.announcement?.text, 500) },
      schedule: { title: str(b.schedule?.title, 120), tag: str(b.schedule?.tag, 30), text: str(b.schedule?.text, 500) },
      worker: { name: str(b.worker?.name, 120), contact: str(b.worker?.contact, 40) }
    };
    if (!out.center_name) return res.status(400).json({ message: 'Health center name is required' });
    if (out.open_hour >= out.close_hour) return res.status(400).json({ message: 'Closing hour must be later than opening hour' });
    await saveSettings(out);
    res.json({ success: true, settings: await getSettings() });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to save settings' });
  }
});

module.exports = router;