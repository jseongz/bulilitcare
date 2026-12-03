import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export default function Terms() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-2xl p-4 md:p-8">
      <div className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
        <ShieldCheck className="mb-2 text-pink-500" />
        <h1 className="mb-4 text-2xl font-bold">{t('x.termsTitle')}</h1>
        <ol className="list-decimal space-y-3 pl-5 text-sm text-slate-600">
          {[1, 2, 3, 4, 5].map((n) => <li key={n}>{t(`x.t${n}`)}</li>)}
        </ol>
      </div>
      <Link to="/" className="mt-6 inline-block text-sm font-semibold text-pink-600">← {t('x.back')}</Link>
    </div>
  );
}
