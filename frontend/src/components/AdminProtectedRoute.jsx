import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LuShieldAlert } from 'react-icons/lu';

export default function AdminProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-loam-950 text-parchment-100">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-sensor-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-loam-400">Verifying security credentials…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-loam-950 p-4">
        <div className="max-w-md w-full bg-loam-900 border border-alert-500/20 rounded-2xl p-6 text-center shadow-xl space-y-4">
          <div className="w-14 h-14 rounded-full bg-alert-500/10 text-alert-500 flex items-center justify-center mx-auto">
            <LuShieldAlert size={32} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-parchment-100">Access Denied</h2>
            <p className="text-sm text-loam-400 mt-1">
              You do not have administrative privileges to access this page. Backend security rules restrict this section to authorized Administrators.
            </p>
          </div>
          <a
            href="/dashboard"
            className="inline-block px-5 py-2.5 rounded-xl bg-sensor-500 text-loam-950 font-semibold text-sm hover:bg-sensor-400 transition-colors"
          >
            Return to Dashboard
          </a>
        </div>
      </div>
    );
  }

  return children;
}
