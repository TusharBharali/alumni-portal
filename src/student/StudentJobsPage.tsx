import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStudentStore } from './studentStore';
import { AlumniJob } from '../admin/types';
import { TEZPUR_UNIVERSITY_DEPARTMENTS, getDepartmentById } from '../admin/departmentsData';
import {
  getTargetedDepartmentDetails,
  matchesDepartmentScope,
} from '../shared/portalStorage';
import { TopRibbon } from '../components/Ribbons';
import Modal from '../admin/components/Modal';

export const StudentJobsPage: React.FC = () => {
  const {
    currentStudent,
    jobs,
    alumniMentors,
    requestJobReferral,
    hasRequestedReferral,
  } = useStudentStore();

  // Default department is set to the student's department!
  const defaultDeptId = currentStudent?.departmentId || 'dept-cse';
  const [selectedDeptId, setSelectedDeptId] = useState<string>(defaultDeptId);
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedJob, setSelectedJob] = useState<AlumniJob | null>(null);
  const [referralModalOpen, setReferralModalOpen] = useState<boolean>(false);
  const [referralNote, setReferralNote] = useState<string>('');
  const [referralFeedback, setReferralFeedback] = useState<string | null>(null);
  const [copiedNotification, setCopiedNotification] = useState<string | null>(null);

  const isMyDepartmentSelected = selectedDeptId === currentStudent?.departmentId;

  const selectedDepartment = useMemo(() => {
    if (selectedDeptId === 'ALL') return null;
    return getDepartmentById(selectedDeptId);
  }, [selectedDeptId]);

  const jobTypes = ['ALL', 'Full-time', 'Internship', 'Remote'];

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      // Department filter
      if (selectedDeptId !== 'ALL' && !matchesDepartmentScope(job, selectedDeptId)) {
        return false;
      }

      // Type filter
      if (selectedType !== 'ALL') {
        if (selectedType === 'Remote') {
          if (!job.location.toLowerCase().includes('remote') && job.jobType !== 'Remote') {
            return false;
          }
        } else if (job.jobType !== selectedType) {
          return false;
        }
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = job.title.toLowerCase().includes(q);
        const matchComp = job.company.toLowerCase().includes(q);
        const matchDesc = job.description.toLowerCase().includes(q);
        const matchReq = job.requirements.toLowerCase().includes(q);
        const matchAlum = job.alumniName.toLowerCase().includes(q);
        const matchDept =
          job.departmentName.toLowerCase().includes(q) ||
          getTargetedDepartmentDetails(job).some(
            (d) => d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q)
          );
        return matchTitle || matchComp || matchDesc || matchReq || matchAlum || matchDept;
      }

      return true;
    });
  }, [jobs, selectedDeptId, selectedType, searchQuery]);

  const handleOpenReferral = (job: AlumniJob) => {
    setSelectedJob(job);
    setReferralNote('');
    setReferralFeedback(null);
    setReferralModalOpen(true);
  };

  const handleSubmitReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    const res = await requestJobReferral({
      jobId: selectedJob.id,
      note: referralNote,
    });
    if (res.success) {
      setReferralFeedback(`Referral request sent to ${selectedJob.alumniName}!`);
      setReferralNote('');
    } else {
      setReferralFeedback(res.error || 'Could not submit referral request.');
    }
  };

  const handleCopyEmail = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedNotification(`Copied ${email} to clipboard!`);
    setTimeout(() => setCopiedNotification(null), 3000);
  };

  return (
    <>
      <TopRibbon />

      <main className="min-h-screen pb-16 bg-[#050505] text-white">
        {/* Hero Section */}
        <section className="pt-12 pb-8 px-4 text-center max-w-5xl mx-auto">
          <h1 className="serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-3">
            Jobs & Internship Opportunities
          </h1>
          <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl mx-auto leading-relaxed">
            Direct roles, summer internships, and referral opportunities posted exclusively by Tezpur University alumni across industry leaders and research institutions.
          </p>
        </section>

        {/* Department Focus Banner */}
        <section className="max-w-6xl mx-auto px-4 mb-6">
          <div
            className="bg-[#0c1017] border border-neutral-800 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            style={{ borderRadius: 0, minHeight: '104px' }}
          >
            {/* Left Content Column */}
            <div className="flex-1 min-w-0 pr-0 md:pr-6">
              <div className="h-5 flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Active Department Filter:
                </span>
                {isMyDepartmentSelected ? (
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-950 text-blue-300 border border-blue-500/40">
                    Your Department
                  </span>
                ) : (
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-neutral-900 text-neutral-400 border border-neutral-700">
                    Cross-Department View
                  </span>
                )}
              </div>
              <div className="text-lg sm:text-xl font-bold text-white mt-1 truncate">
                {selectedDeptId === 'ALL'
                  ? 'All University Departments'
                  : selectedDepartment?.name || 'Department Specific'}
              </div>
              <div className="text-xs text-neutral-400 mt-0.5 truncate">
                {isMyDepartmentSelected
                  ? `Logged in as ${currentStudent?.fullName}. Showing career opportunities posted by alumni from ${currentStudent?.departmentName}.`
                  : `Browsing alumni career opportunities from other departments across Tezpur University.`}
              </div>
            </div>

            {/* Right Side Buttons: Fixed to the right side of the box, never wrapping or dancing */}
            <div className="shrink-0 flex items-center gap-2 whitespace-nowrap self-start md:self-center ml-auto">
              <button
                type="button"
                onClick={() => setSelectedDeptId(defaultDeptId)}
                className={`h-9 px-4 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer border-0 flex items-center justify-center whitespace-nowrap ${
                  isMyDepartmentSelected
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#121824] text-neutral-300 hover:text-white'
                }`}
                style={{ borderRadius: 0 }}
              >
                My Department
              </button>

              <button
                type="button"
                onClick={() => setSelectedDeptId('ALL')}
                className={`h-9 px-4 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer border-0 flex items-center justify-center whitespace-nowrap ${
                  selectedDeptId === 'ALL'
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#121824] text-neutral-300 hover:text-white'
                }`}
                style={{ borderRadius: 0 }}
              >
                All Departments
              </button>

              <select
                value={selectedDeptId}
                onChange={(e) => setSelectedDeptId(e.target.value)}
                className="h-9 w-48 sm:w-56 bg-[#121824] border border-neutral-700 text-neutral-200 text-xs px-3 focus:outline-none focus:border-blue-500 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                <option value="ALL">Browse Other Departments &rarr;</option>
                {TEZPUR_UNIVERSITY_DEPARTMENTS.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Filters and Search Bar */}
        <section className="max-w-6xl mx-auto px-4 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
            {/* Job Type Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {jobTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer border-0 ${
                    selectedType === type
                      ? 'bg-blue-600 text-white'
                      : 'bg-[#121824] text-neutral-400 hover:text-white'
                  }`}
                  style={{ borderRadius: 0 }}
                >
                  {type === 'ALL' ? 'All Roles' : type}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div>
              <input
                type="text"
                placeholder="Search by role, company, skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#121824] border border-neutral-700 text-white text-xs px-3.5 py-2 focus:outline-none focus:border-blue-500 w-full sm:w-72"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>
        </section>

        {/* Jobs Grid */}
        <section className="max-w-6xl mx-auto px-4">
          {filteredJobs.length === 0 ? (
            <div className="p-12 text-center bg-[#0c1017] border border-neutral-800" style={{ borderRadius: 0 }}>
              <h3 className="text-base font-bold text-white mb-2">No active job listings found for this selection</h3>
              <p className="text-xs text-neutral-400 max-w-md mx-auto mb-5 leading-relaxed">
                There are currently no job openings or internships posted matching your criteria for{' '}
                {selectedDepartment?.name || 'this department'}. You can check back soon or browse opportunities across all university departments.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedDeptId('ALL');
                  setSelectedType('ALL');
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider cursor-pointer border-0"
                style={{ borderRadius: 0 }}
              >
                View All Opportunities &rarr;
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredJobs.map((job) => {
                const existingApplication = hasRequestedReferral(job.id);
                return (
                <article
                  key={job.id}
                  className="bg-[#0c1017] border border-neutral-800 hover:border-neutral-700 transition-colors flex flex-col justify-between"
                  style={{ borderRadius: 0 }}
                >
                  <div className="p-6">
                    {/* Top tags */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-950/80 px-2 py-0.5 border border-blue-500/30">
                        {job.jobType}
                      </span>
                      {existingApplication ? (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-950/70 px-2 py-0.5 border border-emerald-600/40">
                          Referral: {existingApplication.status}
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-neutral-400">
                          {job.experienceLevel}
                        </span>
                      )}
                    </div>

                    {/* Target Department Badges */}
                    <div className="flex flex-wrap items-center gap-1 mb-2.5">
                      {getTargetedDepartmentDetails(job).map((dept) => (
                        <span
                          key={dept.id}
                          title={dept.name}
                          className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 border ${
                            dept.id === 'ALL'
                              ? 'bg-emerald-950/40 text-emerald-300 border-emerald-700/50'
                              : 'bg-[#121824] text-neutral-300 border-neutral-700'
                          }`}
                        >
                          {dept.id === 'ALL'
                            ? 'All Departments'
                            : getTargetedDepartmentDetails(job).length > 1
                              ? dept.code
                              : dept.name}
                        </span>
                      ))}
                    </div>

                    {/* Job Title & Company */}
                    <h3 className="text-lg font-bold text-white mb-1 leading-snug">
                      {job.title}
                    </h3>
                    <div className="text-sm font-semibold text-neutral-300 mb-2">
                      {job.company}
                    </div>

                    {/* Location */}
                    <div className="text-xs text-neutral-400 mb-4 flex items-center gap-1.5">
                      <span className="text-neutral-500">Location:</span> {job.location}
                    </div>

                    {/* Description */}
                    <p className="text-xs text-neutral-400 line-clamp-3 leading-relaxed mb-4">
                      {job.description}
                    </p>

                    {/* Posted by alumni info */}
                    <div className="p-3 bg-[#121824] border border-neutral-800 text-[11px] text-neutral-300">
                      <div className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                        Posted by Alumni:
                      </div>
                      <div className="font-bold text-white">{job.alumniName}</div>
                      <div className="text-neutral-400">
                        {job.departmentName} · Batch {job.batch}
                      </div>
                    </div>
                  </div>

                  {/* Action button */}
                  <div className="p-6 pt-0 border-t border-neutral-800/40 mt-4">
                    <button
                      type="button"
                      onClick={() => handleOpenReferral(job)}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer border-0"
                      style={{ borderRadius: 0 }}
                    >
                      {existingApplication ? 'View Referral Status & Details →' : 'Apply / Request Referral →'}
                    </button>
                  </div>
                </article>
              );
              })}
            </div>
          )}
        </section>

        {/* Job Referral Details Modal */}
        {selectedJob && (
          <Modal
            isOpen={referralModalOpen}
            onClose={() => setReferralModalOpen(false)}
            title={`Job Opportunity: ${selectedJob.title}`}
          >
            <div className="flex flex-col gap-4 text-xs">
              <div className="pb-3 border-b border-neutral-800">
                <div className="text-lg font-bold text-white">{selectedJob.title}</div>
                <div className="text-sm font-medium text-neutral-300">{selectedJob.company}</div>
                <div className="text-neutral-400 text-[11px] mt-1">
                  {selectedJob.departmentName} · {selectedJob.location} · {selectedJob.jobType} · Experience: {selectedJob.experienceLevel}
                </div>
              </div>

              {/* Alumni Contact Badge */}
              <div className="p-3 bg-[#121824] border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider mb-1">
                    Alumni Referral Contact:
                  </div>
                  <div className="text-sm font-bold text-white">{selectedJob.alumniName}</div>
                  <div className="text-neutral-300 text-xs mt-0.5">
                    {selectedJob.departmentName} (Batch {selectedJob.batch})
                  </div>
                  <div className="text-blue-400 text-xs mt-1 font-mono">
                    {selectedJob.alumniEmail}
                  </div>
                </div>
                {alumniMentors.some((m) => m.id === selectedJob.alumniId && m.mentoringAvailable) && (
                  <Link
                    to={`/student/mentorship?alumniId=${encodeURIComponent(selectedJob.alumniId)}`}
                    onClick={() => setReferralModalOpen(false)}
                    className="px-3 py-2 bg-[#080b11] hover:bg-[#1a2333] border border-blue-500/40 text-blue-300 text-[11px] font-semibold no-underline whitespace-nowrap"
                  >
                    Book 1-on-1 Mentorship &rarr;
                  </Link>
                )}
              </div>

              {/* Description */}
              <div>
                <span className="text-neutral-400 text-[11px] font-semibold uppercase tracking-wider block mb-1">
                  Job Description
                </span>
                <p className="bg-[#121824] p-3 text-neutral-300 leading-relaxed border border-neutral-800">
                  {selectedJob.description}
                </p>
              </div>

              {/* Requirements */}
              <div>
                <span className="text-neutral-400 text-[11px] font-semibold uppercase tracking-wider block mb-1">
                  Key Requirements & Skills
                </span>
                <p className="bg-[#121824] p-3 text-neutral-300 leading-relaxed border border-neutral-800">
                  {selectedJob.requirements}
                </p>
              </div>

              {/* How to Apply */}
              <div>
                <span className="text-neutral-400 text-[11px] font-semibold uppercase tracking-wider block mb-1">
                  How to Apply / Request Referral
                </span>
                <div className="bg-blue-950/40 border border-blue-600/40 p-3 text-neutral-200 leading-relaxed">
                  <div className="font-semibold text-white mb-1">
                    Application / Referral Channel:
                  </div>
                  <div className="font-mono text-blue-300 break-all mb-2">
                    {selectedJob.applyUrlOrEmail}
                  </div>
                  <p className="text-[11px] text-neutral-300">
                    When contacting the alumnus, mention your Roll Number ({currentStudent?.rollNumber}) and Degree ({currentStudent?.programme}) to facilitate quick verification and internal referral.
                  </p>
                </div>
              </div>

              {referralFeedback && (
                <div className="p-2.5 bg-emerald-950/70 border border-emerald-600 text-emerald-200 text-xs">
                  {referralFeedback}
                </div>
              )}

              {hasRequestedReferral(selectedJob.id) ? (
                <div className="p-3 bg-emerald-950/30 border border-emerald-700/50 text-xs space-y-1">
                  <div className="font-bold text-emerald-300">
                    Referral Request Sent (Status: {hasRequestedReferral(selectedJob.id)?.status})
                  </div>
                  <div className="text-neutral-300">
                    Your Note: &ldquo;{hasRequestedReferral(selectedJob.id)?.note}&rdquo;
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitReferral} className="p-3 bg-[#121824] border border-neutral-800 space-y-2.5">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300">
                    Send Tracked Referral Request to {selectedJob.alumniName}
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={referralNote}
                    onChange={(e) => setReferralNote(e.target.value)}
                    placeholder="Share your skills, GitHub/resume link, and why you fit this role..."
                    className="w-full bg-[#080b11] border border-neutral-700 text-white p-2 text-xs focus:outline-none focus:border-blue-500"
                    style={{ borderRadius: 0 }}
                  />
                  <button
                    type="submit"
                    className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider px-4 py-2 border-0 cursor-pointer"
                    style={{ borderRadius: 0 }}
                  >
                    Submit Referral Request &rarr;
                  </button>
                </form>
              )}

              {copiedNotification && (
                <div className="p-2 bg-emerald-950 border border-emerald-600 text-emerald-200 text-center">
                  {copiedNotification}
                </div>
              )}

              <div className="pt-3 border-t border-neutral-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleCopyEmail(selectedJob.alumniEmail)}
                  className="bg-[#121824] hover:bg-[#1a2333] text-neutral-200 text-xs px-3 py-2 border border-neutral-700 cursor-pointer"
                  style={{ borderRadius: 0 }}
                >
                  Copy Alumni Email
                </button>

                <button
                  type="button"
                  onClick={() => setReferralModalOpen(false)}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider px-5 py-2 border-0 cursor-pointer"
                  style={{ borderRadius: 0 }}
                >
                  Close
                </button>
              </div>
            </div>
          </Modal>
        )}
      </main>
    </>
  );
};

export default StudentJobsPage;
