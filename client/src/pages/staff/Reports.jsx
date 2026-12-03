import { useEffect, useState } from 'react';
import { Printer, Download } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';
import { useToast } from '../../components/Toast';
import { childCode, downloadCSV, errMsg, fmtDate, fmtMonth, vaxState } from '../../utils';

export default function Reports() {
  const { t } = useI18n();
  const toast = useToast();
  const [d, setD] = useState(null);

  useEffect(() => { api.get('/dashboard').then((r) => setD(r.data)).catch((e) => toast(errMsg(e, t('err.generic')), 'error')); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!d) return <p className="text-slate-500">{t('common.loading')}</p>;

  const n = d.nutrition;
  const bars = d.monthly.map((m) => ({ name: fmtMonth(m.month - 1), completed: m.completed, missed: m.missed }));

  async function exportMaster() {
    try {
      const { data } = await api.get('/children');
      downloadCSV('bulilit-care-masterlist.csv', [
        [t('child.id'), t('child.firstName'), t('child.lastName'), t('child.birthDate'), t('child.sex'), t('child.parentName'), t('parents.phone'), t('child.zone'), t('child.lastWeight'), t('child.vaccines'), t('child.vaxStatus'), t('growth.status')],
        ...data.children.map((c) => [childCode(c), c.first_name, c.last_name, c.birth_date, t(`sex.${c.sex}`), c.parent_name, c.parent_phone || '', c.address || '', c.latest_weight ?? '', `${c.given}/${c.total}`, t(`vax.${vaxState(c)}`), t(`nutri.${c.nutrition}`)])
      ]);
    } catch (e) { toast(errMsg(e, t('err.generic')), 'error'); }
  }
  async function exportDue() {
    try {
      const { data } = await api.get('/due');
      downloadCSV('bulilit-care-due-overdue.csv', [
        [t('due.child'), t('due.parent'), t('due.vaccine'), t('due.target'), t('due.contact'), t('vt.status')],
        ...data.items.map((i) => [i.child_name, i.parent_name, i.vaccine_name, i.due_date, i.parent_phone || '', t(`status.${i.status}`)])
      ]);
    } catch (e) { toast(errMsg(e, t('err.generic')), 'error'); }
  }

  const card = (label, value, cls = '') => (
    <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs font-semibold uppercase text-slate-400">{label}</p><p className={`text-2xl font-bold ${cls}`}>{value}</p></div>
  );

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-2xl font-bold">{t('reports.title')}</h2><p className="text-sm text-slate-500">{t('reports.subtitle')}</p></div>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportMaster} className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"><Download size={15} /> {t('reports.exportMaster')}</button>
          <button onClick={exportDue} className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"><Download size={15} /> {t('reports.exportDue')}</button>
          <button onClick={() => window.print()} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"><Printer size={15} /> {t('common.print')}</button>
        </div>
      </div>

      <div id="print-area" className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div><h3 className="text-xl font-bold">{t('reports.heading', { year: d.year })}</h3><p className="text-xs text-slate-400">{t('reports.generated', { date: fmtDate(new Date().toISOString()) })}</p></div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {card(t('dash.totalChildren'), d.total_children)}
          {card(t('dash.complete'), `${d.up_to_date} (${d.complete_pct}%)`, d.complete_pct >= d.coverage_target ? 'text-pink-600' : 'text-amber-600')}
          {card(t('dash.dueOverdue'), d.due_children, 'text-red-600')}
          {card(t('dash.underStunted'), d.needs_visit, 'text-amber-600')}
        </div>

        <div>
          <h4 className="mb-2 font-bold">{t('dash.monthlyTitle')}</h4>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={bars} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip /><Legend />
              <Bar dataKey="completed" name={t('dash.completed')} fill="#22c55e" isAnimationActive={false} /><Bar dataKey="missed" name={t('dash.missed')} fill="#f43f5e" isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div>
          <h4 className="mb-2 font-bold">{t('dash.nutritionTitle')}</h4>
          <table className="w-full max-w-lg text-left text-sm">
            <thead><tr className="border-b text-xs uppercase text-slate-400"><th className="py-2">{t('growth.status')}</th><th>{t('reports.children')}</th><th>%</th></tr></thead>
            <tbody>
              {['normal', 'underweight', 'stunted'].map((k) => <tr key={k} className="border-b border-slate-100"><td className="py-2">{t(`nutri.${k}`)}</td><td>{n[k]}</td><td>{n[`${k}_pct`]}%</td></tr>)}
              <tr><td className="py-2 text-slate-400">{t('nutri.no_data')}</td><td className="text-slate-400">{n.no_data}</td><td /></tr>
            </tbody>
          </table>
        </div>

        <div>
          <h4 className="mb-2 font-bold">{t('reports.perVaccine')}</h4>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead><tr className="border-b text-xs uppercase text-slate-400"><th className="py-2">{t('vt.vaccine')}</th><th>{t('vt.targetAge')}</th><th>{t('reports.eligible')}</th><th>{t('reports.given')}</th><th>{t('status.overdue')}</th><th className="w-40">{t('reports.coverage')}</th></tr></thead>
              <tbody>
                {d.vaccines.map((v) => (
                  <tr key={v.id} className="border-b border-slate-100">
                    <td className="py-2 font-medium">{v.name}</td><td>{v.age_label}</td><td>{v.eligible}</td><td>{v.given}</td><td className={v.overdue ? 'font-semibold text-red-600' : ''}>{v.overdue}</td>
                    <td><div className="flex items-center gap-2"><div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><div className={`h-full ${v.pct >= d.coverage_target ? 'bg-pink-500' : 'bg-amber-500'}`} style={{ width: `${v.pct}%` }} /></div><span className="w-12 text-right text-xs">{v.pct}%</span></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
