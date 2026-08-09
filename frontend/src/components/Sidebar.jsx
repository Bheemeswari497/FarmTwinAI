import { NavLink } from 'react-router-dom';
import {
  LuLayoutDashboard, LuSprout, LuUser, LuLogOut, LuLeaf,
  LuLayers, LuStore, LuChartBar, LuFileText, LuBug, LuCloudSun,
  LuShieldCheck, LuUsers,
} from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LuLayoutDashboard },
  { to: '/farms', label: 'Farms', icon: LuSprout },
  { to: '/weather', label: 'Weather Intelligence', icon: LuCloudSun },
  { to: '/disease-detection', label: 'Disease Detection', icon: LuBug },
  { to: '/crops', label: 'Crops', icon: LuLayers },
  { to: '/marketplace', label: 'Marketplace', icon: LuStore },
  { to: '/analytics', label: 'Analytics', icon: LuChartBar },
  { to: '/reports', label: 'Reports', icon: LuFileText },
  { to: '/profile', label: 'Profile', icon: LuUser },
];

const adminLinks = [
  { to: '/admin', label: 'Admin Dashboard', icon: LuShieldCheck },
  { to: '/admin/users', label: 'User Management', icon: LuUsers },
  { to: '/admin/crops', label: 'Crop Catalog', icon: LuSprout },
  { to: '/admin/marketplace', label: 'Marketplace Admin', icon: LuStore },
  { to: '/admin/predictions', label: 'Disease Audits', icon: LuBug },
];

export default function Sidebar() {
  const { logout, user } = useAuth();
  const isAdmin = user?.role === 'admin';

  return (
    <aside className="hidden md:flex flex-col w-64 shrink-0 h-screen sticky top-0 border-r border-black/5 dark:border-white/10 bg-white/40 dark:bg-loam-900/60 backdrop-blur-xl px-4 py-6 overflow-y-auto">
      <div className="flex items-center gap-2 px-2 mb-6">
        <div className="h-9 w-9 rounded-xl bg-chloro-500/15 flex items-center justify-center text-chloro-500">
          <LuLeaf size={20} />
        </div>
        <div>
          <p className="font-display font-semibold leading-tight">FarmTwin</p>
          <p className="text-[10px] tracking-widest uppercase text-sensor-500 font-mono">AI Platform</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-chloro-500/15 text-chloro-500 font-semibold'
                  : 'text-loam-700/80 dark:text-parchment-200/70 hover:bg-black/5 dark:hover:bg-white/5'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}

        {isAdmin && (
          <div className="pt-4 mt-4 border-t border-black/5 dark:border-white/10 space-y-1">
            <p className="px-3 text-[10px] uppercase font-mono tracking-wider font-semibold text-purple-400 mb-2">
              Admin Control
            </p>
            {adminLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/admin'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-purple-500/20 text-purple-300 font-semibold'
                      : 'text-loam-700/80 dark:text-parchment-200/70 hover:bg-black/5 dark:hover:bg-white/5'
                  }`
                }
              >
                <Icon size={16} />
                {label}
              </NavLink>
            ))}
          </div>
        )}
      </nav>

      <div className="border-t border-black/5 dark:border-white/10 pt-4 mt-4">
        <div className="flex items-center gap-2 px-2 mb-3">
          <div className="h-8 w-8 rounded-full bg-sensor-500/20 flex items-center justify-center text-xs font-semibold text-sensor-600 dark:text-sensor-400">
            {user?.full_name?.[0]?.toUpperCase() || 'F'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{user?.full_name}</p>
            <p className="text-xs text-loam-700/60 dark:text-parchment-200/50 truncate flex items-center gap-1">
              <span>{user?.email}</span>
              {isAdmin && <span className="px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 font-mono text-[9px] uppercase">Admin</span>}
            </p>
          </div>
        </div>
        <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-alert-500 hover:bg-alert-500/10 transition-colors">
          <LuLogOut size={18} /> Log out
        </button>
      </div>
    </aside>
  );
}
