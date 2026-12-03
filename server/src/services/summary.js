const db = require('../config/db');
const { buildSchedule } = require('../utils/schedule');
const { ageInMonths } = require('../utils/dates');
const { weightStatus, heightStatus } = require('../utils/growthStandards');

// Returns Map(childId -> vaccination + nutrition summary)
async function summarize(children) {
  const out = new Map();
  if (!children.length) return out;
  const ids = children.map((c) => c.id);

  const [vaccines] = await db.query('SELECT * FROM vaccines ORDER BY age_days, id');
  const [given] = await db.query('SELECT * FROM vaccinations WHERE child_id IN (?)', [ids]);
  const [growth] = await db.query(
    `SELECT g.* FROM growth_records g
     JOIN (SELECT child_id, MAX(id) AS mid FROM growth_records
           WHERE child_id IN (?) GROUP BY child_id) m ON m.mid = g.id`,
    [ids]
  );

  const givenByChild = new Map();
  given.forEach((g) => {
    if (!givenByChild.has(g.child_id)) givenByChild.set(g.child_id, new Map());
    givenByChild.get(g.child_id).set(g.vaccine_id, g);
  });
  const latestGrowth = new Map(growth.map((g) => [g.child_id, g]));

  for (const c of children) {
    const schedule = buildSchedule(c.birth_date, vaccines, givenByChild.get(c.id) || new Map());
    const g = latestGrowth.get(c.id);
    let weight_status = 'no_data';
    let height_status = 'no_data';
    let nutrition = 'no_data';
    if (g) {
      const months = ageInMonths(c.birth_date, g.record_date);
      weight_status = weightStatus(c.sex, months, g.weight_kg);
      height_status = heightStatus(c.sex, months, g.height_cm);
      nutrition = weight_status === 'underweight' ? 'underweight' : height_status === 'stunted' ? 'stunted' : 'normal';
    }
    out.set(c.id, {
      given: schedule.filter((s) => s.status === 'given').length,
      total: schedule.length,
      overdue: schedule.filter((s) => s.status === 'overdue').length,
      due_soon: schedule.filter((s) => s.status === 'due_soon').length,
      latest_weight: g ? Number(g.weight_kg) : null,
      latest_height: g ? Number(g.height_cm) : null,
      latest_record_date: g ? g.record_date : null,
      weight_status,
      height_status,
      nutrition
    });
  }
  return out;
}

module.exports = { summarize };
