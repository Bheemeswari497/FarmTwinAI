import { LuSun, LuMoon, LuMenu } from 'react-icons/lu';
import { useTheme } from '../context/ThemeContext';
import NotificationBell from './NotificationBell';

export default function Topbar({ title, subtitle, onMenuClick }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 md:px-8 py-4 border-b border-black/5 dark:border-white/10 bg-parchment-50/70 dark:bg-loam-950/70 backdrop-blur-xl">
      <div className="flex items-center gap-3 min-w-0">
        <button onClick={onMenuClick} className="md:hidden p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5">
          <LuMenu size={20} />
        </button>
        <div className="min-w-0">
          <h1 className="section-title truncate">{title}</h1>
          {subtitle && <p className="text-xs text-loam-700/60 dark:text-parchment-200/50 truncate">{subtitle}</p>}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <NotificationBell />
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
        >
          {theme === 'dark' ? <LuSun size={18} /> : <LuMoon size={18} />}
        </button>
      </div>
    </header>
  );
}
