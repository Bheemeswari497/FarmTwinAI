import { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout';
import { listCrops } from '../../api/cropService';
import { adminCreateCrop, adminUpdateCrop, adminDeleteCrop } from '../../api/adminService';
import { useToast } from '../../context/ToastContext';
import { LuSprout, LuPlus, LuPencil, LuTrash2, LuSearch, LuX, LuLoaderCircle } from 'react-icons/lu';

const CATEGORIES = ['Cereal', 'Pulse', 'Vegetable', 'Fruit', 'Cash Crop'];

export default function AdminCrops() {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const [form, setForm] = useState({
    name: '',
    category: 'Cereal',
    growth_duration_days: 90,
    ideal_soil_types: 'Loamy,Sandy',
    ideal_temp_min_c: 15,
    ideal_temp_max_c: 30,
    water_requirement_mm: 500,
    description: '',
  });

  const fetchCrops = () => {
    setLoading(true);
    listCrops({ category: categoryFilter || undefined, search: search || undefined })
      .then((data) => setCrops(data))
      .catch(() => toast('Failed to load crops', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCrops();
  }, [categoryFilter, search]);

  const openCreateModal = () => {
    setEditingCrop(null);
    setForm({
      name: '',
      category: 'Cereal',
      growth_duration_days: 90,
      ideal_soil_types: 'Loamy,Sandy',
      ideal_temp_min_c: 15,
      ideal_temp_max_c: 30,
      water_requirement_mm: 500,
      description: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (crop) => {
    setEditingCrop(crop);
    setForm({
      name: crop.name,
      category: crop.category,
      growth_duration_days: crop.growth_duration_days,
      ideal_soil_types: crop.ideal_soil_types,
      ideal_temp_min_c: crop.ideal_temp_min_c,
      ideal_temp_max_c: crop.ideal_temp_max_c,
      water_requirement_mm: crop.water_requirement_mm,
      description: crop.description || '',
    });
    setModalOpen(true);
  };

  const handleDelete = async (cropId, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}" from the crop catalog?`)) return;
    try {
      await adminDeleteCrop(cropId);
      toast(`Crop "${name}" deleted`, 'success');
      fetchCrops();
    } catch (err) {
      toast(err.response?.data?.detail || 'Failed to delete crop', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingCrop) {
        await adminUpdateCrop(editingCrop.id, form);
        toast(`Crop "${form.name}" updated!`, 'success');
      } else {
        await adminCreateCrop(form);
        toast(`New crop "${form.name}" added!`, 'success');
      }
      setModalOpen(false);
      fetchCrops();
    } catch (err) {
      toast(err.response?.data?.detail || 'Failed to save crop', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout title="Crop Catalog Management" subtitle="Add, edit, or remove master crops from the central agricultural database.">
      <div className="space-y-4">
        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-loam-900/60 p-3 rounded-2xl border border-white/5">
          <div className="relative flex-1 w-full">
            <LuSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-loam-400" size={16} />
            <input
              type="text"
              placeholder="Search crop catalog…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-loam-950/80 border border-white/10 rounded-xl text-parchment-100 placeholder-loam-500 focus:outline-none focus:ring-1 focus:ring-sensor-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-loam-950/80 border border-white/10 rounded-xl text-parchment-100 focus:outline-none"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <button
              onClick={openCreateModal}
              className="btn-primary flex items-center gap-1 text-xs whitespace-nowrap"
            >
              <LuPlus size={15} /> Add Crop
            </button>
          </div>
        </div>

        {/* Crops Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <LuLoaderCircle className="animate-spin text-sensor-500" size={28} />
          </div>
        ) : crops.length === 0 ? (
          <div className="card text-center py-12 text-loam-400 text-sm">
            No crops found matching criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {crops.map((crop) => (
              <div key={crop.id} className="card p-4 flex flex-col justify-between hover:border-white/15 transition-all">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-parchment-100 text-base">{crop.name}</h4>
                      <span className="inline-block px-2.5 py-0.5 mt-1 rounded-full bg-sensor-500/10 text-sensor-400 font-semibold text-[10px] uppercase">
                        {crop.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(crop)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-parchment-200 transition-colors"
                      >
                        <LuPencil size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(crop.id, crop.name)}
                        className="p-1.5 rounded-lg bg-alert-500/10 hover:bg-alert-500/20 text-alert-400 transition-colors"
                      >
                        <LuTrash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-loam-400 line-clamp-2">{crop.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] pt-3 mt-3 border-t border-white/5 text-parchment-200">
                  <div>
                    <span className="text-loam-500">Duration:</span> {crop.growth_duration_days} days
                  </div>
                  <div>
                    <span className="text-loam-500">Water:</span> {crop.water_requirement_mm} mm
                  </div>
                  <div>
                    <span className="text-loam-500">Temp:</span> {crop.ideal_temp_min_c}° - {crop.ideal_temp_max_c}°C
                  </div>
                  <div>
                    <span className="text-loam-500">Soil:</span> {crop.ideal_soil_types}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Crop Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="max-w-lg w-full bg-loam-900 border border-white/10 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <h3 className="text-lg font-bold text-parchment-100">
                {editingCrop ? 'Edit Crop' : 'Add New Master Crop'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-loam-400 hover:text-parchment-100">
                <LuX size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-loam-400 font-medium mb-1">Crop Name</label>
                  <input
                    type="text" required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 bg-loam-950 border border-white/10 rounded-xl text-parchment-100"
                  />
                </div>
                <div>
                  <label className="block text-loam-400 font-medium mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 bg-loam-950 border border-white/10 rounded-xl text-parchment-100"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-loam-400 font-medium mb-1">Growth Duration (Days)</label>
                  <input
                    type="number" required
                    value={form.growth_duration_days}
                    onChange={(e) => setForm({ ...form, growth_duration_days: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-loam-950 border border-white/10 rounded-xl text-parchment-100"
                  />
                </div>
                <div>
                  <label className="block text-loam-400 font-medium mb-1">Water Requirement (mm)</label>
                  <input
                    type="number" required
                    value={form.water_requirement_mm}
                    onChange={(e) => setForm({ ...form, water_requirement_mm: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-loam-950 border border-white/10 rounded-xl text-parchment-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-loam-400 font-medium mb-1">Min Temp (°C)</label>
                  <input
                    type="number" step="0.1" required
                    value={form.ideal_temp_min_c}
                    onChange={(e) => setForm({ ...form, ideal_temp_min_c: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-loam-950 border border-white/10 rounded-xl text-parchment-100"
                  />
                </div>
                <div>
                  <label className="block text-loam-400 font-medium mb-1">Max Temp (°C)</label>
                  <input
                    type="number" step="0.1" required
                    value={form.ideal_temp_max_c}
                    onChange={(e) => setForm({ ...form, ideal_temp_max_c: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-loam-950 border border-white/10 rounded-xl text-parchment-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-loam-400 font-medium mb-1">Suitable Soil Types (comma-separated)</label>
                <input
                  type="text" required
                  value={form.ideal_soil_types}
                  onChange={(e) => setForm({ ...form, ideal_soil_types: e.target.value })}
                  className="w-full px-3 py-2 bg-loam-950 border border-white/10 rounded-xl text-parchment-100"
                />
              </div>

              <div>
                <label className="block text-loam-400 font-medium mb-1">Description & Cultivation Requirements</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 bg-loam-950 border border-white/10 rounded-xl text-parchment-100 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-parchment-200 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit" disabled={submitting}
                  className="btn-primary px-5 py-2 text-xs flex items-center gap-1"
                >
                  {submitting && <LuLoaderCircle className="animate-spin" size={14} />}
                  {editingCrop ? 'Save Changes' : 'Create Crop'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
