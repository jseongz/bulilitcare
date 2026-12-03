import { ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { useI18n } from '../i18n/I18nContext';

// mode: 'weight' | 'height'  (both show the WHO average and the -2 SD line)
export default function GrowthChart({ records, mode = 'weight', name = '', height = 300 }) {
  const { t } = useI18n();
  const isWeight = mode === 'weight';
  const unit = isWeight ? 'kg' : 'cm';
  const data = records.map((r) => {
    const ref = isWeight ? r.reference : r.height_reference;
    return { age: r.age_months, child: isWeight ? r.weight_kg : r.height_cm, who: ref?.median, low: ref?.sd2neg };
  });

  if (!data.length) return <p className="py-16 text-center text-sm text-slate-400">{t('chart.empty')}</p>;

  const label = (key) => (key === 'child' ? name || t('chart.child') : key === 'who' ? t('chart.who') : t('chart.low'));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="gfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis
          dataKey="age" type="number" domain={[0, 'dataMax']} allowDecimals={false}
          tickFormatter={(v) => t('chart.mos', { n: Math.round(v) })}
          tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
        />
        <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
        <Tooltip formatter={(v, key) => [`${v} ${unit}`, label(key)]} labelFormatter={(v) => t('chart.months', { n: v })} />
        <Line type="monotone" dataKey="low" stroke="#fca5a5" strokeDasharray="4 4" dot={false} strokeWidth={1.5} />
        <Line type="monotone" dataKey="who" stroke="#cbd5e1" strokeDasharray="5 5" dot={{ r: 3, fill: '#cbd5e1' }} strokeWidth={2} />
        <Area type="monotone" dataKey="child" stroke="#10b981" strokeWidth={3} fill="url(#gfill)"
          dot={{ r: 5, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
