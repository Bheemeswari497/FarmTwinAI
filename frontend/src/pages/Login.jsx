import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { LuLoaderCircle, LuMail, LuLock, LuPhone, LuKeyRound, LuEye, LuEyeOff, LuArrowLeft, LuRefreshCw } from 'react-icons/lu';
import AuthLayout from '../components/AuthLayout';
import FloatingInput from '../components/FloatingInput';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { auth, isFirebaseConfigured, getMissingFirebaseVars } from '../lib/firebase';

export default function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { login, loginWithPhone } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // Mode: 'email' or 'phone'
  const [loginMode, setLoginMode] = useState('email');

  // Common UI State
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Phone OTP State
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const timerRef = useRef(null);

  // Clean up timer and reCAPTCHA on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (window.recaptchaVerifier) {
        try {
          window.recaptchaVerifier.clear();
        } catch (_) {}
        window.recaptchaVerifier = null;
      }
    };
  }, []);

  // Countdown timer handler
  const startCountdown = (seconds = 30) => {
    setCountdown(seconds);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Setup reCAPTCHA safely
  const getOrCreateRecaptcha = () => {
    if (!auth) {
      throw new Error('Firebase Auth is not initialized. Check your environment variables.');
    }
    if (window.recaptchaVerifier) {
      try {
        window.recaptchaVerifier.clear();
      } catch (e) {
        // ignore clear error
      }
      window.recaptchaVerifier = null;
    }
    const container = document.getElementById('recaptcha-container');
    if (!container) {
      throw new Error('reCAPTCHA container missing in DOM.');
    }
    window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      size: 'invisible',
      callback: () => {
        // reCAPTCHA solved
      },
      'expired-callback': () => {
        toast('reCAPTCHA expired. Please try sending OTP again.', 'error');
      },
    });
    return window.recaptchaVerifier;
  };

  // Handle Email Login submit
  const onEmailSubmit = async (data) => {
    setServerError('');
    setLoading(true);
    try {
      await login(data.email.trim(), data.password);
      toast('Welcome back!', 'success');
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      const message = err.response?.data?.detail || 'Invalid email or password.';
      setServerError(message);
      toast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Format phone number to E.164 (+91 format for India or standard international)
  const formatPhoneNumber = (phone) => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `+91${cleaned}`;
    }
    if (phone.startsWith('+')) {
      return phone;
    }
    return `+${cleaned}`;
  };

  // Handle Send OTP
  const handleSendOtp = async (e) => {
    e?.preventDefault();
    setServerError('');

    if (!isFirebaseConfigured || !auth) {
      const missing = getMissingFirebaseVars();
      const msg = `Firebase is not configured. Missing: ${missing.join(', ')}`;
      setServerError(msg);
      toast(msg, 'error');
      return;
    }

    const cleanDigits = phoneNumber.replace(/\D/g, '');
    if (cleanDigits.length < 10) {
      setServerError('Please enter a valid 10-digit mobile number.');
      return;
    }

    const formattedPhone = formatPhoneNumber(phoneNumber);
    setSendingOtp(true);

    try {
      const appVerifier = getOrCreateRecaptcha();
      const confirmation = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
      setConfirmationResult(confirmation);
      setOtpSent(true);
      startCountdown(30);
      toast(`OTP sent to ${formattedPhone}`, 'success');
    } catch (err) {
      console.error('Firebase Send OTP Error:', err);
      if (window.recaptchaVerifier) {
        try {
          window.recaptchaVerifier.clear();
        } catch (_) {}
        window.recaptchaVerifier = null;
      }
      let friendlyMsg = 'Failed to send OTP. Please try again.';
      if (err.code === 'auth/operation-not-allowed') {
        if (err.message?.includes('region') || err.message?.includes('SMS unable to be sent until this region enabled')) {
          friendlyMsg = 'SMS sending is not enabled for region (+91) in Firebase Console. Please enable India (+91) under Firebase Console → Authentication → Settings → SMS Region Policy.';
        } else {
          friendlyMsg = 'Phone Authentication operation is not allowed by Firebase project settings. Please check Sign-in method & SMS Region Policy in Firebase Console.';
        }
      } else if (err.code === 'auth/app-not-authorized' || err.code === 'auth/unauthorized-domain' || err.message?.includes('authorized domain') || err.message?.includes('domain')) {
        friendlyMsg = 'Domain farm-twin-ai.vercel.app is not authorized in Firebase Console. Please add it under Authentication → Settings → Authorized domains.';
      } else if (err.code === 'auth/invalid-phone-number' || err.code === 'auth/missing-phone-number') {
        friendlyMsg = 'Invalid phone number format. Please check your 10-digit mobile number.';
      } else if (err.code === 'auth/too-many-requests') {
        friendlyMsg = 'Too many OTP requests. Please wait a few minutes and try again.';
      } else if (err.code === 'auth/captcha-check-failed') {
        friendlyMsg = 'reCAPTCHA verification failed. Please refresh and try again.';
      } else if (err.code === 'auth/quota-exceeded') {
        friendlyMsg = 'SMS quota exceeded for this Firebase project. Please try again later.';
      } else if (err.code === 'auth/network-request-failed') {
        friendlyMsg = 'Network error. Please check your internet connection and try again.';
      } else if (err.code === 'auth/api-key-not-valid' || err.code === 'auth/invalid-api-key' || err.message?.includes('api-key-not-valid')) {
        friendlyMsg = 'Firebase API Key is invalid. Please update VITE_FIREBASE_API_KEY in environment variables.';
      } else if (err.message) {
        friendlyMsg = err.message;
      }
      setServerError(friendlyMsg);
      toast(friendlyMsg, 'error');
    } finally {
      setSendingOtp(false);
    }
  };

  // Handle Verify OTP
  const handleVerifyOtp = async (e) => {
    e?.preventDefault();
    setServerError('');

    if (!otpCode || otpCode.trim().length < 6) {
      setServerError('Please enter the 6-digit OTP code.');
      return;
    }

    if (!confirmationResult) {
      setServerError('Session expired. Please request a new OTP.');
      return;
    }

    setVerifyingOtp(true);
    try {
      const userCredential = await confirmationResult.confirm(otpCode.trim());
      const idToken = await userCredential.user.getIdToken(true);
      const formattedPhone = formatPhoneNumber(phoneNumber);
      await loginWithPhone(idToken, formattedPhone);
      toast('Welcome back!', 'success');
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      console.error('Verify OTP Error:', err);
      let friendlyMsg = 'Invalid OTP. Please check and try again.';
      if (err.code === 'auth/invalid-verification-code') {
        friendlyMsg = 'Incorrect OTP code. Please enter the valid 6-digit code.';
      } else if (err.code === 'auth/missing-verification-code') {
        friendlyMsg = 'Please enter the 6-digit verification code.';
      } else if (err.code === 'auth/code-expired') {
        friendlyMsg = 'OTP has expired. Click "Resend OTP" to request a new verification code.';
      } else if (err.code === 'auth/network-request-failed') {
        friendlyMsg = 'Network error during OTP verification. Please check your internet connection.';
      } else if (err.response?.data?.detail) {
        friendlyMsg = err.response.data.detail;
      }
      setServerError(friendlyMsg);
      toast(friendlyMsg, 'error');
    } finally {
      setVerifyingOtp(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to access your digital farm dashboard.">
      {/* Login Mode Toggle Tabs */}
      <div className="flex bg-black/5 dark:bg-white/5 p-1 rounded-xl mb-5">
        <button
          type="button"
          onClick={() => {
            setLoginMode('email');
            setServerError('');
          }}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
            loginMode === 'email'
              ? 'bg-white dark:bg-loam-800 shadow text-chloro-500 font-semibold'
              : 'text-loam-700/60 dark:text-parchment-200/50 hover:text-loam-900 dark:hover:text-parchment-100'
          }`}
        >
          Email Login
        </button>
        <button
          type="button"
          onClick={() => {
            setLoginMode('phone');
            setServerError('');
          }}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
            loginMode === 'phone'
              ? 'bg-white dark:bg-loam-800 shadow text-chloro-500 font-semibold'
              : 'text-loam-700/60 dark:text-parchment-200/50 hover:text-loam-900 dark:hover:text-parchment-100'
          }`}
        >
          Login with Phone
        </button>
      </div>

      {serverError && (
        <div className="text-sm text-alert-500 bg-alert-500/10 rounded-xl px-3 py-2.5 mb-4">
          {serverError}
        </div>
      )}

      {/* Hidden reCAPTCHA container */}
      <div id="recaptcha-container"></div>

      {/* Mode 1: Email + Password Login */}
      {loginMode === 'email' && (
        <form onSubmit={handleSubmit(onEmailSubmit)} className="space-y-4" noValidate>
          <FloatingInput
            id="email" label="Email" icon={LuMail} type="email"
            error={errors.email?.message}
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address'
              }
            })}
          />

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
            {...register('password', { required: 'Password is required' })}
          />

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-loam-700/70 dark:text-parchment-200/60 cursor-pointer select-none">
              <input type="checkbox" defaultChecked className="h-4 w-4 rounded border-loam-600/30 dark:border-white/20 text-chloro-500 focus:ring-sensor-500 accent-chloro-500" />
              Remember me
            </label>
            <Link to="/forgot-password" className="text-sensor-600 dark:text-sensor-400 hover:underline">Forgot password?</Link>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
            {loading && <LuLoaderCircle className="animate-spin" size={16} />}
            {loading ? 'Logging in…' : 'Log in'}
          </button>
        </form>
      )}

      {/* Mode 2: Phone OTP Login */}
      {loginMode === 'phone' && (
        <div className="space-y-4">
          {!otpSent ? (
            /* Step 1: Phone Number Input */
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs text-loam-700/70 dark:text-parchment-200/60 font-medium mb-1.5">
                  Phone Number
                </label>
                <div className="flex items-center gap-2">
                  <div className="px-3 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 text-sm font-mono font-medium text-loam-700 dark:text-parchment-100">
                    +91
                  </div>
                  <div className="flex-1 relative">
                    <input
                      type="tel"
                      placeholder="9876543210"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      maxLength={10}
                      className="w-full px-3.5 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 text-sm focus:outline-none focus:ring-2 focus:ring-sensor-500/50 font-mono tracking-wider"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-loam-700/50 dark:text-parchment-200/40 mt-1">
                  We'll send a 6-digit OTP to verify your mobile number.
                </p>
              </div>

              <button
                type="submit"
                disabled={sendingOtp || phoneNumber.replace(/\D/g, '').length < 10}
                className="btn-primary w-full mt-2"
              >
                {sendingOtp && <LuLoaderCircle className="animate-spin" size={16} />}
                {sendingOtp ? 'Sending OTP…' : 'Send OTP'}
              </button>
            </form>
          ) : (
            /* Step 2: OTP Verification Input */
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-loam-700/70 dark:text-parchment-200/60">
                  OTP sent to <span className="font-mono font-semibold text-loam-900 dark:text-parchment-100">{formatPhoneNumber(phoneNumber)}</span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtpCode('');
                    setServerError('');
                  }}
                  className="text-xs text-sensor-600 dark:text-sensor-400 hover:underline flex items-center gap-1"
                >
                  <LuArrowLeft size={12} /> Change number
                </button>
              </div>

              <div>
                <label className="block text-xs text-loam-700/70 dark:text-parchment-200/60 font-medium mb-1.5">
                  Enter 6-Digit OTP
                </label>
                <div className="relative">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="• • • • • •"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-center tracking-[0.5em] font-mono text-lg py-3 rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-sensor-500/50"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={verifyingOtp || otpCode.length < 6}
                className="btn-primary w-full"
              >
                {verifyingOtp && <LuLoaderCircle className="animate-spin" size={16} />}
                {verifyingOtp ? 'Verifying OTP…' : 'Verify OTP'}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-loam-700/50 dark:text-parchment-200/40">
                  Didn't receive code?
                </span>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={countdown > 0 || sendingOtp}
                  className={`font-medium flex items-center gap-1 ${
                    countdown > 0 || sendingOtp
                      ? 'text-loam-700/40 dark:text-parchment-200/30 cursor-not-allowed'
                      : 'text-sensor-600 dark:text-sensor-400 hover:underline'
                  }`}
                >
                  <LuRefreshCw size={12} className={sendingOtp ? 'animate-spin' : ''} />
                  {countdown > 0 ? `Resend OTP (${countdown}s)` : 'Resend OTP'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <p className="text-sm text-loam-700/60 dark:text-parchment-200/50 mt-6 text-center">
        New to FarmTwin? <Link to="/register" className="text-sensor-600 dark:text-sensor-400 font-medium hover:underline">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
