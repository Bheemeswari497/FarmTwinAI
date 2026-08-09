import { useEffect, useState } from 'react';
import { LuFileText, LuDownload, LuLoaderCircle } from 'react-icons/lu';
import AppLayout from '../components/AppLayout';
import GlassCard from '../components/GlassCard';
import { listFarms } from '../api/farmService';
import { downloadFarmReport, downloadSoilReport } from '../api/reportService';

export default function Reports() {
  const [farms, setFarms] = useState(null);
  const [downloading, setDownloading] = useState(null); // `${farmId}-${type}`

  useEffect(() => { listFarms().then(setFarms).catch(() => setFarms([])); }, []);

  const handleDownload = async (type, farm) => {
    const key = `${farm.id}-${type}`;
    setDownloading(key);
    try {
      if (type === 'farm') await downloadFarmReport(farm.id, farm.name);
      else await downloadSoilReport(farm.id, farm.name);
    } finally {
      setDownloading(null);
    }
  };

  return (
    <AppLayout title="Reports" subtitle="Download PDF reports for each farm.">
      {!farms ? (
        <div className="glass-card h-40 animate-pulse" />
      ) : farms.length === 0 ? (
        <GlassCard className="text-center py-16">
          <LuFileText size={32} className="mx-auto mb-3 text-sensor-500" />
          <p className="section-title">No farms yet</p>
          <p className="text-sm text-loam-700/60 dark:text-parchment-200/50 mt-1">Add a farm to generate reports for it.</p>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {farms.map((farm, i) => (
            <GlassCard key={farm.id} delay={i * 0.05} className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display font-semibold">{farm.name}</p>
                <p className="text-xs text-loam-700/60 dark:text-parchment-200/50">{farm.location} · {farm.crop}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleDownload('farm', farm)} disabled={downloading === `${farm.id}-farm`} className="btn-secondary text-xs !py-2">
                  {downloading === `${farm.id}-farm` ? <LuLoaderCircle className="animate-spin" size={14} /> : <LuDownload size={14} />} Farm report
                </button>
                <button onClick={() => handleDownload('soil', farm)} disabled={downloading === `${farm.id}-soil`} className="btn-secondary text-xs !py-2">
                  {downloading === `${farm.id}-soil` ? <LuLoaderCircle className="animate-spin" size={14} /> : <LuDownload size={14} />} Soil report
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
      <p className="text-xs text-loam-700/40 dark:text-parchment-200/30 mt-4">
        Yield, Disease, and Weather reports will be added once those modules are complete.
      </p>
    </AppLayout>
  );
}
