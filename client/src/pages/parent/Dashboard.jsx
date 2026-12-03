import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { Syringe, TrendingUp, Printer, Hospital, HelpCircle, Bell, CalendarCheck, Megaphone, MessageCircle, CalendarDays } from 'lucide-react';
import { useParent } from '../../context/ParentContext';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useI18n } from '../../i18n/I18nContext';
import GrowthChart from '../../components/GrowthChart';
import StatusBadge from '../../components/StatusBadge';
import { fmtDate, ageText } from '../../utils';

const QUICK = [['/vaccines', 'pnav.vaccines', Syringe, 'bg-pink-100 text-pink-600'], ['/growth', 'pnav.growth', TrendingUp, 'bg-fuchsia-100 text-fuchsia-600'], ['/appointments', 'x.appts', CalendarCheck, 'bg-teal-100 text-teal-600'], ['/print', 'pnav.print', Printer, 'bg-rose-100 text-rose-600'], ['/reminders', 'pnav.reminders', Bell, 'bg-amber-100 text-amber-600'], ['/health-center', 'pnav.center', Hospital, 'bg-sky-100 text-sky-600'], ['/faqs', 'x.faqs', HelpCircle, 'bg-purple-100 text-purple-600']];

export default function ParentDashboard() {
  const { t } = useI18n();
  const { user } = useAuth();
  const { list, child, setSelectedId, schedule, growth } = useParent();
  const { settings } = useSettings();
  const nav = useNavigate();
  const [anns, setAnns] = useState([]);
  useEffect(() => { api.get('/announcements').then((r) => setAnns(r.data.announcements.slice(0, 3))).catch(() => {}); }, []);
  const given = schedule.filter((s) => s.status === 'given').length;
  const pct = schedule.length ? Math.round((given / schedule.length) * 100) : 0;
  const next = schedule.find((s) => s.status === 'overdue') || schedule.find((s) => s.status === 'due_soon' || s.status === 'upcoming');
  const todo = schedule.filter((s) => s.status !== 'given').slice(0, 8);
  const card = 'rounded-2xl bg-white p-4 shadow-sm';

  return (
    <div className="space-y-4">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pink-300 via-pink-400 to-fuchsia-400 p-5 text-white">
        <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/20" /><div className="absolute -bottom-8 right-10 h-20 w-20 rounded-full bg-white/10" />
        <p className="text-sm text-pink-50">{t('x.hi', { name: user.name.split(' ')[0] })}</p>
        <h2 className="text-2xl font-extrabold">{t('p.healthStatus', { name: child.first_name })}</h2>
        <p className="mt-1 max-w-sm text-xs text-pink-50">{t('p.banner')}</p>
        <div className="mt-4 max-w-xs"><div className="mb-1 flex justify-between text-xs font-semibold"><span>{t('x.progress')}</span><span>{given}/{schedule.length}</span></div>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/30"><div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} /></div></div>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-bold">{t('x.myKids')}</h3>
        <div className="flex gap-3 overflow-x-auto pb-1">
          {list.map((c) => (
            <button key={c.id} onClick={() => setSelectedId(c.id)} className={`flex shrink-0 items-center gap-2 rounded-full border-2 bg-white py-1.5 pl-1.5 pr-4 ${c.id === child.id ? 'border-pink-400' : 'border-transparent'}`}>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-pink-100 font-bold text-pink-600">{c.first_name[0]}</span>
              <span className="text-left text-xs"><b className="block text-sm">{c.first_name}</b>{ageText(c.birth_date, t)}</span>
            </button>))}
        </div>
      </section>

      <section className={`${card} grid grid-cols-3 gap-y-4 sm:grid-cols-7`}>
        {QUICK.map(([to, key, Icon, cls]) => (
          <Link key={to} to={to} className="flex flex-col items-center gap-1.5 text-center text-[11px] font-semibold text-slate-600">
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${cls}`}><Icon size={22} /></span>{t(key)}
          </Link>))}
      </section>

      <section className="flex overflow-hidden rounded-2xl bg-white shadow-sm">
        <div className="flex w-24 shrink-0 flex-col items-center justify-center bg-gradient-to-b from-pink-400 to-fuchsia-400 p-2 text-center text-white"><Syringe /><p className="mt-1 text-[10px] font-bold tracking-wide">{t('x.voucher')}</p></div>
        <div className="flex-1 border-l-2 border-dashed border-pink-200 p-4">
          {next ? (<><p className="text-lg font-bold">{next.name}</p>
            <p className="flex items-center gap-1 text-xs text-slate-500"><CalendarDays size={13} /> {fmtDate(next.due_date)} <StatusBadge value={next.status} /></p>
            <p className="mt-2 text-xs font-semibold text-pink-600">{t('x.book', { center: settings.center_name })}</p></>) : <p className="font-bold text-pink-600">{t('x.allDone')}</p>}
        </div>
      </section>

      {todo.length > 0 && <section>
        <div className="mb-2 flex items-center justify-between"><h3 className="text-sm font-bold">{t('x.dueSoon')}</h3><Link to="/vaccines" className="text-xs font-semibold text-pink-600">{t('x.seeAll')} ›</Link></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {todo.map((v) => (
            <div key={v.id || v.name} className="overflow-hidden rounded-2xl bg-white shadow-sm">
              <div className={`flex h-20 items-center justify-center ${v.status === 'overdue' ? 'bg-red-50 text-red-400' : 'bg-pink-50 text-pink-400'}`}><Syringe size={30} /></div>
              <div className="p-3"><p className="truncate text-sm font-bold">{v.name}</p><p className="mb-1 text-[11px] text-slate-400">{fmtDate(v.due_date)}</p><StatusBadge value={v.status} /></div>
            </div>))}
        </div>
      </section>}

      <section className={card}>
        <h3 className="mb-1 text-sm font-bold">{t('p.chartTitle')}</h3>
        <GrowthChart records={growth} mode="weight" name={child.first_name} />
      </section>

      <section className={card}>
        <h3 className="mb-3 text-sm font-bold">{t('x.news')}</h3>
        {[...anns.map((a) => ({ title: a.title, tag: a.tag, text: a.body })), settings.announcement, settings.schedule].filter((a) => a?.title).map((a, i) => (
          <div key={i} className="mb-2 rounded-xl bg-pink-50 p-3"><p className="flex items-center gap-1 text-xs font-bold text-pink-700"><Megaphone size={13} /> {a.title} <span className="ml-auto font-normal">{a.tag}</span></p><p className="text-xs text-slate-600">{a.text}</p></div>))}
        <a href={`sms:${settings.worker.contact.replace(/[^0-9+]/g, '')}`} className="mt-2 flex items-center justify-center gap-2 rounded-full bg-pink-500 py-2.5 text-xs font-semibold text-white"><MessageCircle size={14} /> {t('x.needHelp')}</a>
      </section>
    </div>
  );
}
