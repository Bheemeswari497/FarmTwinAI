import { useState, useRef, useEffect, useCallback } from 'react';
import { LuUpload, LuImage, LuX, LuScanLine, LuTrash2, LuBug } from 'react-icons/lu';
import AppLayout from '../components/AppLayout';
import GlassCard from '../components/GlassCard';
import PredictionResultCard from '../components/PredictionResultCard';
import { useToast } from '../context/ToastContext';
import { listFarms } from '../api/farmService';
import { predictDisease, getDiseaseHistory, deleteDiseaseHistoryItem, resolveImageUrl } from '../api/diseaseService';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE = 8 * 1024 * 1024;
const TABS = [{ key: 'detect', label: 'Detect' }, { key: 'history', label: 'History' }];

const SEVERITY_STYLES = {
  Low: 'bg-chloro-500/15 text-chloro-500',
  Moderate: 'bg-clay-500/15 text-clay-500',
  High: 'bg-alert-500/15 text-alert-500',
  Critical: 'bg-alert-500/25 text-alert-500',
};

export default function DiseaseDetection() {
  const { toast } = useToast();
  const [tab, setTab] = useState('detect');
  const [farms, setFarms] = useState([]);
  const [farmId, setFarmId] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => { listFarms().then(setFarms).catch(() => setFarms([])); }, []);

  const loadHistory = useCallback(() => {
    setHistory(null);
    getDiseaseHistory().then(setHistory).catch(() => setHistory([]));
  }, []);

  useEffect(() => { if (tab === 'history') loadHistory(); }, [tab, loadHistory]);

  const validateAndSetFile = (f) => {
    if (!f) return;
    if (!ALLOWED_TYPES.includes(f.type)) {
      toast('Please upload a JPEG, PNG, or WebP image.', 'error');
      return;
    }
    if (f.size > MAX_SIZE) {
      toast('Image is too large. Maximum size is 8MB.', 'error');
      return;
    }
    setFile(f);
    setResult(null);
    setPreviewUrl(URL.createObjectURL(f));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    validateAndSetFile(e.dataTransfer.files?.[0]);
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setAnalyzing(true);
    try {
      const res = await predictDisease(file, farmId || null);
      setResult(res);
      toast(`Analysis complete: ${res.disease_name}`, 'success');
    } catch (err) {
      toast(err.response?.data?.detail || 'Could not analyze this image. Please try again.', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleClear = () => {
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
  };

  const handleDelete = async (id) => {
    try {
      await deleteDiseaseHistoryItem(id);
      toast('Prediction removed.', 'success');
      loadHistory();
      if (expanded?.id === id) setExpanded(null);
    } catch {
      toast('Could not delete this prediction.', 'error');
    }
  };

  return (
    <AppLayout title="Disease Detection" subtitle="Upload a crop photo to identify diseases and get treatment guidance.">
      <div className="flex gap-2 mb-5">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === t.key ? 'bg-chloro-500 text-loam-950' : 'bg-black/5 dark:bg-white/5 text-loam-700/70 dark:text-parchment-200/60'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'detect' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <GlassCard>
            {farms.length > 0 && (
              <div className="mb-4">
                <label className="label-text">Link to a farm (optional)</label>
                <select className="input-field" value={farmId} onChange={(e) => setFarmId(e.target.value)}>
                  <option value="">No specific farm</option>
                  {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </div>
            )}

            {!previewUrl ? (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-colors ${dragActive ? 'border-chloro-500 bg-chloro-500/5' : 'border-loam-600/25 dark:border-white/15 hover:border-sensor-500/50'}`}
              >
                <div className="h-14 w-14 rounded-2xl bg-sensor-500/10 text-sensor-500 flex items-center justify-center">
                  <LuUpload size={24} />
                </div>
                <div>
                  <p className="font-medium">Drag & drop a crop image here</p>
                  <p className="text-xs text-loam-700/50 dark:text-parchment-200/40 mt-1">or click to browse — JPEG, PNG, WebP up to 8MB</p>
                </div>
                <input
                  ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
                  onChange={(e) => validateAndSetFile(e.target.files?.[0])}
                />
              </div>
            ) : (
              <div className="relative rounded-2xl overflow-hidden">
                <img src={previewUrl} alt="Crop preview" className="w-full h-72 object-cover" />
                {analyzing && (
                  <div className="absolute inset-0 bg-loam-950/50 flex flex-col items-center justify-center gap-3 twin-scan-surface">
                    <LuScanLine size={32} className="text-sensor-400 animate-pulse" />
                    <p className="text-sm text-parchment-100 font-medium">Analyzing image…</p>
                  </div>
                )}
                {!analyzing && (
                  <button onClick={handleClear} className="absolute top-3 right-3 p-2 rounded-xl bg-loam-950/60 text-parchment-100 hover:bg-loam-950/80">
                    <LuX size={16} />
                  </button>
                )}
              </div>
            )}

            <button onClick={handleAnalyze} disabled={!file || analyzing} className="btn-primary w-full mt-4">
              <LuImage size={16} /> {analyzing ? 'Analyzing…' : 'Analyze image'}
            </button>
          </GlassCard>

          {result ? (
            <PredictionResultCard result={result} />
          ) : (
            <GlassCard className="flex flex-col items-center justify-center text-center py-16">
              <LuBug size={32} className="text-loam-700/30 dark:text-parchment-200/20 mb-3" />
              <p className="text-sm text-loam-700/50 dark:text-parchment-200/40">
                Upload and analyze a photo to see the disease report here.
              </p>
            </GlassCard>
          )}
        </div>
      )}

      {tab === 'history' && (
        <>
          {!history ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="glass-card h-56 animate-pulse" />)}
            </div>
          ) : history.length === 0 ? (
            <GlassCard className="text-center py-16">
              <LuBug size={32} className="mx-auto mb-3 text-sensor-500" />
              <p className="section-title">No predictions yet</p>
              <p className="text-sm text-loam-700/60 dark:text-parchment-200/50 mt-1">Analyze a crop image to see it here.</p>
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {history.map((p, i) => (
                <GlassCard key={p.id} delay={i * 0.04} className="flex flex-col cursor-pointer group" onClick={() => setExpanded(p)}>
                  <div className="relative rounded-xl overflow-hidden mb-3 h-36">
                    <img src={resolveImageUrl(p.image_path)} alt={p.disease_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="font-medium text-sm leading-snug">{p.disease_name}</p>
                    <span className={`text-[10px] font-semibold px-2 py-1 rounded-lg shrink-0 ${SEVERITY_STYLES[p.severity] || SEVERITY_STYLES.Moderate}`}>{p.severity}</span>
                  </div>
                  <p className="text-xs text-loam-700/50 dark:text-parchment-200/40 mb-3">{new Date(p.created_at).toLocaleDateString()} · {p.confidence}% confidence</p>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(p.id); }}
                    className="mt-auto btn-danger !py-1.5 text-xs self-start"
                  >
                    <LuTrash2 size={13} /> Delete
                  </button>
                </GlassCard>
              ))}
            </div>
          )}

          {expanded && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setExpanded(null)}>
              <div className="max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <PredictionResultCard result={expanded} />
              </div>
            </div>
          )}
        </>
      )}
    </AppLayout>
  );
}
