import { useEffect, useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import { LuStore, LuFlaskConical, LuSprout } from 'react-icons/lu';
import AppLayout from '../components/AppLayout';
import GlassCard from '../components/GlassCard';
import { getAnalyticsSummary } from '../api/analyticsService';

const CROP_COLORS = ['#5FBF60', '#3FD0C9', '#E8A33D', '#E4574A', '#7ED17E', '#5FE0D8'];
const SOIL_LABEL_COLORS = { Excellent: '#5FBF60', Good: '#3FD0C9', Fair: '#E8A33D', Poor: '#E4574A' };

export default function Analytics() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getAnalyticsSummary().then(setData).catch(() => setError('Could not load analytics.'));
  }, []);

  if (error) return <AppLayout title="Analytics"><div className="text-sm text-alert-500 bg-alert-500/10 rounded-xl px-4 py-3">{error}</div></AppLayout>;
  if (!data) return <AppLayout title="Analytics"><div className="glass-card h-64 animate-pulse" /></AppLayout>;

  return (
    <AppLayout title="Analytics" subtitle="Cross-farm trends across your account.">
      <div className="grid grid-cols-3 gap-4 mb-6">
        <GlassCard className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-chloro-500/15 text-chloro-500 flex items-center justify-center"><LuSprout size={18} /></div>
          <div><p className="text-xs text-loam-700/60 dark:text-parchment-200/50">Farms analyzed</p><p className="stat-value">{data.farms_analyzed}</p></div>
        </GlassCard>
        <GlassCard delay={0.05} className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-sensor-500/15 text-sensor-500 flex items-center justify-center"><LuFlaskConical size={18} /></div>
          <div><p className="text-xs text-loam-700/60 dark:text-parchment-200/50">Soil tests recorded</p><p className="stat-value">{data.soil_tests_recorded}</p></div>
        </GlassCard>
        <GlassCard delay={0.1} className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-clay-500/15 text-clay-500 flex items-center justify-center"><LuStore size={18} /></div>
          <div><p className="text-xs text-loam-700/60 dark:text-parchment-200/50">Marketplace listings</p><p className="stat-value">{data.marketplace.my_listings}<span className="text-sm text-loam-700/40 dark:text-parchment-200/30"> / {data.marketplace.total_listings} total</span></p></div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <GlassCard>
          <p className="section-title mb-4">Crop distribution</p>
          {data.crop_distribution.length === 0 ? (
            <p className="text-xs text-loam-700/50 dark:text-parchment-200/40">Add farms to see this chart.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={data.crop_distribution} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={3}>
                  {data.crop_distribution.map((entry, i) => <Cell key={entry.name} fill={CROP_COLORS[i % CROP_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 13 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </GlassCard>

        <GlassCard delay={0.05}>
          <p className="section-title mb-4">Soil quality distribution</p>
          {data.soil_quality_distribution.length === 0 ? (
            <p className="text-xs text-loam-700/50 dark:text-parchment-200/40">Run soil tests to see this chart.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.soil_quality_distribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#8884" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 13 }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {data.soil_quality_distribution.map((entry) => <Cell key={entry.name} fill={SOIL_LABEL_COLORS[entry.name] || '#5FBF60'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GlassCard>
          <p className="section-title mb-4">Yield trend</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data.yield_trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#8884" vertical={false} />
              <XAxis dataKey="period" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 13 }} />
              <Line type="monotone" dataKey="yield" stroke="#5FBF60" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard delay={0.05}>
          <p className="section-title mb-4">Revenue trend</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data.revenue_trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#8884" vertical={false} />
              <XAxis dataKey="period" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 13 }} />
              <Line type="monotone" dataKey="revenue" stroke="#3FD0C9" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>
      <p className="text-xs text-loam-700/40 dark:text-parchment-200/30 mt-4">
        Yield and revenue trends are projections based on farm area and crop, refined by later AI modules (Yield Prediction, Disease Detection).
      </p>
    </AppLayout>
  );
}
