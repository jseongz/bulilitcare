import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import StockCard from '../../components/StockCard';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import { Baby, ShieldCheck, AlertTriangle, Scale, Send, Printer, Plus, Pencil, TrendingUp, Bell } from 'lucide-react';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';
import { useToast } from '../../components/Toast';
import DueTable from '../../components/DueTable';
import StatusBadge from '../../components/StatusBadge';
import ChildFormModal from '../../components/ChildFormModal';
import useDueActions from '../../hooks/useDueActions';
import { ageText, childCode, errMsg, fmtMonth, vaxState } from '../../utils';

function Stat({ icon: Icon, tile, label, value, sub, foot, footRight }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div className={`rounded-xl p-3 text-white ${tile}`}><Icon size={22} /></div>
        <div className="text-right">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
          <p className="text-3xl font-bold">{value} {sub && <span className="text-sm font-normal text-slate-400">{sub}</span>}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">{foot}{footRight}</div>
    </div>
  );
}

export default function StaffDashboard() {
  const { t } = useI18n();
  const toast = useToast();
  const { refreshDue } = useOutletContext();
  const [data, setData] = useState(null);
  const [children, setChildren] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | {child|null}

  const load = useCallback(async () => {
    try {
      const [d, c] = await Promise.all([api.get('/dashboard'), api.get('/children')]);
      setData(d.data);
      setChildren(c.data.children);
      refreshDue?.();
    } catch (e) {
      toast(errMsg(e, t('err.generic')), 'error');
    }
  }, [refreshDue]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);

  const actions = useDueActions(load);

  if (!data) return <p className="text-slate-500">{t('common.loading')}</p>;

  const n = data.nutrition;
  const bars = data.monthly.map((m) => ({ name: fmtMonth(m.month - 1), completed: m.completed, missed: m.missed }));
  const pie = [
    { key: 'normal', value: n.normal, color: '#22c55e' },
    { key: 'underweight', value: n.underweight, color: '#f59e0b' },
    { key: 'stunted', value: n.stunted, color: '#f43f5e' }
  ];
  const term = search.toLowerCase();
  const list = children
    .filter((c) => `${c.first_name} ${c.last_name} ${c.address || ''} ${childCode(c)}`.toLowerCase().includes(term))
    .slice(0, 8);

  return (
    <div className="space-y-6">
      {/* STAT CARDS */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Baby} tile="bg-slate-800" label={t('dash.totalChildren')} value={data.total_children}
          foot={<span className="flex items-center gap-1 font-semibold text-pink-600"><TrendingUp size={12} /> {t('dash.thisMonth', { n: data.new_this_month })}</span>}
          footRight={<span className="text-slate-400">{t('dash.registered')}</span>} />
        <Stat icon={ShieldCheck} tile="bg-pink-500" label={t('dash.complete')} value={data.up_to_date} sub={`(${data.complete_pct}%)`}
          foot={<span className="font-semibold text-pink-700">{t('dash.target', { n: data.coverage_target })}</span>}
          footRight={<span className="text-slate-400">{t('dash.remaining', { n: data.remaining })}</span>} />
        <Stat icon={AlertTriangle} tile="bg-red-500" label={t('dash.dueOverdue')} value={data.due_children} sub={t('dash.children')}
          foot={<span className="flex items-center gap-1 font-semibold text-red-600"><Bell size={12} /> {t('dash.overdueCount', { n: data.overdue_children })}</span>}
          footRight={<Link to="/due" className="font-semibold text-pink-700 hover:underline">{t('dash.viewAll')} →</Link>} />
        <Stat icon={Scale} tile="bg-amber-500" label={t('dash.underStunted')} value={data.needs_visit} sub={t('dash.children')}
          foot={<span className="font-semibold text-amber-700">{t('dash.needsVisit')}</span>}
          footRight={<span className="text-slate-400">{t('dash.ofBarangay', { n: data.needs_visit_pct })}</span>} />
      </section>

      {/* CHARTS */}
      <StockCard />

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div><h2 className="text-lg font-bold">{t('dash.monthlyTitle')}</h2><p className="text-xs text-slate-400">{t('dash.monthlySub')}</p></div>
            <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">{t('dash.monthlyData', { year: data.year })}</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={bars} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="completed" name={t('dash.completed')} fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="missed" name={t('dash.missed')} fill="#f43f5e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <p className="mt-2 text-[11px] text-slate-400">{t('dash.monthlyNote')}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div><h2 className="text-lg font-bold">{t('dash.nutritionTitle')}</h2><p className="text-xs text-slate-400">{t('dash.nutritionSub')}</p></div>
            <span className="rounded-md bg-pink-50 px-2 py-1 text-[11px] font-semibold text-pink-700">{t('dash.who')}</span>
          </div>
          {n.tracked === 0 ? (
            <p className="py-20 text-center text-sm text-slate-400">{t('dash.noGrowth')}</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={pie} dataKey="value" innerRadius={70} outerRadius={100} paddingAngle={1} stroke="none">
                  {pie.map((p) => <Cell key={p.key} fill={p.color} />)}
                </Pie>
                <Tooltip formatter={(v, _n, p) => [v, t(`nutri.${p.payload.key}`)]} />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="grid grid-cols-3 border-t border-slate-100 pt-3 text-center text-xs">
            <div><p className="text-lg font-bold text-pink-600">{n.normal_pct}%</p><p className="font-semibold uppercase text-slate-400">{t('nutri.normal')}</p></div>
            <div><p className="text-lg font-bold text-amber-500">{n.underweight_pct}%</p><p className="font-semibold uppercase text-slate-400">{t('nutri.underweight')}</p></div>
            <div><p className="text-lg font-bold text-red-500">{n.stunted_pct}%</p><p className="font-semibold uppercase text-slate-400">{t('nutri.stunted')}</p></div>
          </div>
        </div>
      </section>

      {/* DUE & OVERDUE */}
      <section id="print-area" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 p-6 pb-3">
          <div>
            <h2 className="text-lg font-bold">{t('dash.dueTitle')} <span className="ml-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600">{t('dash.actionNeeded')}</span></h2>
            <p className="text-xs text-slate-400">{t('dash.dueSub')}</p>
          </div>
          <div className="no-print flex gap-2">
            <button onClick={() => actions.batch(data.due_total)} disabled={actions.busy === 'batch'}
              className="flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-60"><Send size={14} /> {t('due.batch')}</button>
            <button onClick={() => window.print()} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"><Printer size={14} /> {t('due.printList')}</button>
          </div>
        </div>
        <DueTable items={data.due_items} actions={actions} />
        {data.due_total > data.due_items.length && (
          <p className="no-print border-t border-slate-100 p-3 text-center text-sm"><Link to="/due" className="font-semibold text-pink-700 hover:underline">{t('dash.viewAllDue', { n: data.due_total })} →</Link></p>
        )}
      </section>

      {/* MASTERLIST */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 p-6 pb-3">
          <div><h2 className="text-lg font-bold">{t('dash.masterTitle')}</h2><p className="text-xs text-slate-400">{t('dash.masterSub')}</p></div>
          <div className="flex gap-2">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('dash.searchChild')} aria-label={t('dash.searchChild')}
              className="rounded-lg bg-slate-100 px-3 py-2 text-sm outline-none" />
            <button onClick={() => setModal({ child: null })} className="flex items-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-700"><Plus size={15} /> {t('child.add')}</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead><tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <th className="p-4 font-semibold">{t('child.idName')}</th><th className="p-4 font-semibold">{t('child.ageSex')}</th><th className="p-4 font-semibold">{t('child.parentName')}</th>
              <th className="p-4 font-semibold">{t('child.zone')}</th><th className="p-4 font-semibold">{t('child.lastWeight')}</th><th className="p-4 text-center font-semibold">{t('child.vaxStatus')}</th><th className="p-4 text-center font-semibold">{t('common.actions')}</th>
            </tr></thead>
            <tbody>
              {list.length === 0 && <tr><td colSpan="7" className="p-6 text-center text-slate-400">{t('common.noResults')}</td></tr>}
              {list.map((c) => (
                <tr key={c.id} className="border-t border-slate-100">
                  <td className="p-4"><Link to={`/children/${c.id}`} className="font-semibold hover:text-pink-700 hover:underline">{c.first_name} {c.last_name}</Link><p className="font-mono text-[11px] text-slate-400">{childCode(c)}</p></td>
                  <td className="p-4">{ageText(c.birth_date, t)} ({t(`sex.${c.sex}`)})</td>
                  <td className="p-4">{c.parent_name}</td><td className="p-4">{c.address || '—'}</td>
                  <td className="p-4 font-semibold">{c.latest_weight ? `${c.latest_weight} kg` : '—'}</td>
                  <td className="p-4 text-center"><StatusBadge kind="vax" value={vaxState(c)} /></td>
                  <td className="p-4 text-center"><button onClick={() => setModal({ child: c })} className="inline-flex items-center gap-1 text-xs font-semibold text-pink-700 hover:underline"><Pencil size={13} /> {t('common.edit')}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-slate-100 p-3 text-center text-sm"><Link to="/children" className="font-semibold text-pink-700 hover:underline">{t('dash.viewAllChildren', { n: children.length })} →</Link></p>
      </section>

      {modal && <ChildFormModal child={modal.child} onClose={() => setModal(null)} onSaved={load} />}
    </div>
  );
}
