import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { LuFlaskConical, LuLoaderCircle, LuPlus } from 'react-icons/lu';
import GlassCard from './GlassCard';
import { analyzeSoil, getLatestSoil } from '../api/soilService';

const LABEL_COLORS = {
  Excellent: 'text-chloro-500 bg-chloro-500/15',
  Good: 'text-sensor-500 bg-sensor-500/15',
  Fair: 'text-clay-500 bg-clay-500/15',
  Poor: 'text-alert-500 bg-alert-500/15',
};

export default function SoilHealthPanel({ farmId }) {
  const [latest, setLatest] = useState(undefined); // undefined = loading, null = none yet
  const [showForm, setShowForm] = useState(false);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { nitrogen: 60, phosphorus: 60, potassium: 60, ph: 6.8, moisture: 50 },
  });

  useEffect(() => {
    getLatestSoil(farmId).then(setLatest).catch(() => setLatest(null));
  }, [farmId]);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const payload = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, parseFloat(v)]));
      const res = await analyzeSoil(farmId, payload);
      setResult(res);
      setLatest(res.reading);
      setShowForm(false);
      reset(payload);
    } finally {
      setSubmitting(false);
    }
  };

  const displayReading = result?.reading || latest;

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <LuFlaskConical className="text-chloro-500" size={18} />
          <p className="section-title">Soil health</p>
        </div>
        <button onClick={() => setShowForm((s) => !s)} className="btn-secondary !py-1.5 !px-3 text-xs">
          <LuPlus size={14} /> New test
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-3 mb-4 bg-black/5 dark:bg-white/5 rounded-xl p-3">
          <div>
            <label className="label-text">Nitrogen (0-100)</label>
            <input type="number" step="0.1" min="0" max="100" className="input-field !py-1.5" {...register('nitrogen', { required: true })} />
          </div>
          <div>
            <label className="label-text">Phosphorus (0-100)</label>
            <input type="number" step="0.1" min="0" max="100" className="input-field !py-1.5" {...register('phosphorus', { required: true })} />
          </div>
          <div>
            <label className="label-text">Potassium (0-100)</label>
            <input type="number" step="0.1" min="0" max="100" className="input-field !py-1.5" {...register('potassium', { required: true })} />
          </div>
          <div>
            <label className="label-text">pH (0-14)</label>
            <input type="number" step="0.1" min="0" max="14" className="input-field !py-1.5" {...register('ph', { required: true })} />
          </div>
          <div className="col-span-2">
            <label className="label-text">Moisture (%)</label>
            <input type="number" step="0.1" min="0" max="100" className="input-field !py-1.5" {...register('moisture', { required: true })} />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary col-span-2 !py-2">
            {submitting && <LuLoaderCircle className="animate-spin" size={14} />} Analyze
          </button>
        </form>
      )}

      {latest === undefined ? (
        <div className="h-16 animate-pulse bg-black/5 dark:bg-white/5 rounded-xl" />
      ) : !displayReading ? (
        <p className="text-xs text-loam-700/50 dark:text-parchment-200/40">
          No soil test yet — run one to get a health score and fertilizer recommendations.
        </p>
      ) : (
        <div>
          <div className="flex items-center gap-3 mb-3">
            <p className="stat-value">{displayReading.health_score}%</p>
            <span className={`text-xs font-medium px-2 py-1 rounded-lg ${LABEL_COLORS[displayReading.quality_label]}`}>
              {displayReading.quality_label}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2 text-center text-[11px] mb-3">
            {[['N', displayReading.nitrogen], ['P', displayReading.phosphorus], ['K', displayReading.potassium], ['pH', displayReading.ph], ['Moist.', displayReading.moisture]].map(([label, val]) => (
              <div key={label} className="bg-black/5 dark:bg-white/5 rounded-lg py-1.5">
                <p className="text-loam-700/50 dark:text-parchment-200/40">{label}</p>
                <p className="font-mono">{val}</p>
              </div>
            ))}
          </div>
          {result && (
            <div className="space-y-1.5">
              {[...result.fertilizer_recommendations, ...result.improvement_suggestions].map((r, i) => (
                <p key={i} className="text-xs text-loam-700/70 dark:text-parchment-200/60 bg-black/5 dark:bg-white/5 rounded-lg px-2.5 py-1.5">{r}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </GlassCard>
  );
}
