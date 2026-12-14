import React from 'react';
import { Link } from 'react-router-dom';
import { useAlumniStore } from '../alumniStore';

export const AlumniNavbar: React.FC = () => {
  const { currentAlumni, logout } = useAlumniStore();

  if (!currentAlumni) return null;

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
            <span className="text-xs text-neutral-300 font-medium">Alumni Community Dashboard</span>
          </div>
          <div className="text-[11px] text-blue-400 font-medium">
            {currentAlumni.departmentName} &middot; {currentAlumni.programme} ({currentAlumni.batch})
          </div>
        </div>
      </div>

      {/* Right controls: Alumnus identity, Return to Public Website, Sign Out */}
      <div className="flex items-center gap-4">
        {/* Verified Badge */}
        <div
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
          style={{ borderRadius: 0 }}
        >
          <span>Verified Alumnus</span>
        </div>

        {/* Identity Info */}
        <div className="hidden sm:flex flex-col text-right">
          <span className="text-xs font-semibold text-white">{currentAlumni.fullName}</span>
          <span className="text-[11px] text-neutral-400">
            {currentAlumni.currentDesignation} at {currentAlumni.currentOrganization}
          </span>
        </div>

        {/* Links to other portals */}
        <Link
          to="/stories"
          className="hidden xl:inline-block bg-[#121824] hover:bg-[#1a2333] text-neutral-300 text-xs font-semibold uppercase tracking-wider px-3 py-1.5 border border-neutral-700 transition-colors no-underline"
          style={{ borderRadius: 0 }}
        >
          Live Stories
        </Link>
        <Link
          to="/"
          className="hidden lg:inline-block bg-[#121824] hover:bg-[#1a2333] text-neutral-300 text-xs font-semibold uppercase tracking-wider px-3 py-1.5 border border-neutral-700 transition-colors no-underline"
          style={{ borderRadius: 0 }}
        >
          Public Site &rarr;
        </Link>

        {/* Sign Out Button */}
        <button
          type="button"
          onClick={logout}
          className="bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold uppercase tracking-wider px-3.5 py-1.5 border border-neutral-700 transition-colors cursor-pointer"
          style={{ borderRadius: 0 }}
          title="Sign out of Alumni Dashboard"
        >
          Sign Out
        </button>
      </div>
    </header>
  );
};

export default AlumniNavbar;

