const db = require('../config/db');
const { getDueItems } = require('./due');
const { getSettings } = require('./settings');
const { sendSms } = require('./sms');
const messages = require('./messages');

// Creates an in-app notification and sends an SMS for ONE due/overdue item.
// force=false -> skips if the same reminder was already sent in the last 7 days.
async function sendReminder(item, { force = false } = {}) {
  const kind = item.status === 'overdue' ? 'overdue' : 'due';
  if (!force) {
    const [exists] = await db.execute(
      `SELECT id FROM notifications
       WHERE child_id = ? AND vaccine_id = ? AND kind = ? AND created_at > (NOW() - INTERVAL 7 DAY) LIMIT 1`,
      [item.child_id, item.vaccine_id, kind]
    );
    if (exists.length) return { created: false, sms_status: 'recent' };
  }
  const settings = await getSettings();
  const lang = item.parent_language === 'tl' ? 'tl' : 'en';
  const message = messages[lang][kind](item.first_name, item.vaccine_name, item.due_date, settings.center_name);

  const [ins] = await db.execute(
    'INSERT INTO notifications (user_id, child_id, vaccine_id, kind, message) VALUES (?, ?, ?, ?, ?)',
    [item.parent_id, item.child_id, item.vaccine_id, kind, message]
  );
  const status = await sendSms(item.parent_phone, message);
  await db.execute('UPDATE notifications SET sms_status = ? WHERE id = ?', [status, ins.insertId]);
  return { created: true, sms_status: status };
}

async function generateReminders({ force = false } = {}) {
  const items = await getDueItems();
  let created = 0;
  for (const item of items) {
    const r = await sendReminder(item, { force });
    if (r.created) created++;
  }
  return created;
}

module.exports = { sendReminder, generateReminders };
