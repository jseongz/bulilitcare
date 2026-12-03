const { loadAll } = require('./schedules');
const { summarize } = require('./summary');
const { getSettings } = require('./settings');
const { parseYMD, fmtYMD, todayLocal } = require('../utils/dates');

const r1 = (n) => Math.round(n * 10) / 10;

async function buildOverview() {
  const { vaccines, children } = await loadAll();
  const sums = await summarize(children);
  const settings = await getSettings();
  const today = todayLocal();
  const year = today.getFullYear();
  const ym = fmtYMD(today).slice(0, 7);

  const total = children.length;
  const rows = children.map((c) => ({ ...sums.get(c.id), created_at: c.created_at }));
  const upToDate = rows.filter((r) => r.overdue === 0).length;

  const nutrition = { normal: 0, underweight: 0, stunted: 0, no_data: 0 };
  rows.forEach((r) => nutrition[r.nutrition]++);
  const tracked = nutrition.normal + nutrition.underweight + nutrition.stunted;
  const pct = (n) => (tracked ? r1((n / tracked) * 100) : 0);
  const needsVisit = nutrition.underweight + nutrition.stunted;

  // Monthly chart (current year):
  //  completed = doses administered in that month
  //  missed    = doses that fell due in that month and were NOT given by the end of that month
  const monthly = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, completed: 0, missed: 0 }));
  for (const c of children) {
    for (const s of c.schedule) {
      if (s.given && s.given.date_given.startsWith(String(year))) monthly[Number(s.given.date_given.slice(5, 7)) - 1].completed++;
      if (s.due_date.startsWith(String(year))) {
        const m = Number(s.due_date.slice(5, 7)) - 1;
        const endOfMonth = new Date(year, m + 1, 0);
        const pastDue = parseYMD(s.due_date) < today;
        const givenInTime = s.given && parseYMD(s.given.date_given) <= endOfMonth;
        if (pastDue && !givenInTime) monthly[m].missed++;
      }
    }
  }

  // Coverage per vaccine (children who already reached the age for that dose)
  const perVaccine = vaccines.map((v) => {
    let given = 0;
    let overdue = 0;
    for (const c of children) {
      const s = c.schedule.find((x) => x.id === v.id);
      if (s.given) given++;
      else if (s.status === 'overdue') overdue++;
    }
    const eligible = given + overdue;
    return { id: v.id, name: v.name, age_label: v.age_label, eligible, given, overdue, pct: eligible ? r1((given / eligible) * 100) : 0 };
  });

  return {
    year,
    total_children: total,
    new_this_month: rows.filter((r) => String(r.created_at).slice(0, 7) === ym).length,
    up_to_date: upToDate,
    complete_pct: total ? r1((upToDate / total) * 100) : 0,
    remaining: total - upToDate,
    coverage_target: settings.coverage_target,
    due_children: rows.filter((r) => r.overdue > 0 || r.due_soon > 0).length,
    overdue_children: rows.filter((r) => r.overdue > 0).length,
    needs_visit: needsVisit,
    needs_visit_pct: total ? r1((needsVisit / total) * 100) : 0,
    nutrition: {
      ...nutrition,
      tracked,
      normal_pct: pct(nutrition.normal),
      underweight_pct: pct(nutrition.underweight),
      stunted_pct: pct(nutrition.stunted)
    },
    monthly,
    vaccines: perVaccine
  };
}

module.exports = { buildOverview };
