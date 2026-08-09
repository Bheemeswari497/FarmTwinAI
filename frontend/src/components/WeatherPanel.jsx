import { useEffect, useState } from 'react';
import { LuCloudSun, LuWind, LuDroplets, LuTriangleAlert, LuRefreshCw } from 'react-icons/lu';
import GlassCard from './GlassCard';
import { getFarmWeather } from '../api/weatherService';

export default function WeatherPanel({ farmId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    setError('');
    getFarmWeather(farmId)
      .then(setData)
      .catch((err) => setError(err.response?.data?.detail || 'Could not load weather for this farm.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [farmId]);

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <LuCloudSun className="text-sensor-500" size={18} />
          <p className="section-title">Weather</p>
        </div>
        <button onClick={load} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5" aria-label="Refresh weather">
          <LuRefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {loading && <div className="h-24 animate-pulse bg-black/5 dark:bg-white/5 rounded-xl" />}

      {!loading && error && (
        <p className="text-xs text-clay-500 bg-clay-500/10 rounded-xl px-3 py-2.5">{error}</p>
      )}

      {!loading && !error && data && (
        <div>
          <div className="flex items-center gap-4 mb-4">
            <p className="stat-value">{Math.round(data.current.temperature_c)}°C</p>
            <div className="text-xs text-loam-700/60 dark:text-parchment-200/50 flex items-center gap-1">
              <LuWind size={13} /> {data.current.wind_speed_kmh} km/h wind
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {data.forecast_7day.map((day) => (
              <div key={day.date} className="shrink-0 w-16 text-center rounded-xl bg-black/5 dark:bg-white/5 px-2 py-2">
                <p className="text-[10px] text-loam-700/50 dark:text-parchment-200/40">
                  {new Date(day.date).toLocaleDateString(undefined, { weekday: 'short' })}
                </p>
                <p className="text-xs font-mono mt-1">{Math.round(day.temp_max)}°</p>
                <p className="text-[10px] text-loam-700/40 dark:text-parchment-200/30">{Math.round(day.temp_min)}°</p>
                <p className="text-[10px] text-sensor-500 flex items-center justify-center gap-0.5 mt-1">
                  <LuDroplets size={9} /> {day.precipitation_mm ?? 0}mm
                </p>
              </div>
            ))}
          </div>
          {data.alerts.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {data.alerts.map((a, i) => (
                <div key={i} className="text-xs text-clay-500 bg-clay-500/10 rounded-lg px-2.5 py-2 flex items-start gap-1.5">
                  <LuTriangleAlert size={13} className="mt-0.5 shrink-0" /> {a}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </GlassCard>
  );
}
