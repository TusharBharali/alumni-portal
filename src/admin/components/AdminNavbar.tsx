import React from 'react';
import { Link } from 'react-router-dom';
import { useAdminStore } from '../adminStore';

export const AdminNavbar: React.FC = () => {
  const { currentUser, logout } = useAdminStore();

  if (!currentUser) return null;

  const isSuper = currentUser.role === 'SUPER_ADMIN';

  return (
    <header className="bg-[#080b11] border-b border-neutral-800 text-white px-6 py-3.5 flex items-center justify-between flex-shrink-0 z-40">
      {/* Brand & Portal Title */}
      <div className="flex items-center gap-4">
        <div className="w-9 h-9 flex-shrink-0">
          <img src="/tulogo.png" alt="Tezpur University" className="w-full h-full object-contain" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm tracking-wide text-white uppercase">
              Tezpur University
            </span>
            <span className="text-xs text-neutral-500">|</span>
            <span className="text-xs text-neutral-300 font-medium">Alumni Administration Portal</span>
          </div>
          <div className="text-[11px] text-neutral-400">
            {isSuper ? (
              <span className="text-amber-400 font-semibold tracking-wider uppercase">
                Universal Super Administrator Console
              </span>
            ) : (
              <span className="text-blue-400 font-medium">
                {currentUser.departmentName} &middot; {currentUser.schoolName}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right controls: Role Badge, User Info, Sign Out */}
      <div className="flex items-center gap-5">
        {/* Role Badge */}
        <div
          className={`px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
            isSuper
              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
              : 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
          }`}
          style={{ borderRadius: 0 }}
        >
          {isSuper ? 'Super Administrator' : 'Department Administrator'}
        </div>

        {/* User Identity Info */}
        <div className="hidden sm:flex flex-col text-right">
          <span className="text-xs font-semibold text-white">{currentUser.name}</span>
          <span className="text-[11px] text-neutral-400">{currentUser.email}</span>
        </div>

        {/* Public Website Link */}
        <div className="hidden lg:flex items-center gap-2">
          <Link
            to="/"
            className="bg-[#121824] hover:bg-[#1a2333] text-neutral-300 text-xs font-semibold uppercase tracking-wider px-3 py-1.5 border border-neutral-700 transition-colors no-underline"
            style={{ borderRadius: 0 }}
          >
            Public Site &rarr;
          </Link>
        </div>

        {/* Sign Out Button */}
        <button
          type="button"
          onClick={logout}
          className="bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold uppercase tracking-wider px-3.5 py-1.5 border border-neutral-700 transition-colors cursor-pointer"
          style={{ borderRadius: 0 }}
          title="Sign out of current administrator session"
        >
          Sign Out
        </button>
      </div>
    </header>
  );
};

export default AdminNavbar;
