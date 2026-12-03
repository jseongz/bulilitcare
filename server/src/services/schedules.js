const db = require('../config/db');
const { buildSchedule } = require('../utils/schedule');

// Loads every child with the parent info and the full vaccine schedule.
async function loadAll() {
  const [children] = await db.query(
    `SELECT c.*, u.name AS parent_name, u.phone AS parent_phone, u.language AS parent_language
     FROM children c JOIN users u ON u.id = c.parent_id
     ORDER BY c.last_name, c.first_name`
  );
  const [vaccines] = await db.query('SELECT * FROM vaccines ORDER BY age_days, id');
  const [given] = await db.query('SELECT * FROM vaccinations');
  const byChild = new Map();
  given.forEach((g) => {
    if (!byChild.has(g.child_id)) byChild.set(g.child_id, new Map());
    byChild.get(g.child_id).set(g.vaccine_id, g);
  });
  return {
    vaccines,
    children: children.map((c) => ({ ...c, schedule: buildSchedule(c.birth_date, vaccines, byChild.get(c.id) || new Map()) }))
  };
}

module.exports = { loadAll };
