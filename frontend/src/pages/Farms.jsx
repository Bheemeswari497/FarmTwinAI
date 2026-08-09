import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LuPlus, LuMapPin, LuPencil, LuTrash2, LuSprout, LuArrowRight } from 'react-icons/lu';
import AppLayout from '../components/AppLayout';
import GlassCard from '../components/GlassCard';
import FarmFormModal from '../components/FarmFormModal';
import { useToast } from '../context/ToastContext';
import { listFarms, createFarm, updateFarm, deleteFarm } from '../api/farmService';

export default function Farms() {
  const { toast } = useToast();
  const [farms, setFarms] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  const load = () => listFarms().then(setFarms).catch(() => setError('Could not load farms.'));

  useEffect(() => { load(); }, []);

  const handleCreateOrUpdate = async (data) => {
    try {
      if (editing) {
        await updateFarm(editing.id, data);
        toast('Farm updated successfully.', 'success');
      } else {
        await createFarm(data);
        toast('Farm created successfully.', 'success');
      }
      setEditing(null);
      load();
    } catch (err) {
      toast(err.response?.data?.detail || 'Could not save this farm.', 'error');
      throw err;
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteFarm(id);
      toast('Farm deleted.', 'success');
      load();
    } catch {
      toast('Could not delete this farm.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AppLayout title="Farms" subtitle="Manage the farms in your digital twin network.">
      <div className="flex justify-end mb-5">
        <button onClick={() => { setEditing(null); setModalOpen(true); }} className="btn-primary">
          <LuPlus size={16} /> Add farm
        </button>
      </div>

      {error && <div className="text-sm text-alert-500 bg-alert-500/10 rounded-xl px-4 py-3 mb-4">{error}</div>}

      {!farms ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="glass-card h-48 animate-pulse" />)}
        </div>
      ) : farms.length === 0 ? (
        <GlassCard className="text-center py-16">
          <LuSprout size={36} className="mx-auto mb-3 text-chloro-500" />
          <p className="section-title">No farms yet</p>
          <p className="text-sm text-loam-700/60 dark:text-parchment-200/50 mt-1 mb-4">
            Add your first farm to start tracking crop health, irrigation, and yield.
          </p>
          <button onClick={() => setModalOpen(true)} className="btn-primary mx-auto"><LuPlus size={16} /> Add farm</button>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {farms.map((farm, i) => (
            <GlassCard key={farm.id} delay={i * 0.05} className="flex flex-col transition-transform hover:-translate-y-1 hover:shadow-glow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-display font-semibold">{farm.name}</p>
                  <p className="text-xs text-loam-700/60 dark:text-parchment-200/50 flex items-center gap-1 mt-0.5">
                    <LuMapPin size={12} /> {farm.location}
                  </p>
                </div>
                <span className={`text-xs font-mono px-2 py-1 rounded-lg ${farm.crop_health_score >= 70 ? 'bg-chloro-500/15 text-chloro-500' : 'bg-clay-500/15 text-clay-500'}`}>
                  {farm.crop_health_score}%
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-loam-700/70 dark:text-parchment-200/60 mb-4">
                <p><span className="text-loam-700/40 dark:text-parchment-200/30">Crop</span><br />{farm.crop}</p>
                <p><span className="text-loam-700/40 dark:text-parchment-200/30">Area</span><br />{farm.area_acres} acres</p>
                <p><span className="text-loam-700/40 dark:text-parchment-200/30">Soil</span><br />{farm.soil_type}</p>
                <p><span className="text-loam-700/40 dark:text-parchment-200/30">Irrigation</span><br />{farm.irrigation_method}</p>
              </div>
              <div className="mt-auto flex items-center gap-2 pt-3 border-t border-black/5 dark:border-white/10">
                <Link to={`/farms/${farm.id}`} className="btn-secondary flex-1 !py-2 text-xs">
                  Digital Twin <LuArrowRight size={14} />
                </Link>
                <button onClick={() => { setEditing(farm); setModalOpen(true); }} className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5">
                  <LuPencil size={16} />
                </button>
                <button onClick={() => handleDelete(farm.id)} disabled={deletingId === farm.id} className="p-2 rounded-xl text-alert-500 hover:bg-alert-500/10">
                  <LuTrash2 size={16} />
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <FarmFormModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        onSubmit={handleCreateOrUpdate}
        initialData={editing}
      />
    </AppLayout>
  );
}
