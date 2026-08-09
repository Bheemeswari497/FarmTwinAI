import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LuLoaderCircle, LuMail, LuCircleCheck } from 'react-icons/lu';
import AuthLayout from '../components/AuthLayout';
import FloatingInput from '../components/FloatingInput';
import { useToast } from '../context/ToastContext';
import { forgotPassword } from '../api/authService';

export default function ForgotPassword() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState('');
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await forgotPassword(data.email);
      setSent(true);
      toast('Reset link sent — check your email.', 'success');
      // This starter app has no email provider wired up yet, so the reset
      // token is surfaced here for local testing only. Remove this in
      // production once real emails are sending.
      if (res.dev_reset_token) setDevToken(res.dev_reset_token);
    } catch (err) {
      toast(err.response?.data?.detail || 'Something went wrong. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Reset your password" subtitle="Enter your email and we'll send you a reset link.">
      {sent ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, type: 'spring' }}
          className="space-y-4 text-center py-2"
        >
          <motion.div
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.15, type: 'spring', stiffness: 200 }}
            className="mx-auto h-16 w-16 rounded-full bg-chloro-500/15 flex items-center justify-center text-chloro-500"
          >
            <LuCircleCheck size={32} />
          </motion.div>
          <div>
            <p className="font-medium">Check your inbox</p>
            <p className="text-sm text-loam-700/60 dark:text-parchment-200/50 mt-1">
              If that email exists, a reset link has been sent.
            </p>
          </div>
          {devToken && (
            <div className="text-xs bg-clay-500/10 text-clay-500 rounded-xl px-3 py-3 break-all text-left">
              <p className="font-semibold mb-1">Dev mode — no email provider configured:</p>
              <button className="underline" onClick={() => navigate(`/reset-password?token=${devToken}`)}>
                Click here to continue the reset flow →
              </button>
            </div>
          )}
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FloatingInput
            id="email" label="Email" icon={LuMail} type="email"
            error={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />
          <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
            {loading && <LuLoaderCircle className="animate-spin" size={16} />}
            {loading ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}
      <p className="text-sm text-loam-700/60 dark:text-parchment-200/50 mt-6 text-center">
        <Link to="/login" className="text-sensor-600 dark:text-sensor-400 font-medium hover:underline">Back to log in</Link>
      </p>
    </AuthLayout>
  );
}
