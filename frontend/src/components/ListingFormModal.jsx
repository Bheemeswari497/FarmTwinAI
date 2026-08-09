import { useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LuX, LuLoaderCircle } from 'react-icons/lu';

const CATEGORIES = ['Vegetables', 'Rice', 'Cotton', 'Fruits', 'Seeds'];

export default function ListingFormModal({ open, onClose, onSubmit, initialData }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) reset(initialData || { category: 'Vegetables', unit: 'kg' });
  }, [open, initialData, reset]);

  const submit = async (data) => {
    setLoading(true);
    try {
      await onSubmit({ ...data, price: parseFloat(data.price), quantity: data.quantity ? parseFloat(data.quantity) : null });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="glass-card bg-parchment-50 dark:bg-loam-900 w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-5">
                <h2 className="section-title">{initialData ? 'Edit listing' : 'New marketplace listing'}</h2>
                <button onClick={onClose}><LuX size={20} /></button>
              </div>
              <form onSubmit={handleSubmit(submit)} className="space-y-4">
                <div>
                  <label className="label-text">Title</label>
                  <input className="input-field" placeholder="Fresh Rice Grains" {...register('title', { required: 'Required' })} />
                  {errors.title && <p className="text-xs text-alert-500 mt-1">{errors.title.message}</p>}
                </div>
                <div>
                  <label className="label-text">Category</label>
                  <select className="input-field" {...register('category', { required: true })}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="label-text">Price (₹)</label>
                    <input type="number" step="0.01" className="input-field" {...register('price', { required: 'Required', min: 0 })} />
                    {errors.price && <p className="text-xs text-alert-500 mt-1">{errors.price.message}</p>}
                  </div>
                  <div>
                    <label className="label-text">Quantity</label>
                    <input type="number" step="0.1" className="input-field" {...register('quantity')} />
                  </div>
                  <div>
                    <label className="label-text">Unit</label>
                    <input className="input-field" placeholder="kg" {...register('unit')} />
                  </div>
                </div>
                <div>
                  <label className="label-text">Description</label>
                  <textarea rows={3} className="input-field" placeholder="Describe quality, harvest date, etc." {...register('description')} />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={loading} className="btn-primary flex-1">
                    {loading && <LuLoaderCircle className="animate-spin" size={16} />}
                    {initialData ? 'Save changes' : 'Publish listing'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
