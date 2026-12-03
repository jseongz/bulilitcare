import { useSearchParams } from 'react-router-dom';
import { useParent } from '../../context/ParentContext';
import { useI18n } from '../../i18n/I18nContext';
import VaccineTable from '../../components/VaccineTable';

export default function Vaccines() {
  const { t } = useI18n();
  const { child, schedule } = useParent();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3 p-6 pb-2">
        <div><h2 className="text-xl font-bold">{t('pnav.vaccines')}</h2><p className="text-xs text-slate-400">{child.first_name} {child.last_name} · {t('p.doh')}</p></div>
        <input value={q} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {})} placeholder={t('pnav.search')} aria-label={t('pnav.search')} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
      </div>
      <VaccineTable schedule={schedule} filter={q} />
    </section>
  );
}
