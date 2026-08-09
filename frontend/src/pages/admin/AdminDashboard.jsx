import { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout';
import { getAdminStats } from '../../api/adminService';
import { LuUsers, LuUserCheck, LuShieldCheck, LuTractor, LuSprout, LuBug, LuShoppingBag, LuLoaderCircle } from 'react-icons/lu';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getAdminStats()
      .then((data) => setStats(data))
      .catch((err) => setError(err.response?.data?.detail || 'Failed to load admin statistics.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout title="Admin Control Center" subtitle="System-wide metrics, user activity, and platform oversight.">
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <LuLoaderCircle className="animate-spin text-sensor-500" size={32} />
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-alert-500/10 text-alert-500 text-sm">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card p-4 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-sensor-500/10 text-sensor-500">
                <LuUsers size={22} />
              </div>
              <div>
                <p className="text-xs text-loam-400">Total Users</p>
                <p className="text-xl font-bold text-parchment-100">{stats?.total_users || 0}</p>
              </div>
            </div>

            <div className="card p-4 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-chloro-500/10 text-chloro-500">
                <LuUserCheck size={22} />
              </div>
              <div>
                <p className="text-xs text-loam-400">Farmers</p>
                <p className="text-xl font-bold text-parchment-100">{stats?.total_farmers || 0}</p>
              </div>
            </div>

            <div className="card p-4 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400">
                <LuShieldCheck size={22} />
              </div>
              <div>
                <p className="text-xs text-loam-400">Admins</p>
                <p className="text-xl font-bold text-parchment-100">{stats?.total_admins || 0}</p>
              </div>
            </div>

            <div className="card p-4 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
                <LuTractor size={22} />
              </div>
              <div>
                <p className="text-xs text-loam-400">Total Farms</p>
                <p className="text-xl font-bold text-parchment-100">{stats?.total_farms || 0}</p>
              </div>
            </div>

            <div className="card p-4 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
                <LuSprout size={22} />
              </div>
              <div>
                <p className="text-xs text-loam-400">Catalog Crops</p>
                <p className="text-xl font-bold text-parchment-100">{stats?.total_crops || 0}</p>
              </div>
            </div>

            <div className="card p-4 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-red-500/10 text-red-400">
                <LuBug size={22} />
              </div>
              <div>
                <p className="text-xs text-loam-400">Disease Scans</p>
                <p className="text-xl font-bold text-parchment-100">{stats?.total_predictions || 0}</p>
              </div>
            </div>

            <div className="card p-4 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400">
                <LuShoppingBag size={22} />
              </div>
              <div>
                <p className="text-xs text-loam-400">Market Listings</p>
                <p className="text-xl font-bold text-parchment-100">{stats?.total_marketplace || 0}</p>
              </div>
            </div>
          </div>

          {/* Activity Logs Grids */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Registrations */}
            <div className="card p-5 space-y-4">
              <h3 className="text-base font-semibold text-parchment-100 flex items-center gap-2">
                <LuUsers size={18} className="text-sensor-500" /> Recent Registrations
              </h3>
              <div className="divide-y divide-white/5">
                {stats?.recent_users?.map((u) => (
                  <div key={u.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-medium text-parchment-100">{u.full_name}</p>
                      <p className="text-loam-400">{u.email}</p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                        u.role === 'admin' ? 'bg-purple-500/20 text-purple-300' : 'bg-sensor-500/20 text-sensor-300'
                      }`}>
                        {u.role}
                      </span>
                      <p className="text-loam-500 mt-1">{u.created_at?.slice(0, 10)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Marketplace Activity */}
            <div className="card p-5 space-y-4">
              <h3 className="text-base font-semibold text-parchment-100 flex items-center gap-2">
                <LuShoppingBag size={18} className="text-cyan-400" /> Recent Marketplace Listings
              </h3>
              <div className="divide-y divide-white/5">
                {stats?.recent_marketplace?.map((m) => (
                  <div key={m.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-medium text-parchment-100">{m.title}</p>
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-cyan-500/20 text-cyan-300 font-medium">
                        {m.category}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-sensor-400">₹{m.price}</p>
                      <p className="text-loam-500 mt-1">{m.created_at?.slice(0, 10)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
