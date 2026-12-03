let locale = 'en-US';
export const setLocale = (l) => { locale = l; };

export function parseYMD(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}

export function fmtDate(s) {
  const d = parseYMD(s);
  return d ? d.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
}

export const fmtMonth = (i) => new Date(2026, i, 1).toLocaleDateString(locale, { month: 'short' });

export function todayYMD() {
  const t = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}`;
}

// t = translate function from useI18n()
export function ageText(birth, t) {
  const b = parseYMD(birth);
  if (!b) return '';
  const now = new Date();
  let months = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
  if (now.getDate() < b.getDate()) months--;
  if (months < 1) {
    const n = Math.max(0, Math.floor((now - b) / 86400000));
    return t(n === 1 ? 'age.day_one' : 'age.days', { n });
  }
  if (months < 24) return t(months === 1 ? 'age.month_one' : 'age.months', { n: months });
  const y = Math.floor(months / 12);
  const m = months % 12;
  return m ? t('age.yearsMonths', { y, m }) : t(y === 1 ? 'age.year_one' : 'age.years', { n: y });
}

export const childCode = (c) => `BC-${String(c.created_at || '').slice(0, 4) || '0000'}-${String(c.id).padStart(3, '0')}`;

// 'full' | 'overdue' | 'ongoing'
export const vaxState = (c) => (c.total > 0 && c.given === c.total ? 'full' : c.overdue > 0 ? 'overdue' : 'ongoing');

export const errMsg = (err, fallback) => err?.response?.data?.message || fallback;

export function downloadCSV(filename, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = '\uFEFF' + rows.map((r) => r.map(esc).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
