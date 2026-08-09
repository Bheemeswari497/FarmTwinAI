import { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout';
import { listAdminPredictions } from '../../api/adminService';
import { useToast } from '../../context/ToastContext';
import { LuBug, LuLoaderCircle } from 'react-icons/lu';

export default function AdminPredictions() {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    listAdminPredictions()
      .then((data) => setPredictions(data))
      .catch(() => toast('Failed to load disease predictions', 'error'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout title="Disease Prediction Monitoring" subtitle="Audit platform-wide AI crop disease detections and confidence scores.">
      <div className="space-y-4">
        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <LuLoaderCircle className="animate-spin text-sensor-500" size={28} />
            </div>
          ) : predictions.length === 0 ? (
            <div className="text-center py-12 text-loam-400 text-sm">
              No disease prediction logs recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/5 text-loam-400 font-semibold border-b border-white/5">
                  <tr>
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Detected Disease</th>
                    <th className="py-3 px-4">Confidence</th>
                    <th className="py-3 px-4">Severity</th>
                    <th className="py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-parchment-200">
                  {predictions.map((p) => (
                    <tr key={p.id} className="hover:bg-white/[0.02]">
                      <td className="py-3 px-4 font-mono text-loam-400">#{p.id}</td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-parchment-100">{p.user_name}</p>
                        <p className="text-loam-400 text-[11px]">{p.user_email}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-parchment-100">{p.disease_name}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded bg-sensor-500/10 text-sensor-400 font-mono font-semibold">
                          {(p.confidence * 100).toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          p.severity?.toLowerCase() === 'high' ? 'bg-red-500/20 text-red-300' :
                          p.severity?.toLowerCase() === 'medium' ? 'bg-amber-500/20 text-amber-300' :
                          'bg-chloro-500/20 text-chloro-300'
                        }`}>
                          {p.severity || 'Moderate'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-loam-400 font-mono">
                        {p.created_at ? p.created_at.slice(0, 10) : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
