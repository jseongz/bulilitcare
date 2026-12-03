import { Printer } from 'lucide-react';
import { useParent } from '../../context/ParentContext';
import { useI18n } from '../../i18n/I18nContext';
import HealthCard from '../../components/HealthCard';

export default function PrintRecord() {
  const { t } = useI18n();
  const { child, schedule, growth } = useParent();
  return (
    <div>
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">{t('p.printHelp')}</p>
        <button onClick={() => window.print()} className="flex items-center gap-2 rounded-xl bg-pink-600 px-5 py-3 text-sm font-semibold text-white hover:bg-pink-700"><Printer size={16} /> {t('p.printSave')}</button>
      </div>
      <div id="print-area"><HealthCard child={child} schedule={schedule} growth={growth} /></div>
    </div>
  );
}
