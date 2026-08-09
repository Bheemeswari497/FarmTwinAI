import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LuBell, LuCheck, LuSprout, LuTriangleAlert, LuInfo } from 'react-icons/lu';
import { listNotifications, getUnreadCount, markNotificationRead, markAllNotificationsRead } from '../api/notificationService';

const ICONS = {
  farm_created: LuSprout,
  low_soil_quality: LuTriangleAlert,
  low_crop_health: LuTriangleAlert,
  default: LuInfo,
};

function timeAgo(dateStr) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);

  const refresh = () => {
    listNotifications().then(setNotifications).catch(() => {});
    getUnreadCount().then((r) => setUnread(r.count)).catch(() => {});
  };

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleOpen = () => {
    setOpen((o) => !o);
    if (!open) refresh();
  };

  const handleMarkRead = async (id) => {
    await markNotificationRead(id);
    refresh();
  };

  const handleMarkAll = async () => {
    await markAllNotificationsRead();
    refresh();
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={handleOpen} className="p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors relative" aria-label="Notifications">
        <LuBell size={18} />
        {unread > 0 && <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-clay-500" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto glass-card bg-parchment-50 dark:bg-loam-900 p-2 z-50"
          >
            <div className="flex items-center justify-between px-2 py-1.5">
              <p className="text-sm font-semibold">Notifications</p>
              {unread > 0 && (
                <button onClick={handleMarkAll} className="text-xs text-sensor-600 hover:underline flex items-center gap-1">
                  <LuCheck size={12} /> Mark all read
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <p className="text-xs text-loam-700/50 dark:text-parchment-200/40 px-2 py-4 text-center">No notifications yet.</p>
            ) : (
              <div className="space-y-1">
                {notifications.map((n) => {
                  const Icon = ICONS[n.type] || ICONS.default;
                  return (
                    <button
                      key={n.id}
                      onClick={() => !n.is_read && handleMarkRead(n.id)}
                      className={`w-full text-left flex items-start gap-2 px-2 py-2 rounded-xl transition-colors ${n.is_read ? 'opacity-50' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
                    >
                      <Icon size={15} className="mt-0.5 shrink-0 text-sensor-500" />
                      <div className="min-w-0">
                        <p className="text-xs leading-snug">{n.message}</p>
                        <p className="text-[10px] text-loam-700/40 dark:text-parchment-200/30 mt-0.5">{timeAgo(n.created_at)}</p>
                      </div>
                      {!n.is_read && <span className="ml-auto mt-1 h-1.5 w-1.5 rounded-full bg-clay-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
