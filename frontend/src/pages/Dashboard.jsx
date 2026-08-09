import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import {
  LuSprout, LuLeaf, LuDroplets, LuTrendingUp, LuTriangleAlert, LuPlus,
  LuCloudSun, LuWind, LuBug, LuArrowRight,
} from 'react-icons/lu';
import AppLayout from '../components/AppLayout';
import GlassCard from '../components/GlassCard';
import { getDashboardSummary } from '../api/dashboardService';
import { resolveImageUrl } from '../api/diseaseService';
import { useAuth } from '../context/AuthContext';

const CHART_COLORS = {
  Healthy: '#5FBF60', Unmonitored: '#324339', Low: '#5FBF60',
  Moderate: '#E8A33D', High: '#E4574A', Critical: '#C23B2F',
};
const FALLBACK_COLORS = ['#5FBF60', '#3FD0C9', '#E8A33D', '#E4574A'];

const NOTIFICATION_STYLE = {
  farm_created: 'bg-sensor-500/10 text-sensor-600 dark:text-sensor-400',
  low_soil_quality: 'bg-clay-500/10 text-clay-500',
  low_crop_health: 'bg-clay-500/10 text-clay-500',
  disease_detected: 'bg-alert-500/10 text-alert-500',
  irrigation_needed: 'bg-sensor-500/10 text-sensor-600 dark:text-sensor-400',
  harvest_time: 'bg-chloro-500/10 text-chloro-500',
  system: 'bg-black/5 dark:bg-white/5 text-loam-700/70 dark:text-parchment-200/60',
};

const SEVERITY_BADGE = {
  Low: 'bg-chloro-500/15 text-chloro-500',
  Moderate: 'bg-clay-500/15 text-clay-500',
  High: 'bg-alert-500/15 text-alert-500',
  Critical: 'bg-alert-500/25 text-alert-500',
};

function StatCard({ icon: Icon, label, value, accent, delay }) {
  return (
    <GlassCard delay={delay} className="flex items-center gap-4 transition-transform hover:-translate-y-0.5 hover:shadow-glow">
      <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${accent}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xs text-loam-700/60 dark:text-parchment-200/50">{label}</p>
        <p className="stat-value">{value}</p>
      </div>
    </GlassCard>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboardSummary().then(setData).catch(() => setError('Could not load dashboard data.'));
  }, []);

  if (error) {
    return (
      <AppLayout title="Dashboard">
        <div className="text-sm text-alert-500 bg-alert-500/10 rounded-xl px-4 py-3">{error}</div>
      </AppLayout>
    );
  }

  if (!data) {
    return (
      <AppLayout title="Dashboard">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card h-24 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="glass-card h-64 animate-pulse lg:col-span-2" />
          <div className="glass-card h-64 animate-pulse" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={`Welcome back, ${data.welcome_name?.split(' ')[0]}`} subtitle="Here's what's happening across your farms today.">
      {data.total_farms === 0 && (
        <GlassCard className="mb-6 flex items-center justify-between twin-scan-surface">
          <div>
            <p className="section-title">Add your first farm</p>
            <p className="text-sm text-loam-700/60 dark:text-parchment-200/50 mt-1">
              Create a farm to start seeing live crop health, yield, and revenue insights here.
            </p>
          </div>
          <Link to="/farms" className="btn-primary shrink-0"><LuPlus size={16} /> Add farm</Link>
        </GlassCard>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={LuSprout} label="Total farms" value={data.total_farms} accent="bg-chloro-500/15 text-chloro-500" delay={0} />
        <StatCard icon={LuLeaf} label="Active crops" value={data.active_crops} accent="bg-sensor-500/15 text-sensor-500" delay={0.05} />
        <StatCard icon={LuTrendingUp} label="Avg crop health" value={`${data.avg_crop_health}%`} accent="bg-clay-500/15 text-clay-500" delay={0.1} />
        <StatCard icon={LuTriangleAlert} label="Disease alerts" value={data.disease_alerts} accent="bg-alert-500/15 text-alert-500" delay={0.15} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <GlassCard className="lg:col-span-2" delay={0.1}>
          <div className="flex items-center justify-between mb-4">
            <p className="section-title">Monthly yield projection</p>
            <span className="text-xs font-mono text-loam-700/50 dark:text-parchment-200/40">tons</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data.charts.monthly_yield}>
              <defs>
                <linearGradient id="yieldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5FBF60" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#5FBF60" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#8884" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 13 }} />
              <Area type="monotone" dataKey="yield" stroke="#5FBF60" strokeWidth={2} fill="url(#yieldGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard delay={0.15}>
          <p className="section-title mb-4">Disease severity distribution</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={data.charts.disease_distribution} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                {data.charts.disease_distribution.map((entry, i) => (
                  <Cell key={entry.name} fill={CHART_COLORS[entry.name] || FALLBACK_COLORS[i % FALLBACK_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 justify-center text-xs mt-1">
            {data.charts.disease_distribution.map((d, i) => (
              <div key={d.name} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ background: CHART_COLORS[d.name] || FALLBACK_COLORS[i % FALLBACK_COLORS.length] }} />
                {d.name}
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <GlassCard className="lg:col-span-2" delay={0.2}>
          <div className="flex items-center justify-between mb-4">
            <p className="section-title">Revenue summary</p>
            <span className="text-xs font-mono text-loam-700/50 dark:text-parchment-200/40">₹ / month</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.charts.revenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#8884" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 13 }} />
              <Bar dataKey="revenue" fill="#3FD0C9" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard delay={0.25}>
          <div className="flex items-center gap-2 mb-4">
            <LuDroplets className="text-sensor-500" />
            <p className="section-title">Water usage (7 days)</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={data.charts.water_usage}>
              <defs>
                <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3FD0C9" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#3FD0C9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 13 }} />
              <Area type="monotone" dataKey="usage" stroke="#3FD0C9" strokeWidth={2} fill="url(#waterGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <GlassCard delay={0.3}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <LuCloudSun className="text-sensor-500" size={18} />
              <p className="section-title">Weather Intelligence</p>
            </div>
            <Link
              to="/weather"
              className="text-xs text-sensor-600 dark:text-sensor-400 hover:underline flex items-center gap-1 font-medium"
            >
              View Weather <LuArrowRight size={12} />
            </Link>
          </div>

          {data.weather ? (
            <div>
              <p className="text-xs font-medium text-loam-700/60 dark:text-parchment-200/50 mb-2 truncate">
                🌱 {data.weather.farm_name}
              </p>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="stat-value">{Math.round(data.weather.current.temperature_c)}°C</p>
                  <p className="text-xs font-medium text-loam-700/70 dark:text-parchment-200/60">
                    {data.weather.current.condition || 'Live Weather'}
                  </p>
                </div>
                <div className="text-right text-xs space-y-1 text-loam-700/70 dark:text-parchment-200/60">
                  <p className="flex items-center justify-end gap-1">
                    <LuWind size={13} className="text-teal-500" /> {data.weather.current.wind_speed_kmh} km/h
                  </p>
                  <p className="flex items-center justify-end gap-1">
                    <LuDroplets size={13} className="text-sky-500" /> {data.weather.current.humidity_pct ?? 65}% humidity
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-2">
              <p className="text-xs text-loam-700/60 dark:text-parchment-200/50 mb-3">
                Live hyper-local weather forecast and agricultural recommendations.
              </p>
              <Link to="/weather" className="btn-secondary !py-1.5 !px-3 text-xs w-full justify-center">
                Explore Weather Intelligence
              </Link>
            </div>
          )}
        </GlassCard>

        <GlassCard className="lg:col-span-2" delay={0.35}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <LuBug className="text-alert-500" />
              <p className="section-title">Recent predictions</p>
            </div>
            <Link to="/disease-detection" className="text-xs text-sensor-600 hover:underline flex items-center gap-1">
              View all <LuArrowRight size={12} />
            </Link>
          </div>
          {data.recent_predictions.length === 0 ? (
            <p className="text-xs text-loam-700/50 dark:text-parchment-200/40">
              No disease predictions yet — try the Disease Detection module.
            </p>
          ) : (
            <div className="space-y-2">
              {data.recent_predictions.map((p) => (
                <div key={p.id} className="flex items-center gap-3 rounded-xl bg-black/5 dark:bg-white/5 px-3 py-2">
                  <img src={resolveImageUrl(p.image_path)} alt={p.disease_name} className="h-9 w-9 rounded-lg object-cover shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm truncate">{p.disease_name}</p>
                    <p className="text-[11px] text-loam-700/50 dark:text-parchment-200/40">{p.confidence}% confidence</p>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-1 rounded-lg shrink-0 ${SEVERITY_BADGE[p.severity] || SEVERITY_BADGE.Moderate}`}>{p.severity}</span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      <GlassCard delay={0.4}>
        <p className="section-title mb-3">Notifications & AI recommendations</p>
        <div className="space-y-2">
          {data.notifications.map((n, i) => (
            <div key={i} className={`text-sm rounded-xl px-3 py-2.5 transition-opacity ${NOTIFICATION_STYLE[n.type] || NOTIFICATION_STYLE.system} ${n.is_read ? 'opacity-60' : ''}`}>
              {n.message}
            </div>
          ))}
        </div>
      </GlassCard>
    </AppLayout>
  );
}
