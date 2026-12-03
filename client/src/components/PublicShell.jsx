import { Link } from 'react-router-dom';
import { Facebook, Phone, Mail, MapPin, Clock } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export const CONTACT = { phone: '123', email: 'bulilitcare@barangay.gov.ph', place: 'Barangay Health Center, Quezon City', facebook: 'https://facebook.com' };

export function LangToggle({ dark }) {
  const { lang, setLang } = useI18n();
  return (
    <div className={`flex rounded-full p-0.5 text-xs font-bold ${dark ? 'bg-white/20' : 'bg-pink-100'}`}>
      {['en', 'tl'].map((k) => <button key={k} type="button" onClick={() => setLang(k)} className={`rounded-full px-2.5 py-1 ${lang === k ? 'bg-white text-pink-600 shadow' : dark ? 'text-white' : 'text-pink-500'}`}>{k.toUpperCase()}</button>)}
    </div>
  );
}

export function PublicFooter() {
  const { t } = useI18n();
  const h = 'mb-3 text-sm font-extrabold uppercase tracking-wide text-pink-700';
  return (
    <footer className="border-t border-pink-100 bg-pink-50">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col items-center text-center">
          <img src="/logo.png" alt="Bulilit Care" className="h-20 object-contain" />
          <p className="mt-2 text-lg font-extrabold text-pink-800">Bulilit Care</p>
          <p className="text-sm text-pink-500">{t('l.tagline')}</p>
        </div>
        <div className="mt-10 grid gap-8 text-sm text-slate-600 md:grid-cols-3">
          <div><h4 className={h}>{t('l.aboutTitle')}</h4><p>{t('l.aboutText')}</p>
            <a href={CONTACT.facebook} aria-label="Facebook" className="mt-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-pink-500 text-white"><Facebook size={16} /></a></div>
          <div><h4 className={h}>{t('l.quick')}</h4>
            <ul className="space-y-2"><li><Link to="/login" className="hover:text-pink-600">{t('l.login')}</Link></li><li><Link to="/faqs" className="hover:text-pink-600">FAQs</Link></li>
              <li><Link to="/terms" className="hover:text-pink-600">{t('x.terms')}</Link></li><li><Link to="/privacy" className="hover:text-pink-600">{t('l.privTitle')}</Link></li></ul></div>
          <div><h4 className={h}>{t('l.visitUs')}</h4>
            <ul className="space-y-2"><li className="flex gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-pink-500" />{CONTACT.place}</li><li className="flex gap-2"><Clock size={15} className="mt-0.5 shrink-0 text-pink-500" />{t('l.hours')}</li>
              <li className="flex gap-2"><Phone size={15} className="mt-0.5 shrink-0 text-pink-500" />{CONTACT.phone}</li><li className="flex gap-2"><Mail size={15} className="mt-0.5 shrink-0 text-pink-500" />{CONTACT.email}</li></ul></div>
        </div>
      </div>
      <p className="bg-pink-100 py-3 text-center text-xs text-pink-700">© 2026 Bulilit Care. {t('l.rights')}</p>
    </footer>
  );
}