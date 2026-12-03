import { Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { useToast } from './Toast';

// English / Tagalog choice (used on both the staff and the parent Settings pages)
export default function LanguagePicker() {
  const { lang, t } = useI18n();
  const { changeLanguage } = useAuth();
  const toast = useToast();
  const options = [['en', 'English', 'Default'], ['tl', 'Tagalog', 'Filipino']];
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={t('settings.language')}>
      {options.map(([k, name, sub]) => (
        <button key={k} type="button" role="radio" aria-checked={lang === k}
          onClick={() => { changeLanguage(k); toast(k === 'tl' ? 'Naka-Tagalog na ang system.' : 'Language changed to English.', 'info'); }}
          className={`flex items-center justify-between rounded-xl border-2 p-4 text-left ${lang === k ? 'border-pink-500 bg-pink-50' : 'border-slate-200 hover:bg-slate-50'}`}>
          <span><span className="block font-semibold">{name}</span><span className="text-xs text-slate-500">{sub}</span></span>
          {lang === k && <Check className="text-pink-600" size={20} />}
        </button>
      ))}
    </div>
  );
}
