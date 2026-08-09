import { AnimatePresence, motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import {
  LuLayoutDashboard, LuSprout, LuUser, LuLogOut, LuLeaf, LuX,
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

export default function MobileSidebar({ open, onClose }) {
  const { logout, user } = useAuth();
  const isAdmin = user?.role === 'admin';

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-30 md:hidden"
          />
          <motion.aside
            initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.25 }}
            className="fixed top-0 left-0 h-full w-64 bg-parchment-50 dark:bg-loam-900 z-40 md:hidden p-4 flex flex-col overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-chloro-500/15 flex items-center justify-center text-chloro-500">
                  <LuLeaf size={18} />
                </div>
                <p className="font-display font-semibold">FarmTwin</p>
              </div>
              <button onClick={onClose}><LuX size={20} /></button>
            </div>
            <nav className="flex-1 space-y-1">
              {links.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} onClick={onClose}
                  className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${isActive ? 'bg-chloro-500/15 text-chloro-500' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}>
                  <Icon size={18} /> {label}
                </NavLink>
              ))}

              {isAdmin && (
                <div className="pt-4 mt-4 border-t border-black/5 dark:border-white/10 space-y-1">
                  <p className="px-3 text-[10px] uppercase font-mono tracking-wider font-semibold text-purple-400 mb-2">
                    Admin Control
                  </p>
                  {adminLinks.map(({ to, label, icon: Icon }) => (
                    <NavLink key={to} to={to} onClick={onClose} end={to === '/admin'}
                      className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium ${isActive ? 'bg-purple-500/20 text-purple-300' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}>
                      <Icon size={16} /> {label}
                    </NavLink>
                  ))}
                </div>
              )}
            </nav>
            <button onClick={logout} className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-alert-500 hover:bg-alert-500/10 mt-4">
              <LuLogOut size={18} /> Log out
            </button>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
