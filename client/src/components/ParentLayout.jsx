import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Home, Syringe, TrendingUp, CalendarCheck, Bell, Menu as MenuIcon, ChevronDown, Search, LogOut, User, QrCode, HeartPulse, Hospital, HelpCircle, KeyRound, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useParent } from '../context/ParentContext';
import { useI18n } from '../i18n/I18nContext';

const MAIN = [['/', 'x.home', Home], ['/vaccines', 'pnav.vaccines', Syringe], ['/growth', 'pnav.growth', TrendingUp], ['/appointments', 'x.appts', CalendarCheck]];
const MENU = [
  ['/profile', 'n.profile', 'n.profileD', User], ['/print', 'n.print', 'n.printD', QrCode], ['/side-effects', 'n.side', 'n.sideD', HeartPulse], ['/reminders', 'n.remind', 'n.remindD', Bell],
  ['/health-center', 'n.center', 'n.centerD', Hospital], ['/faqs', 'n.faq', 'n.faqD', HelpCircle], ['/account', 'n.pw', 'n.pwD', KeyRound], ['/settings', 'n.set', 'n.setD', Settings]
];

function MenuItem({ to, title, desc, Icon, onClick }) {
  return (
    <NavLink to={to} onClick={onClick} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-pink-50">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-pink-100 text-pink-600"><Icon size={17} /></span>
      <span className="min-w-0"><b className="block text-sm text-slate-800">{title}</b><span className="block truncate text-[11px] text-slate-400">{desc}</span></span>
    </NavLink>
  );
}

// Shopee-style shell: pink top bar + search, short main nav + Menu dropdown, bottom tab bar on phones
export default function ParentLayout() {
  const { logout, user } = useAuth();
  const { child, unread, loading, error } = useParent();
  const { t, lang, setLang } = useI18n();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const { pathname } = useLocation();
  const inMenu = MENU.some(([to]) => pathname.startsWith(to)) || pathname === '/menu';
  const pill = (active) => `flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap ${active ? 'bg-white/25 text-white' : 'text-pink-50 hover:bg-white/10'}`;

  return (
    <div className="min-h-screen bg-pink-50/60 pb-20 md:pb-8">
      <header className="no-print sticky top-0 z-30 bg-gradient-to-r from-pink-400 via-pink-400 to-fuchsia-400 text-white shadow">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
          <button onClick={() => nav('/')} className="flex shrink-0 items-center gap-2"><img src="/logo.png" alt="Bulilit Care" className="h-10 w-10 rounded-full bg-white object-contain p-0.5" /><span className="hidden font-bold sm:block">Bulilit Care</span></button>
          <form onSubmit={(e) => { e.preventDefault(); nav(`/vaccines?q=${encodeURIComponent(q)}`); }} className="flex flex-1 items-center rounded-full bg-white px-3 text-slate-700">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('x.search')} aria-label={t('x.search')} className="w-full bg-transparent py-2 text-sm outline-none" />
            <Search size={16} className="text-pink-500" />
          </form>
          <button onClick={() => nav('/reminders')} aria-label={t('pnav.reminders')} className="relative p-1"><Bell size={22} />{unread > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-white px-1.5 text-[10px] font-bold text-pink-600">{unread}</span>}</button>
          <div className="flex gap-1 text-xs font-bold">{['en', 'tl'].map((l) => <button key={l} onClick={() => setLang(l)} className={`rounded-full px-2.5 py-1 ${lang === l ? 'bg-white text-pink-600' : 'bg-white/20'}`}>{l.toUpperCase()}</button>)}</div>
        </div>

        <nav className="hidden border-t border-white/15 md:block">
          <div className="mx-auto flex max-w-5xl items-center gap-1 px-4 py-1.5">
            {MAIN.map(([to, key, Icon]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => pill(isActive)}><Icon size={15} />{t(key)}</NavLink>)}
            <div className="relative ml-auto">
              <button onClick={() => setOpen(!open)} aria-expanded={open} className={pill(inMenu || open)}><MenuIcon size={15} />{t('n.menu')}<ChevronDown size={14} className={open ? 'rotate-180' : ''} /></button>
              {open && <>
                <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
                <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-2xl bg-white p-2 text-slate-700 shadow-2xl">
                  {MENU.slice(1, 6).map(([to, k, d, Icon]) => <MenuItem key={to} to={to} title={t(k)} desc={t(d)} Icon={Icon} onClick={() => setOpen(false)} />)}
                  <div className="my-1 border-t border-pink-100" />
                  {MENU.slice(6).map(([to, k, d, Icon]) => <MenuItem key={to} to={to} title={t(k)} desc={t(d)} Icon={Icon} onClick={() => setOpen(false)} />)}
                  <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-red-50">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 text-red-500"><LogOut size={17} /></span>
                    <span><b className="block text-sm text-red-500">{t('n.out')}</b><span className="block text-[11px] text-slate-400">{t('n.outD')}</span></span>
                  </button>
                </div>
              </>}
            </div>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl p-4">
        {loading ? <p className="text-slate-500">{t('common.loading')}</p>
          : error ? <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-600">{error}</p>
          : pathname === '/menu' ? (
            <div className="space-y-2 rounded-2xl bg-white p-2 shadow-sm">
              <div className="p-3"><p className="font-bold">{user.name}</p><p className="text-xs text-slate-400">{t('role.parent')}</p></div>
              {MENU.map(([to, k, d, Icon]) => <MenuItem key={to} to={to} title={t(k)} desc={t(d)} Icon={Icon} />)}
              <button onClick={() => setLang(lang === 'en' ? 'tl' : 'en')} className="w-full rounded-xl px-3 py-3 text-left text-sm font-semibold hover:bg-pink-50">🌐 {lang === 'en' ? 'Tagalog' : 'English'}</button>
              <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-500 hover:bg-red-50"><LogOut size={18} />{t('n.out')}</button>
            </div>
          ) : !child && !['/settings', '/faqs', '/account'].includes(pathname) ? (
            <div className="rounded-2xl bg-white p-10 text-center shadow-sm"><p className="text-lg font-semibold">{t('pnav.noChild')}</p><p className="mt-1 text-slate-500">{t('pnav.noChildHint')}</p></div>
          ) : <Outlet />}
      </main>

      <nav className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-pink-100 bg-white md:hidden">
        {[...MAIN, ['/menu', 'n.menu', MenuIcon]].map(([to, key, Icon]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${isActive ? 'text-pink-600' : 'text-slate-400'}`}><Icon size={20} />{t(key)}</NavLink>
        ))}
      </nav>
    </div>
  );
}