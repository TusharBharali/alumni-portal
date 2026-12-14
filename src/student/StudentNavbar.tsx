import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useStudentStore, UpdateProfileInput } from './studentStore';
import Modal from '../admin/components/Modal';

export const StudentNavbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const location = useLocation();
  const { currentStudent, logout, updateProfile, updatePassword } = useStudentStore();

  // Modals
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  // Profile form state
  const [profileName, setProfileName] = useState(currentStudent?.fullName || '');
  const [profileEmail, setProfileEmail] = useState(currentStudent?.email || '');
  const [profileProgramme, setProfileProgramme] = useState(currentStudent?.programme || '');
  const [profileSemester, setProfileSemester] = useState(String(currentStudent?.currentSemester || ''));
  const [profileBatch, setProfileBatch] = useState(currentStudent?.batch || '');
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password form state
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passSuccess, setPassSuccess] = useState<string | null>(null);
  const [passError, setPassError] = useState<string | null>(null);

  // Nav links
  const navLinks = [
    { label: 'Home', path: '/student' },
    { label: 'About Us', path: '/student/about' },
    { label: 'Alumni Stories', path: '/student/stories' },
    { label: 'Events', path: '/student/events' },
    { label: 'Jobs', path: '/student/jobs' },
    { label: 'Mentors', path: '/student/mentorship' },
  ];

  const isActive = (path: string) => {
    if (path === '/student') return location.pathname === '/student';
    return location.pathname.startsWith(path);
  };

  const handleOpenProfileModal = () => {
    if (currentStudent) {
      setProfileName(currentStudent.fullName);
      setProfileEmail(currentStudent.email);
      setProfileProgramme(currentStudent.programme);
      setProfileSemester(String(currentStudent.currentSemester));
      setProfileBatch(currentStudent.batch);
    }
    setProfileSuccess(null);
    setProfileError(null);
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    setProfileModalOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);

    if (!profileName.trim() || !profileEmail.trim()) {
      setProfileError('Name and email cannot be empty.');
      return;
    }

    const input: UpdateProfileInput = {
      fullName: profileName.trim(),
      email: profileEmail.trim(),
      programme: profileProgramme.trim(),
      currentSemester: profileSemester.trim(),
      batch: profileBatch.trim(),
    };

    const res = await updateProfile(input);
    if (res.success) {
      setProfileSuccess('Profile updated successfully.');
      setTimeout(() => {
        setProfileModalOpen(false);
        setProfileSuccess(null);
      }, 1500);
    } else {
      setProfileError(res.error || 'Failed to update profile.');
    }
  };

  const handleOpenPasswordModal = () => {
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    setPassSuccess(null);
    setPassError(null);
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    setPasswordModalOpen(true);
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);
    setPassSuccess(null);

    if (newPass !== confirmPass) {
      setPassError('New passwords do not match.');
      return;
    }

    if (newPass.length < 6) {
      setPassError('New password must be at least 6 characters.');
      return;
    }

    const res = await updatePassword(currentPass, newPass);
    if (res.success) {
      setPassSuccess('Password changed successfully.');
      setTimeout(() => {
        setPasswordModalOpen(false);
        setPassSuccess(null);
      }, 1500);
    } else {
      setPassError(res.error || 'Failed to update password.');
    }
  };

  return (
    <>
      <header className="site-header">
        <div className="header-inner h-full flex items-center justify-between">
          <Link
            to="/student"
            className="flex items-center no-underline text-white"
            aria-label="Tezpur University Student Network home"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div className="brand-seal" aria-hidden="true">
              <img src="/tulogo.png" alt="Tezpur University Logo" className="w-full h-full object-contain" />
            </div>
            <div className="ml-3 hidden sm:block">
              <div className="text-[13px] tracking-[.18em] font-bold text-white leading-tight">TEZPUR UNIVERSITY</div>
              <div className="text-[10px] text-blue-400 tracking-[.14em] font-semibold">STUDENT PORTAL</div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            id="mainNav"
            className="desktop-nav hidden md:flex items-center gap-7 text-[14px] text-neutral-200"
            aria-label="Main navigation"
          >
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`transition-colors font-medium ${
                  isActive(link.path)
                    ? 'text-tuBlue font-semibold'
                    : 'text-neutral-200 hover:text-tuBlue'
                }`}
              >
                {link.label}
              </Link>
            ))}

            {/* Student Name Only with Hover Dropdown */}
            {currentStudent && (
              <div
                className="relative py-2 pl-3 border-l border-neutral-800"
                onMouseEnter={() => setDropdownOpen(true)}
                onMouseLeave={() => setDropdownOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-white hover:text-blue-400 transition-colors bg-transparent border-0 cursor-pointer p-0"
                  style={{ borderRadius: 0 }}
                  aria-haspopup="true"
                  aria-expanded={dropdownOpen}
                >
                  <span>{currentStudent.fullName}</span>
                  <span className="text-[10px] text-neutral-400 transition-transform">
                    {dropdownOpen ? '▲' : '▼'}
                  </span>
                </button>

                {/* Dropdown Menu on Hover */}
                {dropdownOpen && (
                  <div
                    className="absolute right-0 top-full pt-1.5 w-48 z-50"
                    onMouseEnter={() => setDropdownOpen(true)}
                    onMouseLeave={() => setDropdownOpen(false)}
                  >
                    <div
                      className="bg-[#0c1017] border border-neutral-800 shadow-2xl py-1"
                      style={{ borderRadius: 0 }}
                    >
                      <button
                        type="button"
                        onClick={handleOpenProfileModal}
                        className="w-full text-left px-4 py-2 text-xs text-neutral-300 hover:text-white hover:bg-[#121824] transition-colors cursor-pointer border-0 bg-transparent block"
                        style={{ borderRadius: 0 }}
                      >
                        Update Profile
                      </button>

                      <button
                        type="button"
                        onClick={handleOpenPasswordModal}
                        className="w-full text-left px-4 py-2 text-xs text-neutral-300 hover:text-white hover:bg-[#121824] transition-colors cursor-pointer border-0 bg-transparent block"
                        style={{ borderRadius: 0 }}
                      >
                        Update Password
                      </button>

                      <div className="border-t border-neutral-800 my-1"></div>

                      <Link
                        to="/"
                        onClick={() => setDropdownOpen(false)}
                        className="w-full text-left px-4 py-2 text-xs text-neutral-400 hover:text-white hover:bg-[#121824] transition-colors no-underline block"
                      >
                        Public Website &rarr;
                      </Link>

                      <div className="border-t border-neutral-800 my-1"></div>

                      <button
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false);
                          logout();
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-red-400 hover:text-red-300 hover:bg-red-950/30 transition-colors cursor-pointer border-0 bg-transparent block"
                        style={{ borderRadius: 0 }}
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </nav>

          {/* Mobile Menu Toggle Button */}
          <button
            className="menu-toggle md:hidden"
            id="menuToggle"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobileNav"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? 'CLOSE [X]' : 'MENU'}
          </button>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div
            id="mobileNav"
            className="md:hidden bg-[#0c0c0c] border-b border-neutral-800 px-6 py-4 flex flex-col gap-4 text-[15px] relative z-40"
          >
            {currentStudent && (
              <div className="p-3 bg-[#121824] border border-neutral-800 mb-1">
                <div className="text-sm font-bold text-white">{currentStudent.fullName}</div>
              </div>
            )}

            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`py-1 ${
                  isActive(link.path)
                    ? 'text-tuBlue font-semibold'
                    : 'text-neutral-200 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}

            {currentStudent && (
              <div className="pt-3 border-t border-neutral-800 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleOpenProfileModal}
                  className="w-full text-left py-2 px-3 text-xs font-semibold uppercase tracking-wider text-neutral-300 border border-neutral-700 hover:text-white bg-transparent cursor-pointer"
                  style={{ borderRadius: 0 }}
                >
                  Update Profile
                </button>
                <button
                  type="button"
                  onClick={handleOpenPasswordModal}
                  className="w-full text-left py-2 px-3 text-xs font-semibold uppercase tracking-wider text-neutral-300 border border-neutral-700 hover:text-white bg-transparent cursor-pointer"
                  style={{ borderRadius: 0 }}
                >
                  Update Password
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-left py-2 px-3 text-xs font-semibold uppercase tracking-wider text-red-400 border border-red-900/60 hover:text-red-300 bg-transparent cursor-pointer"
                  style={{ borderRadius: 0 }}
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* UPDATE PROFILE MODAL */}
      {currentStudent && (
        <Modal
          isOpen={profileModalOpen}
          onClose={() => setProfileModalOpen(false)}
          title="Update Student Profile"
        >
          <form onSubmit={handleSaveProfile} className="flex flex-col gap-3.5 text-xs">
            {profileError && (
              <div className="p-3 bg-red-950/60 border border-red-800 text-red-200">
                {profileError}
              </div>
            )}

            {profileSuccess && (
              <div className="p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-200">
                {profileSuccess}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                University Email *
              </label>
              <input
                type="email"
                required
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#101520] p-3 border border-neutral-800/80">
              <div>
                <span className="text-[10px] uppercase font-bold text-neutral-400 block mb-0.5">
                  Verified Academic Department
                </span>
                <span className="text-white font-medium text-xs">
                  {currentStudent.departmentName}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-neutral-400 block mb-0.5">
                  Verified Roll Number
                </span>
                <span className="text-blue-400 font-mono font-medium text-xs">
                  {currentStudent.rollNumber}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Programme / Degree
              </label>
              <input
                type="text"
                value={profileProgramme}
                onChange={(e) => setProfileProgramme(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                  Current Semester
                </label>
                <input
                  type="text"
                  value={profileSemester}
                  onChange={(e) => setProfileSemester(e.target.value)}
                  className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                  style={{ borderRadius: 0 }}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                  Batch
                </label>
                <input
                  type="text"
                  value={profileBatch}
                  onChange={(e) => setProfileBatch(e.target.value)}
                  className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                  style={{ borderRadius: 0 }}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-800 flex items-center justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="bg-transparent hover:bg-neutral-800 text-neutral-300 text-xs px-4 py-2 border border-neutral-700 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider px-5 py-2 border-0 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Save Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* UPDATE PASSWORD MODAL */}
      {currentStudent && (
        <Modal
          isOpen={passwordModalOpen}
          onClose={() => setPasswordModalOpen(false)}
          title="Update Account Password"
        >
          <form onSubmit={handleSavePassword} className="flex flex-col gap-3.5 text-xs">
            {passError && (
              <div className="p-3 bg-red-950/60 border border-red-800 text-red-200">
                {passError}
              </div>
            )}

            {passSuccess && (
              <div className="p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-200">
                {passSuccess}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Current Password *
              </label>
              <input
                type="password"
                required
                placeholder="Enter current password"
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                New Password *
              </label>
              <input
                type="password"
                required
                placeholder="At least 6 characters"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                placeholder="Re-enter new password"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div className="pt-3 border-t border-neutral-800 flex items-center justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="bg-transparent hover:bg-neutral-800 text-neutral-300 text-xs px-4 py-2 border border-neutral-700 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider px-5 py-2 border-0 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Update Password
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
};

export default StudentNavbar;
