// Run once: npm run seed  (creates demo accounts + demo children)
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./config/db');
const { fmtYMD, DAY } = require('./utils/dates');
const { weightReference, heightReference } = require('./utils/growthStandards');

async function addUser(name, username, password, role, phone) {
  const [ex] = await db.execute('SELECT id FROM users WHERE username = ?', [username]);
  if (ex.length) return { id: ex[0].id, existed: true };
  const [r] = await db.execute(
    'INSERT INTO users (name, username, password_hash, role, phone) VALUES (?, ?, ?, ?, ?)',
    [name, username, await bcrypt.hash(password, 10), role, phone]
  );
  return { id: r.insertId, existed: false };
}

// ageDays: how old the child is today. skip: vaccine names NOT given (will show as overdue/due).
// wf / hf: factor of the WHO median (below ~0.78 weight = underweight, below ~0.93 height = stunted)
async function addChild({ first, last, sex, ageDays, address, parentId, nurseId, skip = [], wf = 1, hf = 1 }) {
  const birth = new Date();
  birth.setDate(birth.getDate() - ageDays);
  const [c] = await db.execute(
    'INSERT INTO children (first_name, last_name, birth_date, sex, address, parent_id) VALUES (?, ?, ?, ?, ?, ?)',
    [first, last, fmtYMD(birth), sex, address, parentId]
  );
  const [vaccines] = await db.query('SELECT * FROM vaccines');
  for (const v of vaccines) {
    if (v.age_days + 7 <= ageDays && !skip.includes(v.name)) {
      const d = new Date(birth.getTime() + v.age_days * DAY);
      await db.execute('INSERT INTO vaccinations (child_id, vaccine_id, date_given, given_by) VALUES (?, ?, ?, ?)', [c.insertId, v.id, fmtYMD(d), nurseId]);
    }
  }
  for (const days of [0, 30, 90, 180, 270, 365, 540, 730, 1000]) {
    if (days > ageDays) break;
    const months = days / 30.4375;
    const w = (weightReference(sex, months).median * wf).toFixed(1);
    const h = (heightReference(sex, months).median * hf).toFixed(1);
    const d = new Date(birth.getTime() + days * DAY);
    await db.execute('INSERT INTO growth_records (child_id, record_date, weight_kg, height_cm, recorded_by) VALUES (?, ?, ?, ?, ?)', [c.insertId, fmtYMD(d), w, h, nurseId]);
  }
}

(async () => {
  await addUser('Super Administrator', 'superadmin', 'super123', 'superadmin', null);
  await addUser('Nurse Rosa Santos', 'admin', 'admin123', 'admin', null);
  const nurse = await addUser('Nurse Sarah', 'nurse', 'nurse123', 'health_worker', null);

  const demo = [
    { name: 'Maria Dela Cruz', user: 'maria', phone: '09171234567',
      kid: { first: 'Juan', last: 'Dela Cruz', sex: 'M', ageDays: 730, address: 'Purok 1, Zone 4', skip: ['Vitamin A Supplement'] } },
    { name: 'Elena Andres', user: 'elena', phone: '09151112222',
      kid: { first: 'Sofia', last: 'Andres', sex: 'F', ageDays: 125, address: 'Purok 3, Zone 4', wf: 0.74, skip: ['Pentavalent 3', 'OPV 3', 'IPV 1', 'PCV 3'] } },
    { name: 'Juana Mendoza', user: 'juana', phone: '09223334444',
      kid: { first: 'Carlo', last: 'Mendoza', sex: 'M', ageDays: 362, address: 'Purok 2, Zone 4', hf: 0.9 } },
    { name: 'Narda Locsin', user: 'narda', phone: '09087778888',
      kid: { first: 'Angel', last: 'Locsin Jr.', sex: 'F', ageDays: 548, address: 'Purok 4, Zone 4' } },
    { name: 'Maria Penduko', user: 'penduko', phone: '09175550000',
      kid: { first: 'Pedro', last: 'Penduko', sex: 'M', ageDays: 1096, address: 'Purok 1, Zone 4' } }
  ];

  for (const d of demo) {
    const p = await addUser(d.name, d.user, 'parent123', 'parent', d.phone);
    if (!p.existed) await addChild({ ...d.kid, parentId: p.id, nurseId: nurse.id });
  }
  const [[a]] = await db.query('SELECT COUNT(*) AS n FROM announcements').catch(() => [[{ n: 1 }]]);
  if (a.n === 0) {
    await db.execute("INSERT INTO announcements (title, body, tag, created_by) VALUES ('Libreng Bakuna Day', 'Every Wednesday, 8AM-12NN at the Barangay Health Center. Bring your child\\'s health card.', 'Vaccine', ?)", [nurse.id]);
  }
  console.log('Seed done. Logins -> superadmin/super123, admin/admin123, nurse/nurse123, maria/parent123 (also elena, juana, narda, penduko / parent123)');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });