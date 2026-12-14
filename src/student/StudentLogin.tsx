import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useStudentStore } from './studentStore';
import { TEZPUR_UNIVERSITY_DEPARTMENTS } from '../admin/departmentsData';
import { TopRibbon } from '../components/Ribbons';

export const StudentLogin: React.FC = () => {
  const { login, registerStudent } = useStudentStore();
  const location = useLocation();

  const redirectNotice = location.pathname.includes('/events')
    ? 'Sign in with your verified Tezpur University Roll Number to view department events and RSVP.'
    : location.pathname.includes('/jobs')
    ? 'Sign in with your verified Tezpur University Roll Number to access alumni job openings and referral channels.'
    : location.pathname.includes('/mentorship')
    ? 'Sign in with your verified Tezpur University Roll Number to browse alumni mentors and request 1-on-1 sessions.'
    : null;

  const [activeTab, setActiveTab] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('student123');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Register form state
  const [regFullName, setRegFullName] = useState('');
  const [regRollNumber, setRegRollNumber] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('student123');
  const [regDepartmentId, setRegDepartmentId] = useState('dept-cse');
  const [regProgramme, setRegProgramme] = useState('B.Tech Computer Science and Engineering');
  const [regSemester, setRegSemester] = useState('6th Semester');
  const [regBatch, setRegBatch] = useState('2023-2027');
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (!loginIdentifier.trim()) {
      setLoginError('Please enter your Student Roll Number or University Email.');
      return;
    }

    setIsSubmitting(true);
    const res = await login(loginIdentifier, loginPassword);
    setIsSubmitting(false);
    if (!res.success) {
      setLoginError(res.error || 'Login failed. Please verify your credentials.');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    setRegSuccess(null);

    if (!regFullName.trim() || !regRollNumber.trim() || !regEmail.trim()) {
      setRegError('Please complete all required fields.');
      return;
    }

    setIsSubmitting(true);
    const res = await registerStudent({
      fullName: regFullName,
      rollNumber: regRollNumber,
      email: regEmail,
      password: regPassword,
      departmentId: regDepartmentId,
      programme: regProgramme,
      currentSemester: regSemester,
      batch: regBatch,
    });
    setIsSubmitting(false);

    if (res.success) {
      setRegSuccess(
        `Registration submitted successfully! Your account for Roll Number ${regRollNumber.toUpperCase()} is pending verification by the department administrator. Once verified, you can log in.`
      );
      setRegFullName('');
      setRegRollNumber('');
      setRegEmail('');
    } else {
      setRegError(res.error || 'Failed to submit student registration.');
    }
  };

  const handleQuickFill = (roll: string) => {
    setLoginIdentifier(roll);
    setLoginPassword('student123');
    setLoginError(null);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col justify-between">
      <TopRibbon />

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 my-8">
        <div className="w-full max-w-xl bg-[#0c1017] border border-neutral-800 p-6 sm:p-8" style={{ borderRadius: 0 }}>
          {/* Header lockup */}
          <div className="text-center pb-6 border-b border-neutral-800">
            <Link to="/" className="inline-block no-underline">
              <div className="w-16 h-16 mx-auto mb-3">
                <img src="/tulogo.png" alt="Tezpur University Crest" className="w-full h-full object-contain" />
              </div>
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Student Network Gateway
            </h1>
            <p className="text-xs text-neutral-400 mt-1 uppercase tracking-wider">
              Exclusive Department Events, Mentorship &amp; Alumni Jobs
            </p>
            {redirectNotice && (
              <div className="mt-3 p-2.5 bg-blue-950/50 border border-blue-700/50 text-blue-200 text-xs leading-relaxed">
                {redirectNotice}
              </div>
            )}
          </div>

          {/* Tab Selector */}
          <div className="grid grid-cols-2 gap-2 my-6">
            <button
              type="button"
              onClick={() => {
                setActiveTab('LOGIN');
                setLoginError(null);
              }}
              className={`py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer border-0 ${
                activeTab === 'LOGIN'
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#121824] text-neutral-400 hover:text-white'
              }`}
              style={{ borderRadius: 0 }}
            >
              Student Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('REGISTER');
                setRegError(null);
                setRegSuccess(null);
              }}
              className={`py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer border-0 ${
                activeTab === 'REGISTER'
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#121824] text-neutral-400 hover:text-white'
              }`}
              style={{ borderRadius: 0 }}
            >
              Register as Student
            </button>
          </div>

          {/* TAB 1: LOGIN */}
          {activeTab === 'LOGIN' && (
            <div>
              {loginError && (
                <div className="mb-4 p-3 bg-red-950/60 border border-red-800 text-red-200 text-xs leading-relaxed">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                    Student Roll Number or Email *
                  </label>
                  <input
                    type="text"
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    className="w-full bg-[#121824] border border-neutral-700 text-white p-3 text-xs focus:outline-none focus:border-blue-500"
                    style={{ borderRadius: 0 }}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-[#121824] border border-neutral-700 text-white p-3 text-xs focus:outline-none focus:border-blue-500"
                    style={{ borderRadius: 0 }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer border-0 mt-2"
                  style={{ borderRadius: 0 }}
                >
                  {isSubmitting ? 'Signing In...' : 'Access Student Portal \u2192'}
                </button>
              </form>

              {/* Demo accounts helper */}
              <div className="mt-6 pt-5 border-t border-neutral-800/80">
                <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                  Demo Student Accounts (Verified & Ready)
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickFill('CSB23045')}
                    className="p-2.5 bg-[#121824] hover:bg-[#161f2e] border border-neutral-800 text-left cursor-pointer transition-colors"
                    style={{ borderRadius: 0 }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-xs">Tridip Saikia</span>
                      <span className="font-mono text-blue-400 text-[11px]">CSB23045</span>
                    </div>
                    <div className="text-neutral-400 text-[11px] mt-0.5">
                      Computer Science and Engineering · B.Tech (6th Sem) · Password: student123
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickFill('BAM24018')}
                    className="p-2.5 bg-[#121824] hover:bg-[#161f2e] border border-neutral-800 text-left cursor-pointer transition-colors"
                    style={{ borderRadius: 0 }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-xs">Priyanka Sarma</span>
                      <span className="font-mono text-blue-400 text-[11px]">BAM24018</span>
                    </div>
                    <div className="text-neutral-400 text-[11px] mt-0.5">
                      Business Administration · MBA (4th Sem) · Password: student123
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickFill('MEB22031')}
                    className="p-2.5 bg-[#121824] hover:bg-[#161f2e] border border-neutral-800 text-left cursor-pointer transition-colors"
                    style={{ borderRadius: 0 }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-xs">Anurag Barua</span>
                      <span className="font-mono text-blue-400 text-[11px]">MEB22031</span>
                    </div>
                    <div className="text-neutral-400 text-[11px] mt-0.5">
                      Mechanical Engineering · B.Tech (8th Sem) · Password: student123
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickFill('CSB24012')}
                    className="p-2.5 bg-[#121824]/60 hover:bg-[#161f2e] border border-amber-900/40 text-left cursor-pointer transition-colors"
                    style={{ borderRadius: 0 }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-200 text-xs">Debajit Nath (Pending Account)</span>
                      <span className="font-mono text-amber-400 text-[11px]">CSB24012</span>
                    </div>
                    <div className="text-neutral-400 text-[11px] mt-0.5">
                      CSE 4th Semester · Shows Pending Approval state until admin approves
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: REGISTER */}
          {activeTab === 'REGISTER' && (
            <div>
              {regError && (
                <div className="mb-4 p-3 bg-red-950/60 border border-red-800 text-red-200 text-xs leading-relaxed">
                  {regError}
                </div>
              )}

              {regSuccess && (
                <div className="mb-4 p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-200 text-xs leading-relaxed">
                  {regSuccess}
                </div>
              )}

              <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-3.5 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={regFullName}
                    onChange={(e) => setRegFullName(e.target.value)}
                    className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                    style={{ borderRadius: 0 }}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                      Roll Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={regRollNumber}
                      onChange={(e) => setRegRollNumber(e.target.value)}
                      className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs uppercase focus:outline-none focus:border-blue-500"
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
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                      style={{ borderRadius: 0 }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                    Academic Department *
                  </label>
                  <select
                    value={regDepartmentId}
                    onChange={(e) => setRegDepartmentId(e.target.value)}
                    className="w-full bg-[#121824] border border-neutral-700 text-neutral-200 p-2.5 text-xs focus:outline-none focus:border-blue-500"
                    style={{ borderRadius: 0 }}
                  >
                    {TEZPUR_UNIVERSITY_DEPARTMENTS.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name} ({dept.schoolName})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                      Programme / Degree *
                    </label>
                    <input
                      type="text"
                      required
                      value={regProgramme}
                      onChange={(e) => setRegProgramme(e.target.value)}
                      className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                      style={{ borderRadius: 0 }}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                      Current Semester *
                    </label>
                    <input
                      type="text"
                      required
                      value={regSemester}
                      onChange={(e) => setRegSemester(e.target.value)}
                      className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                      style={{ borderRadius: 0 }}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                      Batch *
                    </label>
                    <input
                      type="text"
                      required
                      value={regBatch}
                      onChange={(e) => setRegBatch(e.target.value)}
                      className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                      style={{ borderRadius: 0 }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                    Set Portal Password
                  </label>
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                    style={{ borderRadius: 0 }}
                  />
                  <div className="text-[10px] text-neutral-500 mt-1">
                    Default demo password is student123.
                  </div>
                </div>

                <div className="p-3 bg-[#121824] border border-neutral-800 text-[11px] text-neutral-400 leading-relaxed mt-1">
                  <strong>Verification Note:</strong> Tezpur University requires administrator verification before access is granted. Your registration will appear in your department sub-admin queue.
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer border-0 mt-2"
                  style={{ borderRadius: 0 }}
                >
                  {isSubmitting ? 'Submitting Registration...' : 'Submit Registration for Approval \u2192'}
                </button>
              </form>
            </div>
          )}

          {/* Bottom navigation */}
          <div className="mt-6 pt-4 border-t border-neutral-800 flex items-center justify-center text-xs text-neutral-400">
            <Link to="/" className="text-neutral-400 hover:text-white transition-colors">
              &larr; Back to Public Website
            </Link>
          </div>
        </div>
      </div>

      <footer className="py-4 text-center text-xs text-neutral-600 border-t border-neutral-900">
        Tezpur University Alumni & Student Network · Napaam, Sonitpur, Assam 784028
      </footer>
    </div>
  );
};

export default StudentLogin;

