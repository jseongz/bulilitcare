import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, HelpCircle, Search } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export default function Faqs() {
  const { t } = useI18n();
  const [open, setOpen] = useState(1);
  const [q, setQ] = useState('');
  const items = [1, 2, 3, 4, 5, 6, 7].filter((n) => `${t(`x.q${n}`)} ${t(`x.a${n}`)}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="mx-auto max-w-2xl p-4 md:p-8">
      <div className="mb-5 rounded-3xl bg-gradient-to-r from-pink-400 to-fuchsia-400 p-6 text-white">
        <HelpCircle className="mb-2" />
        <h1 className="text-2xl font-bold">{t('x.faqTitle')}</h1>
        <p className="text-sm text-pink-50">{t('x.faqSub')}</p>
      </div>
      <div className="mb-4 flex items-center gap-2 rounded-full border border-pink-200 bg-white px-4">
        <Search size={16} className="text-pink-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('x.search')} className="w-full bg-transparent py-3 text-sm outline-none" />
      </div>
      <div className="space-y-3">
        {items.map((n) => (
          <div key={n} className="rounded-2xl border border-pink-100 bg-white shadow-sm">
            <button onClick={() => setOpen(open === n ? 0 : n)} className="flex w-full items-center justify-between gap-3 p-4 text-left text-sm font-semibold">
              {t(`x.q${n}`)} <ChevronDown size={18} className={`shrink-0 text-pink-500 transition ${open === n ? 'rotate-180' : ''}`} />
            </button>
            {open === n && <p className="px-4 pb-4 text-sm text-slate-600">{t(`x.a${n}`)}</p>}
          </div>
        ))}
        {!items.length && <p className="text-center text-sm text-slate-400">{t('common.noResults')}</p>}
      </div>
      <Link to="/" className="mt-6 inline-block text-sm font-semibold text-pink-600">← {t('x.back')}</Link>
    </div>
  );
}
