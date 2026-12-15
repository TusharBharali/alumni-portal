import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAlumniStore } from '../alumniStore';
import JoinModal from '../../components/JoinModal';

export const AlumniLogin: React.FC = () => {
  const { login } = useAlumniStore();
  const [emailOrId, setEmailOrId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [joinModalOpen, setJoinModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    const result = await login(emailOrId, password);
    setIsSubmitting(false);
    if (!result.success) {
      setError(result.error || 'Authentication failed. Please verify your credentials.');
    }
  };

  return (
    <div className="min-h-screen bg-[#05080e] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#0c1017] border border-neutral-800 p-8 shadow-2xl" style={{ borderRadius: 0 }}>
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-3">
            <img src="/tulogo.png" alt="Tezpur University Crest" className="w-full h-full object-contain" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white mb-1">
            Tezpur University
          </h2>
          <p className="text-xs uppercase tracking-widest text-neutral-400 font-medium">
            Alumni Dashboard Login
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 bg-red-950/40 border border-red-800 text-red-200 text-xs leading-relaxed" style={{ borderRadius: 0 }}>
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
              Email Address or Dashboard ID
            </label>
            <input
              type="text"
              required
              value={emailOrId}
              onChange={(e) => setEmailOrId(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="Enter your dashboard password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider py-3 mt-2 transition-colors cursor-pointer border-0"
            style={{ borderRadius: 0 }}
          >
            {isSubmitting ? 'Signing In...' : 'Access Alumni Dashboard \u2192'}
          </button>
        </form>

        {/* Registration & student portal links (no public portal access) */}
        <div className="mt-4 flex flex-col gap-2 text-center">
          <div className="text-xs text-neutral-400">
            Not registered yet?{' '}
            <button
              type="button"
              onClick={() => setJoinModalOpen(true)}
              className="text-blue-400 hover:text-blue-300 font-semibold bg-transparent border-0 p-0 cursor-pointer"
            >
              Register for Alumni Verification &rarr;
            </button>
          </div>
          <div className="flex items-center justify-center pt-2 text-xs text-neutral-400">
            <Link to="/student" className="text-blue-400 hover:text-blue-300 transition-colors">
              Student Portal &rarr;
            </Link>
          </div>
        </div>

        {/* Seed Verified Accounts Reference Box */}
        <div className="mt-6 pt-5 border-t border-neutral-800 text-left">
          <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
            Verified Alumni Test Accounts
          </div>
          <div className="bg-[#070a10] border border-neutral-800/80 p-3 text-xs text-neutral-300 space-y-2" style={{ borderRadius: 0 }}>
            <div>
              <div className="font-semibold text-emerald-300">Ankur Sarma &middot; B.Tech CSE (2012)</div>
              <div className="text-[11px] text-neutral-400 font-mono">ankur.sarma@cloudscale.io</div>
            </div>
            <div>
              <div className="font-semibold text-emerald-300">Debashree Goswami &middot; M.Tech CSE (2018)</div>
              <div className="text-[11px] text-neutral-400 font-mono">debashree.g@aipioneers.com</div>
            </div>
            <div>
              <div className="font-semibold text-emerald-300">Pallabi Hazarika &middot; MBA (2016)</div>
              <div className="text-[11px] text-neutral-400 font-mono">pallabi.hazarika@fmcgbrand.com</div>
            </div>
            <div className="pt-1.5 text-[11px] text-neutral-400 border-t border-neutral-800 flex items-center justify-between">
              <span>Default password: <strong className="text-white font-mono">alumni123</strong></span>
            </div>
          </div>
          <div className="mt-3 text-[11px] text-neutral-500 leading-relaxed">
            Note: Newly registered alumni must be reviewed and approved by their Department Administrator before their login is activated.
          </div>
        </div>
      </div>
      <JoinModal isOpen={joinModalOpen} onClose={() => setJoinModalOpen(false)} />
    </div>
  );
};

export default AlumniLogin;

