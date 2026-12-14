import React, { useState } from 'react';
import { useAlumniStore } from '../alumniStore';

export const AlumniProfileView: React.FC = () => {
  const { currentAlumni, updateProfile, changePassword } = useAlumniStore();

  // Profile Form States
  const [fullName, setFullName] = useState(currentAlumni?.fullName || '');
  const [phone, setPhone] = useState(currentAlumni?.phone || '');
  const [currentDesignation, setCurrentDesignation] = useState(currentAlumni?.currentDesignation || '');
  const [currentOrganization, setCurrentOrganization] = useState(currentAlumni?.currentOrganization || '');
  const [city, setCity] = useState(currentAlumni?.city || '');
  const [country, setCountry] = useState(currentAlumni?.country || 'India');
  const [linkedIn, setLinkedIn] = useState(currentAlumni?.linkedIn || '');
  const [github, setGithub] = useState(currentAlumni?.github || '');
  const [bio, setBio] = useState(currentAlumni?.bio || '');
  const [skillsStr, setSkillsStr] = useState((currentAlumni?.skills || []).join(', '));
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Password Form States
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState<string | null>(null);
  const [passSuccess, setPassSuccess] = useState<string | null>(null);

  if (!currentAlumni) return null;

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const skills = skillsStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await updateProfile({
      fullName,
      phone,
      currentDesignation,
      currentOrganization,
      city,
      country,
      linkedIn,
      github,
      bio,
      skills,
    });

    if (res.success) {
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 2400);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);
    setPassSuccess(null);

    if (newPass.length < 6) {
      setPassError('New password must be at least 6 characters long.');
      return;
    }

    if (newPass !== confirmPass) {
      setPassError('New password and confirmation do not match.');
      return;
    }

    const result = await changePassword(currentPass, newPass);
    if (result.success) {
      setPassSuccess('Dashboard password updated successfully.');
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
    } else {
      setPassError(result.error || 'Failed to update password');
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-neutral-800">
        <h1 className="text-xl font-bold tracking-tight text-white mb-1">
          Alumni Profile &amp; Account Settings
        </h1>
        <p className="text-xs text-neutral-400">
          Update your public profile, career details, contact information, and dashboard credentials.
        </p>
      </div>

      {profileSuccess && (
        <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs" style={{ borderRadius: 0 }}>
          Your profile information has been saved successfully.
        </div>
      )}

      {/* Main Profile Form */}
      <div className="bg-[#0c1017] border border-neutral-800 p-6 space-y-4" style={{ borderRadius: 0 }}>
        <div className="border-b border-neutral-800 pb-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">
            Professional Profile
          </h2>
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
          {/* Read only Academic Record Info */}
          <div className="p-3 bg-[#080b11] border border-neutral-800 grid grid-cols-1 sm:grid-cols-3 gap-3" style={{ borderRadius: 0 }}>
            <div>
              <span className="text-[10px] uppercase font-bold text-neutral-500 block">Department</span>
              <span className="text-white font-medium">{currentAlumni.departmentName}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-neutral-500 block">Degree &amp; Batch</span>
              <span className="text-white font-medium">{currentAlumni.programme} ({currentAlumni.batch})</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-neutral-500 block">Alumni Dashboard ID</span>
              <span className="font-mono text-emerald-400">{currentAlumni.dashboardId || 'TU-ALUM-VERIFIED'}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Email Address (Permanent)
              </label>
              <input
                type="email"
                disabled
                value={currentAlumni.email}
                className="w-full bg-[#080b11] border border-neutral-800 text-neutral-400 px-3 py-2 text-xs cursor-not-allowed"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Current Role / Designation *
              </label>
              <input
                type="text"
                required
                value={currentDesignation}
                onChange={(e) => setCurrentDesignation(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Company / Organization *
              </label>
              <input
                type="text"
                required
                value={currentOrganization}
                onChange={(e) => setCurrentOrganization(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                City *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Country *
              </label>
              <input
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Contact Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                LinkedIn Profile URL
              </label>
              <input
                type="url"
                value={linkedIn}
                onChange={(e) => setLinkedIn(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                GitHub / Portfolio URL
              </label>
              <input
                type="url"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Professional Bio &amp; Summary
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Skills &amp; Technologies (Comma Separated)
            </label>
            <input
              type="text"
              value={skillsStr}
              onChange={(e) => setSkillsStr(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs uppercase tracking-wider px-5 py-2.5 border-0 cursor-pointer transition-colors"
              style={{ borderRadius: 0 }}
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>

      {/* Password Change Box */}
      <div className="bg-[#0c1017] border border-neutral-800 p-6 space-y-4" style={{ borderRadius: 0 }}>
        <div className="border-b border-neutral-800 pb-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">
            Change Dashboard Password
          </h2>
          <p className="text-[11px] text-neutral-400 mt-0.5">
            Keep your account secure with a strong password.
          </p>
        </div>

        {passError && (
          <div className="p-3 bg-red-950/40 border border-red-800 text-red-200 text-xs" style={{ borderRadius: 0 }}>
            {passError}
          </div>
        )}

        {passSuccess && (
          <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs" style={{ borderRadius: 0 }}>
            {passSuccess}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs max-w-md">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              placeholder="Enter current password"
              value={currentPass}
              onChange={(e) => setCurrentPass(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              New Password (min 6 characters)
            </label>
            <input
              type="password"
              required
              placeholder="Enter new password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              placeholder="Confirm new password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs uppercase tracking-wider px-5 py-2.5 border-0 cursor-pointer transition-colors"
            style={{ borderRadius: 0 }}
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default AlumniProfileView;

