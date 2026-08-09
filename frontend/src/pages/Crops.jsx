import { useEffect, useState } from 'react';
import { LuSearch, LuThermometer, LuDroplets, LuCalendarClock, LuLayers } from 'react-icons/lu';
import AppLayout from '../components/AppLayout';
import GlassCard from '../components/GlassCard';
import { listCrops } from '../api/cropService';

const CATEGORIES = ['All', 'Cereal', 'Pulse', 'Vegetable', 'Fruit', 'Cash Crop'];

export default function Crops() {
  const [crops, setCrops] = useState(null);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const params = {};
    if (category !== 'All') params.category = category;
    if (search) params.search = search;
    const handle = setTimeout(() => {
      listCrops(params).then(setCrops).catch(() => setCrops([]));
    }, 250);
    return () => clearTimeout(handle);
  }, [category, search]);

  return (
    <AppLayout title="Crop Management" subtitle="Reference catalog of growing conditions and requirements.">
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-loam-700/40 dark:text-parchment-200/30" size={16} />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search crops…" className="input-field pl-9"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {CATEGORIES.map((c) => (
            <button
              key={c} onClick={() => setCategory(c)}
              className={`shrink-0 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${category === c ? 'bg-chloro-500 text-loam-950' : 'bg-black/5 dark:bg-white/5 text-loam-700/70 dark:text-parchment-200/60'}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {!crops ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="glass-card h-40 animate-pulse" />)}
        </div>
      ) : crops.length === 0 ? (
        <GlassCard className="text-center py-12">
          <p className="text-sm text-loam-700/60 dark:text-parchment-200/50">No crops match your search.</p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {crops.map((crop, i) => (
            <GlassCard key={crop.id} delay={i * 0.04}>
              <div className="flex items-start justify-between mb-2">
                <p className="font-display font-semibold">{crop.name}</p>
                <span className="text-[10px] uppercase tracking-wide px-2 py-1 rounded-lg bg-chloro-500/15 text-chloro-500">{crop.category}</span>
              </div>
              <p className="text-xs text-loam-700/60 dark:text-parchment-200/50 mb-3">{crop.description}</p>
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center gap-2 text-loam-700/70 dark:text-parchment-200/60">
                  <LuCalendarClock size={13} className="text-sensor-500 shrink-0" /> {crop.growth_duration_days} day growth cycle
                </div>
                <div className="flex items-center gap-2 text-loam-700/70 dark:text-parchment-200/60">
                  <LuThermometer size={13} className="text-clay-500 shrink-0" /> {crop.ideal_temp_min_c}–{crop.ideal_temp_max_c}°C ideal range
                </div>
                <div className="flex items-center gap-2 text-loam-700/70 dark:text-parchment-200/60">
                  <LuDroplets size={13} className="text-sensor-500 shrink-0" /> {crop.water_requirement_mm}mm water/season
                </div>
                <div className="flex items-center gap-2 text-loam-700/70 dark:text-parchment-200/60">
                  <LuLayers size={13} className="text-chloro-500 shrink-0" /> {crop.ideal_soil_types}
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
