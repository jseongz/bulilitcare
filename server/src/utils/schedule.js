const { DAY, parseYMD, fmtYMD, todayLocal, daysBetween } = require('./dates');

// given: Map(vaccine_id -> vaccination row)
function buildSchedule(birthDate, vaccines, given) {
  const today = todayLocal();
  const birth = parseYMD(birthDate);
  return vaccines.map((v) => {
    const due = new Date(birth.getTime() + v.age_days * DAY);
    const record = given.get(v.id) || null;
    let status;
    if (record) status = 'given';
    else {
      const diff = daysBetween(today, due);
      status = diff < 0 ? 'overdue' : diff <= 7 ? 'due_soon' : 'upcoming';
    }
    return { ...v, due_date: fmtYMD(due), status, given: record };
  });
}

module.exports = { buildSchedule };
