import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LuLoaderCircle, LuLock, LuEye, LuEyeOff, LuCircleCheck } from 'react-icons/lu';
import AuthLayout from '../components/AuthLayout';
import FloatingInput from '../components/FloatingInput';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';
import { useToast } from '../context/ToastContext';
import { resetPassword } from '../api/authService';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();
  const password = watch('new_password');

  const onSubmit = async (data) => {
    setError('');
    setLoading(true);
    try {
      await resetPassword(token, data.new_password);
      setDone(true);
      toast('Password updated successfully.', 'success');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      const message = err.response?.data?.detail || 'This reset link is invalid or has expired.';
      setError(message);
      toast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a strong password for your account.">
      {done ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, type: 'spring' }}
          className="space-y-3 text-center py-2"
        >
          <motion.div
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.15, type: 'spring', stiffness: 200 }}
            className="mx-auto h-16 w-16 rounded-full bg-chloro-500/15 flex items-center justify-center text-chloro-500"
          >
            <LuCircleCheck size={32} />
          </motion.div>
          <p className="font-medium">Password updated</p>
          <p className="text-sm text-loam-700/60 dark:text-parchment-200/50">Redirecting to log in…</p>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {error && <div className="text-sm text-alert-500 bg-alert-500/10 rounded-xl px-3 py-2">{error}</div>}
          {!token && (
            <div className="text-sm text-clay-500 bg-clay-500/10 rounded-xl px-3 py-2">
              No reset token found in the URL. Please use the link from your email.
            </div>
          )}
          <div>
            <FloatingInput
              id="new_password" label="New password" icon={LuLock}
              type={showPassword ? 'text' : 'password'}
              error={errors.new_password?.message}
              rightElement={
                <button type="button" onClick={() => setShowPassword((s) => !s)} tabIndex={-1}
                  className="text-loam-700/40 dark:text-parchment-200/30 hover:text-sensor-500 transition-colors">
                  {showPassword ? <LuEyeOff size={17} /> : <LuEye size={17} />}
                </button>
              }
              {...register('new_password', { required: 'Password is required', minLength: { value: 8, message: 'Must be at least 8 characters' } })}
            />
            <PasswordStrengthMeter password={password} />
          </div>
          <FloatingInput
            id="confirm" label="Confirm password" icon={LuLock}
            type={showConfirm ? 'text' : 'password'}
            error={errors.confirm?.message}
            rightElement={
              <button type="button" onClick={() => setShowConfirm((s) => !s)} tabIndex={-1}
                className="text-loam-700/40 dark:text-parchment-200/30 hover:text-sensor-500 transition-colors">
                {showConfirm ? <LuEyeOff size={17} /> : <LuEye size={17} />}
              </button>
            }
            {...register('confirm', { validate: (v) => v === password || 'Passwords do not match' })}
          />
          <button type="submit" disabled={loading || !token} className="btn-primary w-full mt-2">
            {loading && <LuLoaderCircle className="animate-spin" size={16} />}
            {loading ? 'Resetting…' : 'Reset password'}
          </button>
        </form>
      )}
      <p className="text-sm text-loam-700/60 dark:text-parchment-200/50 mt-6 text-center">
        <Link to="/login" className="text-sensor-600 dark:text-sensor-400 font-medium hover:underline">Back to log in</Link>
      </p>
    </AuthLayout>
  );
}
