import { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout';
import { browseListings } from '../../api/marketplaceService';
import { adminCreateListing, adminUpdateListing, adminDeleteListing } from '../../api/adminService';
import { useToast } from '../../context/ToastContext';
import { LuShoppingBag, LuPlus, LuPencil, LuTrash2, LuSearch, LuX, LuLoaderCircle } from 'react-icons/lu';

const MARKETPLACE_CATEGORIES = ['Cereal', 'Vegetables', 'Rice', 'Cotton', 'Fruits', 'Seeds', 'Pulses', 'Cash Crop'];

export default function AdminMarketplace() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const [form, setForm] = useState({
    title: '',
    category: 'Cereal',
    price: 100,
    quantity: 50,
    unit: 'kg',
    description: '',
    image_url: '',
  });

  const fetchListings = () => {
    setLoading(true);
    browseListings({ category: categoryFilter || undefined, search: search || undefined })
      .then((data) => setListings(data))
      .catch(() => toast('Failed to load listings', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchListings();
  }, [categoryFilter, search]);

  const openCreateModal = () => {
    setEditingListing(null);
    setForm({
      title: '',
      category: 'Cereal',
      price: 100,
      quantity: 50,
      unit: 'kg',
      description: '',
      image_url: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingListing(item);
    setForm({
      title: item.title,
      category: item.category,
      price: item.price,
      quantity: item.quantity || 1,
      unit: item.unit || 'kg',
      description: item.description || '',
      image_url: item.image_url || '',
    });
    setModalOpen(true);
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      await adminDeleteListing(id);
      toast(`Listing "${title}" deleted`, 'success');
      fetchListings();
    } catch (err) {
      toast(err.response?.data?.detail || 'Failed to delete listing', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingListing) {
        await adminUpdateListing(editingListing.id, form);
        toast(`Listing updated!`, 'success');
      } else {
        await adminCreateListing(form);
        toast(`Listing created!`, 'success');
      }
      setModalOpen(false);
      fetchListings();
    } catch (err) {
      toast(err.response?.data?.detail || 'Failed to save listing', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout title="Marketplace Management" subtitle="System-wide product listings, category mappings, and seller inventory.">
      <div className="space-y-4">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-loam-900/60 p-3 rounded-2xl border border-white/5">
          <div className="relative flex-1 w-full">
            <LuSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-loam-400" size={16} />
            <input
              type="text"
              placeholder="Search products…"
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
              {MARKETPLACE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <button
              onClick={openCreateModal}
              className="btn-primary flex items-center gap-1 text-xs whitespace-nowrap"
            >
              <LuPlus size={15} /> Add Product
            </button>
          </div>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <LuLoaderCircle className="animate-spin text-sensor-500" size={28} />
          </div>
        ) : listings.length === 0 ? (
          <div className="card text-center py-12 text-loam-400 text-sm">
            No marketplace products found matching criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.map((item) => (
              <div key={item.id} className="card p-4 flex flex-col justify-between hover:border-white/15 transition-all">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-parchment-100 text-base">{item.title}</h4>
                      <span className="inline-block px-2.5 py-0.5 mt-1 rounded-full bg-cyan-500/10 text-cyan-400 font-semibold text-[10px] uppercase">
                        {item.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-parchment-200 transition-colors"
                      >
                        <LuPencil size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, item.title)}
                        className="p-1.5 rounded-lg bg-alert-500/10 hover:bg-alert-500/20 text-alert-400 transition-colors"
                      >
                        <LuTrash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-loam-400 line-clamp-2">{item.description}</p>
                </div>

                <div className="flex items-center justify-between text-xs pt-3 mt-3 border-t border-white/5">
                  <div>
                    <span className="text-loam-500">Price:</span> <span className="font-bold text-sensor-400">₹{item.price}</span> / {item.unit || 'kg'}
                  </div>
                  <div>
                    <span className="text-loam-500">Stock:</span> {item.quantity || 1} {item.unit || 'kg'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="max-w-md w-full bg-loam-900 border border-white/10 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <h3 className="text-lg font-bold text-parchment-100">
                {editingListing ? 'Edit Product' : 'Add Marketplace Product'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-loam-400 hover:text-parchment-100">
                <LuX size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-loam-400 font-medium mb-1">Product Title</label>
                <input
                  type="text" required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 bg-loam-950 border border-white/10 rounded-xl text-parchment-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-loam-400 font-medium mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 bg-loam-950 border border-white/10 rounded-xl text-parchment-100"
                  >
                    {MARKETPLACE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-loam-400 font-medium mb-1">Price (₹)</label>
                  <input
                    type="number" step="0.5" required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-loam-950 border border-white/10 rounded-xl text-parchment-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-loam-400 font-medium mb-1">Quantity</label>
                  <input
                    type="number" step="0.1" required
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-loam-950 border border-white/10 rounded-xl text-parchment-100"
                  />
                </div>
                <div>
                  <label className="block text-loam-400 font-medium mb-1">Unit</label>
                  <input
                    type="text" required
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="w-full px-3 py-2 bg-loam-950 border border-white/10 rounded-xl text-parchment-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-loam-400 font-medium mb-1">Description</label>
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
                  {editingListing ? 'Save Changes' : 'Create Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
