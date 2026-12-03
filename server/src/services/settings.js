const db = require('../config/db');

const DEFAULTS = {
  center_name: 'Brgy. Poblacion Health Center',
  zone: 'Zone 4, District II',
  address: 'Barangay Hall Compound, Brgy. Poblacion',
  open_days: [1, 2, 3, 4, 5], // 0=Sun ... 6=Sat
  open_hour: 8,
  close_hour: 17,
  coverage_target: 85,
  announcement: {
    title: 'Mass Vaccination Schedule',
    tag: 'Special',
    text: 'Free Measles-Rubella and deworming drive on November 25, 8:00 AM - 3:00 PM at the Barangay Covered Court.'
  },
  schedule: {
    title: 'Vaccination Hours',
    tag: 'Regular',
    text: 'Regular infant vaccination every Monday and Wednesday, 8:00 AM to 12:00 NN.'
  },
  worker: { name: 'Ate Rosa Santos (BHW)', contact: '0917-123-4567' }
};

async function getSettings() {
  try {
    const [rows] = await db.query("SELECT v FROM settings WHERE k = 'health_center'");
    if (!rows.length) return DEFAULTS;
    const saved = JSON.parse(rows[0].v);
    return {
      ...DEFAULTS,
      ...saved,
      announcement: { ...DEFAULTS.announcement, ...(saved.announcement || {}) },
      schedule: { ...DEFAULTS.schedule, ...(saved.schedule || {}) },
      worker: { ...DEFAULTS.worker, ...(saved.worker || {}) }
    };
  } catch {
    return DEFAULTS;
  }
}

async function saveSettings(obj) {
  await db.execute(
    "INSERT INTO settings (k, v) VALUES ('health_center', ?) ON DUPLICATE KEY UPDATE v = VALUES(v)",
    [JSON.stringify(obj)]
  );
}

module.exports = { DEFAULTS, getSettings, saveSettings };
