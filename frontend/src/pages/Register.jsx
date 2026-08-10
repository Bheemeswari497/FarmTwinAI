import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { LuLoaderCircle, LuMail, LuLock, LuUser, LuPhone, LuEye, LuEyeOff } from 'react-icons/lu';
import AuthLayout from '../components/AuthLayout';
import FloatingInput from '../components/FloatingInput';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const { register: registerUser } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const password = watch('password');
  const acceptedTerms = watch('accept_terms');

  const onSubmit = async (data) => {
    setServerError('');
    setLoading(true);
    try {
      await registerUser(data.full_name.trim(), data.email.trim(), data.password, data.phone?.trim());
      toast('Account created — welcome to FarmTwin AI!', 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const message = err.response?.data?.detail || 'Something went wrong. Please try again.';
      setServerError(message);
      toast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Start building a digital twin of your farm in minutes.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError && (
          <div className="text-sm text-alert-500 bg-alert-500/10 rounded-xl px-3 py-2">{serverError}</div>
        )}

        <FloatingInput
          id="full_name" label="Full Name" icon={LuUser}
          error={errors.full_name?.message}
          {...register('full_name', {
            required: 'Full name is required',
            minLength: { value: 2, message: 'Name must be at least 2 characters' }
          })}
        />

        <FloatingInput
          id="email" label="Email" icon={LuMail} type="email"
          error={errors.email?.message}
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Please enter a valid email address'
            }
          })}
        />

        <FloatingInput
          id="phone" label="Mobile Number" icon={LuPhone} type="tel"
          error={errors.phone?.message}
          {...register('phone', {
            required: 'Mobile number is required',
            pattern: {
              value: /^\+?[0-9]{10,15}$/,
              message: 'Please enter a valid 10-digit mobile number'
            }
          })}
        />

        <div>
          <FloatingInput
            id="password" label="Password" icon={LuLock}
            type={showPassword ? 'text' : 'password'}
            error={errors.password?.message}
            rightElement={
              <button type="button" onClick={() => setShowPassword((s) => !s)} tabIndex={-1}
                className="text-loam-700/40 dark:text-parchment-200/30 hover:text-sensor-500 transition-colors">
                {showPassword ? <LuEyeOff size={17} /> : <LuEye size={17} />}
              </button>
            }
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' }
            })}
          />
          <PasswordStrengthMeter password={password} />
        </div>

        <FloatingInput
          id="confirm_password" label="Confirm Password" icon={LuLock}
          type={showConfirm ? 'text' : 'password'}
          error={errors.confirm_password?.message}
          rightElement={
            <button type="button" onClick={() => setShowConfirm((s) => !s)} tabIndex={-1}
              className="text-loam-700/40 dark:text-parchment-200/30 hover:text-sensor-500 transition-colors">
              {showConfirm ? <LuEyeOff size={17} /> : <LuEye size={17} />}
            </button>
          }
          {...register('confirm_password', {
            required: 'Please confirm your password',
            validate: (v) => v === password || 'Passwords do not match',
          })}
        />

        <label className="flex items-start gap-2.5 text-sm text-loam-700/70 dark:text-parchment-200/60 cursor-pointer select-none">
          <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-loam-600/30 dark:border-white/20 text-chloro-500 focus:ring-sensor-500 accent-chloro-500"
            {...register('accept_terms', { required: true })} />
          <span>I agree to the Terms of Service and Privacy Policy</span>
        </label>
        {errors.accept_terms && <p className="text-xs text-alert-500 -mt-2">Please accept the terms to continue.</p>}

        <button type="submit" disabled={loading || !acceptedTerms} className="btn-primary w-full mt-2">
          {loading && <LuLoaderCircle className="animate-spin" size={16} />}
          {loading ? 'Creating account…' : 'Create Account'}
        </button>
      </form>

      <p className="text-sm text-loam-700/60 dark:text-parchment-200/50 mt-6 text-center">
        Already have an account? <Link to="/login" className="text-sensor-600 dark:text-sensor-400 font-medium hover:underline">Log in</Link>
      </p>
    </AuthLayout>
  );
}
