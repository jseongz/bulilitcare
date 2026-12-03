const DAY = 86400000;

function parseYMD(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

function fmtYMD(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function todayLocal() {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate());
}

function daysBetween(a, b) {
  return Math.round((b - a) / DAY);
}

function ageInMonths(birthYMD, onYMD) {
  const b = parseYMD(birthYMD);
  const d = parseYMD(onYMD);
  return Math.max(0, daysBetween(b, d) / 30.4375);
}

module.exports = { DAY, parseYMD, fmtYMD, todayLocal, daysBetween, ageInMonths };
