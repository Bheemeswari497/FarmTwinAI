import { motion } from 'framer-motion';
import { LuLeaf, LuSprout, LuDroplets, LuWheat, LuSun, LuMoon } from 'react-icons/lu';
import { useTheme } from '../context/ThemeContext';

const FLOATERS = [
  { Icon: LuSprout, top: '14%', left: '72%', size: 26, delay: '0s', opacity: 0.18 },
  { Icon: LuDroplets, top: '68%', left: '80%', size: 22, delay: '1.2s', opacity: 0.16 },
  { Icon: LuWheat, top: '78%', left: '18%', size: 28, delay: '0.6s', opacity: 0.15 },
  { Icon: LuLeaf, top: '30%', left: '12%', size: 20, delay: '1.8s', opacity: 0.14 },
];

export default function AuthLayout({ children, title, subtitle }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex bg-parchment-50 dark:bg-loam-950 text-loam-950 dark:text-parchment-100 transition-colors">
      {/* Left: dark glassmorphism hero panel with animated gradient + floating farm icons */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 relative overflow-hidden bg-soil-grad twin-grid-bg px-14 py-12">
        {/* Animated gradient blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -left-16 h-96 w-96 rounded-full bg-chloro-500/20 blur-3xl animate-blobDrift" />
          <div className="absolute bottom-0 right-0 h-[28rem] w-[28rem] rounded-full bg-sensor-500/15 blur-3xl animate-blobDrift" style={{ animationDelay: '3s' }} />
        </div>
        {/* Twin-scan sweep, kept from the original design language */}
        <div className="absolute inset-x-0 h-24 bg-gradient-to-b from-sensor-500/0 via-sensor-500/15 to-sensor-500/0 pointer-events-none animate-scan" />

        {/* Floating decorative farm icons */}
        {FLOATERS.map(({ Icon, top, left, size, delay, opacity }, i) => (
          <div
            key={i}
            className="absolute animate-floatSlow text-parchment-100 pointer-events-none"
            style={{ top, left, animationDelay: delay, opacity }}
          >
            <Icon size={size} />
          </div>
        ))}

        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2">
            <motion.div
              className="h-10 w-10 rounded-xl bg-chloro-500/15 flex items-center justify-center text-chloro-500 animate-logoPulse"
            >
              <LuLeaf size={22} />
            </motion.div>
            <div>
              <p className="font-display text-lg font-semibold">FarmTwin AI</p>
              <p className="text-[10px] tracking-widest uppercase text-sensor-400 font-mono">Digital Twin Platform</p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="h-9 w-9 rounded-xl flex items-center justify-center text-parchment-100/70 hover:bg-white/5 transition-colors"
          >
            {theme === 'dark' ? <LuSun size={16} /> : <LuMoon size={16} />}
          </button>
        </div>

        <div className="relative">
          <motion.h2
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="font-display text-4xl leading-tight font-semibold max-w-md"
          >
            Every field, mirrored in real time.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-4 text-parchment-200/60 max-w-sm font-body"
          >
            Soil, crop, weather, and disease signals — fused into one living
            model of your farm, updated as conditions change.
          </motion.p>
          <div className="mt-8 flex gap-6 font-mono text-sm text-sensor-400/80">
            <div><span className="block text-2xl text-parchment-100 font-semibold">12k+</span>acres modeled</div>
            <div><span className="block text-2xl text-parchment-100 font-semibold">94%</span>disease accuracy</div>
            <div><span className="block text-2xl text-parchment-100 font-semibold">24/7</span>live sync</div>
          </div>
        </div>

        <p className="relative text-xs text-parchment-200/30 font-mono">© {new Date().getFullYear()} FarmTwin AI</p>
      </div>

      {/* Right: form panel, theme-aware */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 relative">
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="lg:hidden absolute top-5 right-5 h-9 w-9 rounded-xl flex items-center justify-center text-loam-700/60 dark:text-parchment-200/50 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
        >
          {theme === 'dark' ? <LuSun size={16} /> : <LuMoon size={16} />}
        </button>

        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
          className="w-full max-w-sm glass-card p-7 sm:p-8"
        >
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="h-9 w-9 rounded-xl bg-chloro-500/15 flex items-center justify-center text-chloro-600 dark:text-chloro-400">
              <LuLeaf size={20} />
            </div>
            <p className="font-display font-semibold text-lg">FarmTwin AI</p>
          </div>
          <h1 className="font-display text-2xl font-semibold">{title}</h1>
          {subtitle && <p className="text-sm text-loam-700/60 dark:text-parchment-200/50 mt-1 mb-6">{subtitle}</p>}
          <div className={subtitle ? '' : 'mt-6'}>{children}</div>
        </motion.div>
      </div>
    </div>
  );
}
