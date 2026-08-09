import { useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LuX, LuLoaderCircle } from 'react-icons/lu';

const SOIL_TYPES = ['Loamy', 'Sandy', 'Clay', 'Silty', 'Peaty', 'Black soil', 'Red soil'];
const IRRIGATION_METHODS = ['Drip', 'Sprinkler', 'Flood', 'Rain-fed', 'Manual'];

export default function FarmFormModal({ open, onClose, onSubmit, initialData }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      reset(
        initialData
          ? { ...initialData, sowing_date: initialData.sowing_date?.slice(0, 10) }
          : { soil_type: 'Loamy', irrigation_method: 'Drip' }
      );
    }
  }, [open, initialData, reset]);

  const submit = async (data) => {
    setLoading(true);
    try {
      await onSubmit({
        ...data,
        area_acres: parseFloat(data.area_acres),
        latitude: data.latitude !== '' && data.latitude != null ? parseFloat(data.latitude) : null,
        longitude: data.longitude !== '' && data.longitude != null ? parseFloat(data.longitude) : null,
      });
      onClose();
    } catch {
      // Parent already surfaces a toast; keep the modal open so the user can retry.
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
                <h2 className="section-title">{initialData ? 'Edit farm' : 'Add a new farm'}</h2>
                <button onClick={onClose}><LuX size={20} /></button>
              </div>
              <form onSubmit={handleSubmit(submit)} className="space-y-4">
                <div>
                  <label className="label-text">Farm name</label>
                  <input className="input-field" placeholder="Green Valley Farm" {...register('name', { required: 'Required' })} />
                  {errors.name && <p className="text-xs text-alert-500 mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="label-text">Location</label>
                  <input className="input-field" placeholder="Guntur, Andhra Pradesh" {...register('location', { required: 'Required' })} />
                  {errors.location && <p className="text-xs text-alert-500 mt-1">{errors.location.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-text">Area (acres)</label>
                    <input type="number" step="0.1" className="input-field" placeholder="5.5"
                      {...register('area_acres', { required: 'Required', min: { value: 0.1, message: 'Must be positive' } })} />
                    {errors.area_acres && <p className="text-xs text-alert-500 mt-1">{errors.area_acres.message}</p>}
                  </div>
                  <div>
                    <label className="label-text">Crop</label>
                    <input className="input-field" placeholder="Rice" {...register('crop', { required: 'Required' })} />
                    {errors.crop && <p className="text-xs text-alert-500 mt-1">{errors.crop.message}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-text">Soil type</label>
                    <select className="input-field" {...register('soil_type', { required: true })}>
                      {SOIL_TYPES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label-text">Irrigation method</label>
                    <select className="input-field" {...register('irrigation_method', { required: true })}>
                      {IRRIGATION_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label-text">Sowing date</label>
                  <input type="date" className="input-field" {...register('sowing_date')} />
                </div>
                <div>
                  <label className="label-text">Coordinates <span className="normal-case text-loam-700/40 dark:text-parchment-200/30">(optional — enables the Weather module)</span></label>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" step="any" className="input-field" placeholder="Latitude e.g. 16.5062" {...register('latitude')} />
                    <input type="number" step="any" className="input-field" placeholder="Longitude e.g. 80.6480" {...register('longitude')} />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={loading} className="btn-primary flex-1">
                    {loading && <LuLoaderCircle className="animate-spin" size={16} />}
                    {initialData ? 'Save changes' : 'Create farm'}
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
