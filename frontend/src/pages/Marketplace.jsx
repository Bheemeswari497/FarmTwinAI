import { useEffect, useState } from 'react';
import { LuPlus, LuMail, LuPhone, LuPencil, LuTrash2, LuStore } from 'react-icons/lu';
import AppLayout from '../components/AppLayout';
import GlassCard from '../components/GlassCard';
import ListingFormModal from '../components/ListingFormModal';
import { useAuth } from '../context/AuthContext';
import { browseListings, myListings, createListing, updateListing, deleteListing } from '../api/marketplaceService';

const CATEGORIES = ['All', 'Vegetables', 'Rice', 'Cotton', 'Fruits', 'Seeds'];
const TABS = [{ key: 'browse', label: 'Browse' }, { key: 'mine', label: 'My listings' }];

export default function Marketplace() {
  const { user } = useAuth();
  const [tab, setTab] = useState('browse');
  const [category, setCategory] = useState('All');
  const [listings, setListings] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => {
    setListings(null);
    if (tab === 'browse') {
      const params = category !== 'All' ? { category } : {};
      browseListings(params).then(setListings).catch(() => setListings([]));
    } else {
      myListings().then(setListings).catch(() => setListings([]));
    }
  };

  useEffect(() => { load(); }, [tab, category]);

  const handleSubmit = async (data) => {
    if (editing) await updateListing(editing.id, data);
    else await createListing(data);
    setEditing(null);
    load();
  };

  const handleDelete = async (id) => {
    await deleteListing(id);
    load();
  };

  return (
    <AppLayout title="Marketplace" subtitle="Buy and sell produce directly with other farmers.">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex gap-2">
          {TABS.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === t.key ? 'bg-chloro-500 text-loam-950' : 'bg-black/5 dark:bg-white/5 text-loam-700/70 dark:text-parchment-200/60'}`}>
              {t.label}
            </button>
          ))}
        </div>
        <button onClick={() => { setEditing(null); setModalOpen(true); }} className="btn-primary">
          <LuPlus size={16} /> New listing
        </button>
      </div>

      {tab === 'browse' && (
        <div className="flex gap-2 overflow-x-auto mb-5">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCategory(c)}
              className={`shrink-0 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${category === c ? 'bg-sensor-500 text-loam-950' : 'bg-black/5 dark:bg-white/5 text-loam-700/70 dark:text-parchment-200/60'}`}>
              {c}
            </button>
          ))}
        </div>
      )}

      {!listings ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="glass-card h-44 animate-pulse" />)}
        </div>
      ) : listings.length === 0 ? (
        <GlassCard className="text-center py-16">
          <LuStore size={32} className="mx-auto mb-3 text-sensor-500" />
          <p className="section-title">{tab === 'browse' ? 'No listings found' : "You haven't listed anything yet"}</p>
          <p className="text-sm text-loam-700/60 dark:text-parchment-200/50 mt-1">
            {tab === 'browse' ? 'Try a different category.' : 'Publish your first listing to start selling.'}
          </p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {listings.map((l, i) => (
            <GlassCard key={l.id} delay={i * 0.04} className="flex flex-col">
              <div className="flex items-start justify-between mb-2">
                <p className="font-display font-semibold">{l.title}</p>
                <span className="text-[10px] uppercase tracking-wide px-2 py-1 rounded-lg bg-sensor-500/15 text-sensor-500 shrink-0">{l.category}</span>
              </div>
              <p className="text-xl font-mono font-semibold text-chloro-500 mb-1">
                ₹{l.price.toLocaleString()}{l.quantity ? <span className="text-xs text-loam-700/50 dark:text-parchment-200/40 font-body"> / {l.quantity}{l.unit}</span> : null}
              </p>
              {l.description && <p className="text-xs text-loam-700/60 dark:text-parchment-200/50 mb-3 line-clamp-2">{l.description}</p>}
              <div className="mt-auto pt-3 border-t border-black/5 dark:border-white/10">
                {l.seller_id === user?.id ? (
                  <div className="flex gap-2">
                    <button onClick={() => { setEditing(l); setModalOpen(true); }} className="btn-secondary flex-1 !py-1.5 text-xs"><LuPencil size={13} /> Edit</button>
                    <button onClick={() => handleDelete(l.id)} className="btn-danger !py-1.5 !px-3 text-xs"><LuTrash2 size={13} /></button>
                  </div>
                ) : (
                  <div className="text-xs space-y-1">
                    <p className="text-loam-700/50 dark:text-parchment-200/40">Seller: {l.seller.full_name}</p>
                    <a href={`mailto:${l.seller.email}`} className="flex items-center gap-1.5 text-sensor-600 hover:underline"><LuMail size={13} /> {l.seller.email}</a>
                    {l.seller.phone && <a href={`tel:${l.seller.phone}`} className="flex items-center gap-1.5 text-sensor-600 hover:underline"><LuPhone size={13} /> {l.seller.phone}</a>}
                  </div>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <ListingFormModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        onSubmit={handleSubmit}
        initialData={editing}
      />
    </AppLayout>
  );
}
