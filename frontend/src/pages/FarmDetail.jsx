import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  LuArrowLeft, LuMapPin, LuSprout, LuBug, LuSparkles, LuCalendar, LuDroplets,
} from 'react-icons/lu';
import AppLayout from '../components/AppLayout';
import GlassCard from '../components/GlassCard';
import WeatherPanel from '../components/WeatherPanel';
import SoilHealthPanel from '../components/SoilHealthPanel';
import { getFarm } from '../api/farmService';

function ComingSoon({ icon: Icon, title, note }) {
  return (
    <GlassCard className="h-full">
      <div className="flex items-center gap-2 mb-2 text-loam-700/50 dark:text-parchment-200/40">
        <Icon size={16} />
        <p className="section-title text-sm">{title}</p>
      </div>
      <p className="text-xs text-loam-700/50 dark:text-parchment-200/40">{note}</p>
    </GlassCard>
  );
}

export default function FarmDetail() {
  const { id } = useParams();
  const [farm, setFarm] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getFarm(id).then(setFarm).catch(() => setError('Could not load this farm.'));
  }, [id]);

  if (error) return <AppLayout title="Digital Twin"><div className="text-sm text-alert-500 bg-alert-500/10 rounded-xl px-4 py-3">{error}</div></AppLayout>;
  if (!farm) return <AppLayout title="Digital Twin"><div className="glass-card h-40 animate-pulse" /></AppLayout>;

  return (
    <AppLayout title={farm.name} subtitle="Digital Twin">
      <Link to="/farms" className="inline-flex items-center gap-1 text-sm text-loam-700/60 dark:text-parchment-200/50 hover:text-chloro-500 mb-5">
        <LuArrowLeft size={16} /> Back to farms
      </Link>

      <GlassCard className="mb-6 twin-scan-surface">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-display text-xl font-semibold">{farm.name}</p>
            <p className="text-sm text-loam-700/60 dark:text-parchment-200/50 flex items-center gap-1 mt-1">
              <LuMapPin size={14} /> {farm.location}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-loam-700/50 dark:text-parchment-200/40">Crop health</p>
            <p className={`stat-value ${farm.crop_health_score >= 70 ? 'text-chloro-500' : 'text-clay-500'}`}>{farm.crop_health_score}%</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5 pt-5 border-t border-black/5 dark:border-white/10 text-sm">
          <div><p className="text-xs text-loam-700/40 dark:text-parchment-200/30 mb-0.5">Area</p>{farm.area_acres} acres</div>
          <div><p className="text-xs text-loam-700/40 dark:text-parchment-200/30 mb-0.5">Crop</p>{farm.crop}</div>
          <div><p className="text-xs text-loam-700/40 dark:text-parchment-200/30 mb-0.5">Soil type</p>{farm.soil_type}</div>
          <div><p className="text-xs text-loam-700/40 dark:text-parchment-200/30 mb-0.5">Irrigation</p>{farm.irrigation_method}</div>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <WeatherPanel farmId={farm.id} />
        <SoilHealthPanel farmId={farm.id} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <GlassCard>
          <div className="flex items-center gap-2 mb-3">
            <LuSprout className="text-chloro-500" size={18} />
            <p className="section-title">Crop information</p>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-loam-700/60 dark:text-parchment-200/50">Crop</span><span>{farm.crop}</span></div>
            <div className="flex justify-between items-center">
              <span className="text-loam-700/60 dark:text-parchment-200/50 flex items-center gap-1"><LuCalendar size={13} /> Sowing date</span>
              <span>{farm.sowing_date ? new Date(farm.sowing_date).toLocaleDateString() : '—'}</span>
            </div>
          </div>
        </GlassCard>

        <ComingSoon icon={LuDroplets} title="Irrigation status" note="Next irrigation date and water requirement, coming with the Smart Irrigation module." />
      </div>

      <p className="text-xs uppercase tracking-wide text-loam-700/40 dark:text-parchment-200/30 mb-2 mt-6">Upcoming in future modules</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ComingSoon icon={LuBug} title="Disease history" note="Past detections and treatments, from the AI Disease Detection module." />
        <ComingSoon icon={LuSparkles} title="AI insights" note="Personalized recommendations combining soil, weather, and crop signals for this farm." />
      </div>
    </AppLayout>
  );
}
