import { useState } from 'react';
import { useParent } from '../../context/ParentContext';
import { useI18n } from '../../i18n/I18nContext';
import GrowthChart from '../../components/GrowthChart';
import StatusBadge from '../../components/StatusBadge';
import { fmtDate } from '../../utils';

export default function Growth() {
  const { t } = useI18n();
  const { child, growth } = useParent();
  const [mode, setMode] = useState('weight');
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-bold">{t('p.growthOf', { name: child.first_name })}</h2>
          <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-semibold">
            {['weight', 'height'].map((k) => <button key={k} onClick={() => setMode(k)} className={`rounded-md px-3 py-1.5 ${mode === k ? 'bg-white text-pink-700 shadow' : 'text-slate-500'}`}>{t(`growth.${k}`)}</button>)}
          </div>
        </div>
        <GrowthChart records={growth} mode={mode} name={child.first_name} height={340} />
        <p className="text-xs text-slate-400">{t('growth.legend')}</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-400"><tr>
            <th className="p-4">{t('growth.date')}</th><th className="p-4">{t('growth.ageMonths')}</th><th className="p-4">{t('growth.weight')}</th><th className="p-4">{t('growth.height')}</th><th className="p-4">{t('growth.status')}</th>
          </tr></thead>
          <tbody>
            {[...growth].reverse().map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                <td className="p-4">{fmtDate(r.record_date)}</td><td className="p-4">{r.age_months}</td><td className="p-4">{r.weight_kg} kg</td><td className="p-4">{r.height_cm} cm</td>
                <td className="p-4"><StatusBadge kind="nutri" value={r.status === 'underweight' ? 'underweight' : r.height_status === 'stunted' ? 'stunted' : 'normal'} /></td>
              </tr>
            ))}
            {!growth.length && <tr><td colSpan="5" className="p-6 text-center text-slate-400">{t('chart.empty')}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
