import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { LuLoaderCircle, LuMoon, LuSun } from 'react-icons/lu';
import AppLayout from '../components/AppLayout';
import GlassCard from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { updateMe, changePassword } from '../api/authService';

export default function Profile() {
  const { user, updateUserLocal } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const profileForm = useForm({ defaultValues: { full_name: user?.full_name, phone: user?.phone || '' } });
  const passwordForm = useForm();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordErr, setPasswordErr] = useState('');

  const onSaveProfile = async (data) => {
    setSavingProfile(true);
    setProfileMsg('');
    try {
      const updated = await updateMe(data);
      updateUserLocal(updated);
      setProfileMsg('Profile updated.');
    } finally {
      setSavingProfile(false);
    }
  };

  const onChangePassword = async (data) => {
    setPasswordErr('');
    setPasswordMsg('');
    setSavingPassword(true);
    try {
      await changePassword({ current_password: data.current_password, new_password: data.new_password });
      setPasswordMsg('Password changed successfully.');
      passwordForm.reset();
    } catch (err) {
      setPasswordErr(err.response?.data?.detail || 'Could not change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <AppLayout title="Profile" subtitle="Manage your account and preferences.">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard>
          <p className="section-title mb-4">Account details</p>
          <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
            <div>
              <label className="label-text">Full name</label>
              <input className="input-field" {...profileForm.register('full_name', { required: true })} />
            </div>
            <div>
              <label className="label-text">Email</label>
              <input className="input-field opacity-60" value={user?.email} disabled />
            </div>
            <div>
              <label className="label-text">Phone</label>
              <input className="input-field" placeholder="+91 98765 43210" {...profileForm.register('phone')} />
            </div>
            {profileMsg && <p className="text-sm text-chloro-500">{profileMsg}</p>}
            <button type="submit" disabled={savingProfile} className="btn-primary">
              {savingProfile && <LuLoaderCircle className="animate-spin" size={16} />} Save changes
            </button>
          </form>
        </GlassCard>

        <GlassCard>
          <p className="section-title mb-4">Change password</p>
          <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-4">
            <div>
              <label className="label-text">Current password</label>
              <input type="password" className="input-field" {...passwordForm.register('current_password', { required: true })} />
            </div>
            <div>
              <label className="label-text">New password</label>
              <input type="password" className="input-field" {...passwordForm.register('new_password', { required: true, minLength: 8 })} />
            </div>
            {passwordErr && <p className="text-sm text-alert-500">{passwordErr}</p>}
            {passwordMsg && <p className="text-sm text-chloro-500">{passwordMsg}</p>}
            <button type="submit" disabled={savingPassword} className="btn-primary">
              {savingPassword && <LuLoaderCircle className="animate-spin" size={16} />} Update password
            </button>
          </form>
        </GlassCard>

        <GlassCard>
          <p className="section-title mb-4">Preferences</p>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Appearance</p>
              <p className="text-xs text-loam-700/50 dark:text-parchment-200/40">Switch between light and dark mode.</p>
            </div>
            <button onClick={toggleTheme} className="btn-secondary !px-4">
              {theme === 'dark' ? <LuSun size={16} /> : <LuMoon size={16} />}
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
          </div>
        </GlassCard>
      </div>
    </AppLayout>
  );
}
