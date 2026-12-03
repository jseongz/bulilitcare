import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Baby, LayoutDashboard, Users, AlertTriangle, TrendingUp, BarChart3, Printer, UserCog, Settings, Search,
  UserPlus, MessageSquare, LogOut, HeartHandshake, ScrollText, HelpCircle, CalendarCheck, Megaphone, Package, MapPin, KeyRound, CalendarDays, PhoneCall, HeartPulse
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useI18n } from '../i18n/I18nContext';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { settings, isOpenNow } = useSettings();
  const { t } = useI18n();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [q, setQ] = useState('');
  const [dueCount, setDueCount] = useState(0);

  const refreshDue = useCallback(() => {
    api.get('/due').then((r) => setDueCount(new Set(r.data.items.map((i) => i.child_id)).size)).catch(() => {});
  }, []);
  useEffect(() => { refreshDue(); }, [pathname, refreshDue]);

  const main = [
    ['/', 'nav.dashboard', LayoutDashboard],
    ['/children', 'nav.children', Baby],
    ['/parents', 'nav.parents', HeartHandshake],
    ['/due', 'nav.due', AlertTriangle, dueCount],
    ['/growth', 'nav.growth', TrendingUp],
    ['/reports', 'nav.reports', BarChart3],
    ['/cards', 'nav.cards', Printer],
    ['/purok', 'x.purok', MapPin],
    ['/appointments', 'x.appts', CalendarCheck],
    ['/announcements', 'x.ann', Megaphone],
    ['/slots', 's.manage', CalendarDays],
    ['/followups', 'f.nav', PhoneCall],
    ['/symptoms', 'se.logs', HeartPulse],
    ['/stock', 'x.stock', Package]
  ];
  const system = [
    ...(['superadmin', 'admin'].includes(user.role) ? [['/staff', 'nav.staff', UserCog]] : []),
    ...(user.role === 'superadmin' ? [['/logs', 'x.logs', ScrollText]] : []),
    ['/faqs', 'x.faqs', HelpCircle],
    ['/account', 'x.account', KeyRound],
    ['/settings', 'nav.settings', Settings]
  ];
  const all = [...main, ...system];

  const current = all.find(([to]) => (to === '/' ? pathname === '/' : pathname.startsWith(to)));
  const pageKey = pathname.startsWith('/children/') ? 'nav.childDetail' : current ? current[1] : 'nav.dashboard';
  const isHome = pathname === '/';

  const link = ([to, key, Icon, badge]) => (
    <NavLink key={to} to={to} end={to === '/'}
      className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-pink-600 text-white' : 'text-slate-600 hover:bg-pink-50'}`}>
      <Icon size={17} /> <span className="flex-1">{t(key)}</span>
      {badge > 0 && <span className="rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">{badge}</span>}
    </NavLink>
  );

  return (
    <div className="flex min-h-screen bg-pink-50/50">
      <aside className="no-print hidden w-64 shrink-0 flex-col bg-white p-4 text-slate-700 border-r border-pink-100 lg:flex">
        <div className="mb-5 flex items-center gap-3">
          <img src="/logo.png" alt="Bulilit Care" className="h-12 w-12 object-contain" />
          <div>
            <p className="font-bold leading-tight">Bulilit Care</p>
            <p className="rounded bg-pink-50 px-1.5 text-[10px] font-semibold tracking-wide text-pink-600">{t('layout.portal')}</p>
          </div>
        </div>
        <div className="mb-5 rounded-xl border border-pink-100 bg-pink-50/60 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{t('layout.station')}</p>
          <div className="mt-1 flex items-start justify-between gap-2">
            <div><p className="text-sm font-bold">{settings.center_name}</p><p className="text-xs text-slate-400">{settings.zone}</p></div>
            <span title={isOpenNow() ? t('layout.open') : t('layout.closed')} className={`mt-1 h-2 w-2 rounded-full ${isOpenNow() ? 'bg-pink-400' : 'bg-slate-500'}`} />
          </div>
        </div>
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-wide text-slate-500">{t('layout.mainConsole')}</p>
        <nav className="mb-5 space-y-1">{main.map(link)}</nav>
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-wide text-slate-500">{t('layout.systemStaff')}</p>
        <nav className="space-y-1">{system.map(link)}</nav>
        <div className="mt-auto flex items-center gap-3 border-t border-pink-100 pt-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-500 text-sm font-bold">{user.name.replace(/^Nurse /, '').charAt(0)}</div>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{user.name}</p><p className="text-xs text-slate-400">{t(`role.${user.role}`)}</p></div>
          <button onClick={logout} aria-label={t('common.logout')} title={t('common.logout')} className="text-slate-400 hover:text-red-500"><LogOut size={18} /></button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3">
          <div>
            <p className="text-xs text-slate-400">{t('layout.console')} / <span className="font-medium text-slate-600">{t(isHome ? 'layout.crumbHome' : pageKey)}</span></p>
            <h1 className="text-xl font-bold">{t(isHome ? 'layout.systemOverview' : pageKey)}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <form onSubmit={(e) => { e.preventDefault(); nav(`/children?q=${encodeURIComponent(q)}`); }}
              className="flex items-center gap-2 rounded-lg bg-slate-100 px-3">
              <Search size={15} className="text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('layout.search')} aria-label={t('layout.search')}
                className="w-52 bg-transparent py-2 text-sm outline-none" />
            </form>
            <button onClick={() => nav('/children?add=1')}
              className="flex items-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-700">
              <UserPlus size={16} /> {t('layout.newRecord')}
            </button>
            <button onClick={() => nav('/due?tab=log')} title={t('due.smsLog')} aria-label={t('due.smsLog')}
              className="rounded-lg bg-sky-50 p-2.5 text-sky-600 hover:bg-sky-100"><MessageSquare size={16} /></button>
          </div>
        </header>

        <nav className="no-print flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2 lg:hidden">
          {all.map(([to, key]) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) => `whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${isActive ? 'bg-pink-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
              {t(key)}
            </NavLink>
          ))}
          <button onClick={logout} className="whitespace-nowrap rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">{t('common.logout')}</button>
        </nav>

        <main className="mx-auto max-w-7xl p-5 md:p-8"><Outlet context={{ refreshDue }} /></main>
      </div>
    </div>
  );
}