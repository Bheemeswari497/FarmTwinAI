import { LuLeaf, LuTriangleAlert, LuFlaskConical, LuShieldCheck, LuSprout, LuStethoscope } from 'react-icons/lu';
import GlassCard from './GlassCard';

const SEVERITY_STYLES = {
  Low: 'bg-chloro-500/15 text-chloro-500',
  Moderate: 'bg-clay-500/15 text-clay-500',
  High: 'bg-alert-500/15 text-alert-500',
  Critical: 'bg-alert-500/25 text-alert-500',
};

function Section({ icon: Icon, title, children, color = 'text-sensor-500' }) {
  return (
    <div className="border-t border-black/5 dark:border-white/10 pt-3 mt-3 first:border-0 first:pt-0 first:mt-0">
      <div className={`flex items-center gap-2 mb-1.5 ${color}`}>
        <Icon size={14} />
        <p className="text-xs font-semibold uppercase tracking-wide">{title}</p>
      </div>
      <p className="text-sm text-loam-700/80 dark:text-parchment-200/70 leading-relaxed">{children}</p>
    </div>
  );
}

export default function PredictionResultCard({ result }) {
  return (
    <GlassCard className="twin-scan-surface">
      <div className="flex items-start justify-between gap-4 mb-2">
        <div>
          <p className="font-display text-xl font-semibold">{result.disease_name}</p>
          <p className="text-xs text-loam-700/50 dark:text-parchment-200/40 mt-0.5">
            {new Date(result.created_at).toLocaleString()}
          </p>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg shrink-0 ${SEVERITY_STYLES[result.severity] || SEVERITY_STYLES.Moderate}`}>
          {result.severity}
        </span>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1 h-2 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-sensor-500 to-chloro-500 rounded-full" style={{ width: `${result.confidence}%` }} />
        </div>
        <span className="text-sm font-mono font-semibold text-sensor-500 shrink-0">{result.confidence}%</span>
      </div>

      <Section icon={LuStethoscope} title="Cause" color="text-clay-500">{result.cause}</Section>
      <Section icon={LuTriangleAlert} title="Symptoms" color="text-alert-500">{result.symptoms}</Section>
      <Section icon={LuLeaf} title="Organic treatment" color="text-chloro-500">{result.organic_treatment}</Section>
      <Section icon={LuFlaskConical} title="Chemical treatment" color="text-sensor-500">{result.chemical_treatment}</Section>
      <Section icon={LuSprout} title="Fertilizer recommendation" color="text-chloro-500">{result.fertilizer_recommendation}</Section>
      <Section icon={LuShieldCheck} title="Preventive measures" color="text-sensor-500">{result.preventive_measures}</Section>
    </GlassCard>
  );
}
