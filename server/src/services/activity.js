const db = require('../config/db');
async function logActivity(userId, action, entity, detail, ip) {
  try {
    await db.execute('INSERT INTO activity_logs (user_id, action, entity, detail, ip) VALUES (?, ?, ?, ?, ?)',
      [userId || null, action, entity || null, (detail || '').slice(0, 250), ip || null]);
  } catch (e) { console.error('log failed', e.message); }
}
module.exports = { logActivity };
