import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAdminStore } from '../adminStore';

export const AdminLogin: React.FC = () => {
  const { login } = useAdminStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    const result = await login(email, password);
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
            Alumni Administration Portal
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
              Official University Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              placeholder="Enter your account password"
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
            {isSubmitting ? 'Signing In...' : 'Sign In to Console'}
          </button>
        </form>

        {/* Public Site Link */}
        <div className="mt-5 pt-4 border-t border-neutral-800 flex items-center justify-center text-xs text-neutral-400">
          <Link to="/" className="text-neutral-400 hover:text-white transition-colors">
            &larr; Back to Public Website
          </Link>
        </div>

        {/* Default Seed Accounts Reference Box */}
        <div className="mt-8 pt-5 border-t border-neutral-800 text-left">
          <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
            System Account Access
          </div>
          <div className="bg-[#070a10] border border-neutral-800/80 p-3 text-xs text-neutral-300 space-y-2" style={{ borderRadius: 0 }}>
            <div>
              <div className="font-semibold text-amber-300">Super Administrator</div>
              <div className="text-[11px] text-neutral-400 font-mono">superadmin@tezu.ac.in</div>
            </div>
            <div>
              <div className="font-semibold text-blue-300">Department Sub-Admin (CSE)</div>
              <div className="text-[11px] text-neutral-400 font-mono">admin.cse@tezu.ac.in</div>
            </div>
            <div>
              <div className="font-semibold text-blue-300">Department Sub-Admin (Management)</div>
              <div className="text-[11px] text-neutral-400 font-mono">admin.mba@tezu.ac.in</div>
            </div>
            <div className="pt-1 text-[11px] text-neutral-500 border-t border-neutral-800">
              Default password for initial accounts: <span className="font-mono text-neutral-300">admin123</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
