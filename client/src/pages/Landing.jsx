import { Link } from 'react-router-dom';
import { Syringe, TrendingUp, CalendarCheck, Bell, Users, Stethoscope, MapPin, Clock, Heart } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { CONTACT, LangToggle, PublicFooter } from '../components/PublicShell';

const SERVICES = [[Syringe, 'l.s1'], [TrendingUp, 'l.s2'], [CalendarCheck, 'l.s3'], [Bell, 'l.s4']];

export default function Landing() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-white text-slate-700">
      <header className="sticky top-0 z-30 border-b border-pink-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
          <a href="#home" className="flex items-center gap-2"><img src="/logo.png" alt="Bulilit Care" className="h-12 w-12 object-contain" /><span className="text-lg font-extrabold text-pink-700">Bulilit Care</span></a>
          <nav className="hidden items-center gap-7 text-sm font-bold text-pink-900 md:flex"><a href="#home">{t('l.home')}</a><a href="#services">{t('l.services')}</a><Link to="/faqs">{t('l.faqs')}</Link><a href="#contact">{t('l.contact')}</a></nav>
          <div className="flex items-center gap-3"><LangToggle /><Link to="/login" className="rounded-full bg-pink-500 px-5 py-2 text-sm font-bold text-white shadow hover:bg-pink-600">{t('l.login')}</Link></div>
        </div>
      </header>

      <section id="home" className="relative overflow-hidden bg-gradient-to-br from-pink-100 via-pink-50 to-white">
        <div className="absolute -left-20 top-10 h-64 w-64 rounded-full bg-pink-200/50" /><div className="absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-fuchsia-200/40" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="rounded-full bg-white px-4 py-1.5 text-xs font-bold text-pink-600 shadow-sm">{t('l.heroTag')}</span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight text-pink-900 md:text-5xl">{t('l.heroTitle')}</h1>
            <p className="mt-4 max-w-md text-slate-600">{t('l.heroSub')}</p>
            <div className="mt-7 flex flex-wrap gap-3"><Link to="/login" className="rounded-full bg-pink-500 px-7 py-3 font-bold text-white shadow-lg hover:bg-pink-600">{t('l.login')}</Link>
              <a href="#services" className="rounded-full border-2 border-pink-300 bg-white px-7 py-3 font-bold text-pink-600">{t('l.seeServices')}</a></div>
          </div>
          <div className="relative mx-auto w-full max-w-sm">
            <div className="rounded-3xl bg-white p-6 shadow-xl">
              <img src="/logo.png" alt="" className="mx-auto h-40 object-contain" />
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-pink-50 p-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500 text-white"><Syringe size={18} /></span>
                <div className="flex-1"><p className="text-xs font-bold text-pink-700">{t('x.voucher')}</p><div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white"><div className="h-full w-2/3 rounded-full bg-pink-500" /></div></div></div>
            </div>
            <span className="absolute -right-3 -top-3 flex h-12 w-12 items-center justify-center rounded-full bg-fuchsia-400 text-white shadow-lg"><Heart size={20} /></span>
          </div>
        </div>
      </section>

      <section id="services" className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-3xl font-extrabold text-pink-900">{t('l.whatWeOffer')}</h2><p className="mt-1 text-slate-500">{t('l.whatSub')}</p>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(([Icon, k]) => (
            <div key={k} className="text-center">
              <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-pink-300 text-pink-500"><Icon size={40} /></span>
              <h3 className="mt-4 font-bold text-pink-800">{t(k)}</h3><p className="mt-1 text-sm text-slate-500">{t(`${k}d`)}</p>
              <Link to="/login" className="mt-2 inline-block text-xs font-bold text-rose-500">{t('l.learn')}</Link>
            </div>))}
        </div>
      </section>

      <section className="bg-pink-50/70 px-5 py-14">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
          {[[Users, 'l.forParents'], [Stethoscope, 'l.forStaff']].map(([Icon, k]) => (
            <div key={k} className="flex gap-4 rounded-3xl bg-white p-6 shadow-sm"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-pink-100 text-pink-600"><Icon /></span>
              <div><h3 className="text-lg font-bold text-pink-800">{t(k)}</h3><p className="mt-1 text-sm text-slate-500">{t(`${k}D`)}</p></div></div>))}
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-3xl font-extrabold text-pink-900">{t('l.visit')}</h2>
        <div className="mt-6 flex flex-wrap gap-6 text-sm"><span className="flex items-center gap-2"><MapPin className="text-pink-500" size={18} /> {CONTACT.place}</span><span className="flex items-center gap-2"><Clock className="text-pink-500" size={18} /> {t('l.hours')}</span></div>
      </section>
      <PublicFooter />
    </div>
  );
}
