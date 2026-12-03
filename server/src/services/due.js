const db = require('../config/db');
const { loadAll } = require('./schedules');

// One row per child + vaccine that is overdue or due within 7 days.
async function getDueItems() {
  const { children } = await loadAll();
  const [last] = await db.query(
    'SELECT child_id, vaccine_id, MAX(created_at) AS last_reminder FROM notifications GROUP BY child_id, vaccine_id'
  );
  const lastMap = new Map(last.map((l) => [`${l.child_id}-${l.vaccine_id}`, l.last_reminder]));

  const items = [];
  for (const c of children) {
    for (const s of c.schedule) {
      if (s.status !== 'overdue' && s.status !== 'due_soon') continue;
      items.push({
        child_id: c.id,
        child_name: `${c.first_name} ${c.last_name}`,
        first_name: c.first_name,
        parent_id: c.parent_id,
        parent_name: c.parent_name,
        parent_phone: c.parent_phone,
        parent_language: c.parent_language,
        vaccine_id: s.id,
        vaccine_name: s.name,
        due_date: s.due_date,
        status: s.status,
        last_reminder: lastMap.get(`${c.id}-${s.id}`) || null
      });
    }
  }
  items.sort((a, b) => (a.status === b.status ? 0 : a.status === 'overdue' ? -1 : 1) || a.due_date.localeCompare(b.due_date));
  return items;
}

module.exports = { getDueItems };
