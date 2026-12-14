import React, { useState } from 'react';
import { useAdminStore } from '../adminStore';

export const ChangePasswordView: React.FC = () => {
  const { currentUser, changePassword } = useAdminStore();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!currentUser) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation password do not match.');
      return;
    }

    const result = await changePassword(currentPassword, newPassword);
    if (result.success) {
      setSuccess('Your administrator password has been updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setError(result.error || 'Failed to update password');
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="pb-4 border-b border-neutral-800">
        <h1 className="text-xl font-bold tracking-tight text-white mb-1">
          Account Security & Password
        </h1>
        <p className="text-xs text-neutral-400">
          Update the credentials for your administrator account ({currentUser.email}).
        </p>
      </div>

      {error && (
        <div className="p-3.5 bg-red-950/40 border border-red-800 text-red-200 text-xs" style={{ borderRadius: 0 }}>
          {error}
        </div>
      )}

      {success && (
        <div className="p-3.5 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs" style={{ borderRadius: 0 }}>
          {success}
        </div>
      )}

      <div className="bg-[#0c1017] border border-neutral-800 p-6" style={{ borderRadius: 0 }}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
              Current Password
            </label>
            <input
              type="password"
              required
              placeholder="Enter your existing password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
              New Password
            </label>
            <input
              type="password"
              required
              placeholder="Enter new password (minimum 6 characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              placeholder="Re-enter new password to verify"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold uppercase tracking-wider px-5 py-2.5 border-0 cursor-pointer transition-colors"
              style={{ borderRadius: 0 }}
            >
              Update Password
            </button>
          </div>
        </form>
      </div>

      <div className="bg-[#080c14] border border-neutral-800/80 p-4 text-xs text-neutral-400 space-y-1.5" style={{ borderRadius: 0 }}>
        <div className="font-semibold text-neutral-200">Security Notice</div>
        <p className="m-0 leading-relaxed text-[11px]">
          Password changes take effect immediately across all sessions. If you forget your password, contact the Super Administrator at Tezpur University to issue a secure password reset.
        </p>
      </div>
    </div>
  );
};

export default ChangePasswordView;

