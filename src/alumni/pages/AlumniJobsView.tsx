import React, { useState } from 'react';
import { useAlumniStore } from '../alumniStore';
import { DepartmentMultiSelect } from '../../components/DepartmentMultiSelect';
import { getTargetedDepartmentDetails } from '../../shared/portalStorage';
import Modal from '../../admin/components/Modal';

export const AlumniJobsView: React.FC = () => {
  const {
    currentAlumni,
    jobs,
    jobApplications,
    postJob,
    deleteJob,
    respondToJobApplication,
  } = useAlumniStore();
  const [filterType, setFilterType] = useState<string>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [targetDeptIds, setTargetDeptIds] = useState<string[]>(
    currentAlumni?.departmentId ? [currentAlumni.departmentId] : ['ALL']
  );
  const [jobType, setJobType] = useState<'Full-time' | 'Internship' | 'Contract' | 'Remote'>('Full-time');
  const [experienceLevel, setExperienceLevel] = useState('Freshers to 2 Years');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [applyUrlOrEmail, setApplyUrlOrEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!currentAlumni) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (targetDeptIds.length === 0) {
      setErrorMsg('Please select at least one target department.');
      return;
    }

    const result = await postJob({
      title,
      company,
      location,
      jobType,
      experienceLevel,
      description,
      requirements,
      applyUrlOrEmail,
      targetDepartmentIds: targetDeptIds,
    });

    if (result.success) {
      setSuccessMsg('Job opening posted successfully to the Alumni Career Board!');
      setTitle('');
      setCompany('');
      setLocation('');
      setDescription('');
      setRequirements('');
      setApplyUrlOrEmail('');
      setTargetDeptIds([currentAlumni.departmentId]);
      setTimeout(() => {
        setModalOpen(false);
        setSuccessMsg(null);
      }, 1000);
    } else {
      setErrorMsg(result.error || 'Failed to post job');
    }
  };

  const filteredJobs = jobs.filter((j) => {
    if (filterType === 'ALL') return true;
    if (filterType === 'REMOTE') return j.location.toLowerCase().includes('remote') || j.jobType === 'Remote';
    return j.jobType.toUpperCase() === filterType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white mb-1">
            Alumni Jobs &amp; Opportunity Board
          </h1>
          <p className="text-xs text-neutral-400">
            Connect Tezpur University students and graduates directly to hiring teams, referrals, and internships at your company.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setSuccessMsg(null);
            setModalOpen(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 border-0 cursor-pointer transition-colors"
          style={{ borderRadius: 0 }}
        >
          + Post Job or Referral
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-neutral-800 pb-2">
        <button
          type="button"
          onClick={() => setFilterType('ALL')}
          className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer border-0 transition-colors ${
            filterType === 'ALL'
              ? 'bg-blue-600 text-white'
              : 'bg-[#101520] text-neutral-400 hover:text-white'
          }`}
          style={{ borderRadius: 0 }}
        >
          All Roles ({jobs.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterType('FULL-TIME')}
          className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer border-0 transition-colors ${
            filterType === 'FULL-TIME'
              ? 'bg-blue-600 text-white'
              : 'bg-[#101520] text-neutral-400 hover:text-white'
          }`}
          style={{ borderRadius: 0 }}
        >
          Full-time ({jobs.filter((j) => j.jobType === 'Full-time').length})
        </button>
        <button
          type="button"
          onClick={() => setFilterType('INTERNSHIP')}
          className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer border-0 transition-colors ${
            filterType === 'INTERNSHIP'
              ? 'bg-blue-600 text-white'
              : 'bg-[#101520] text-neutral-400 hover:text-white'
          }`}
          style={{ borderRadius: 0 }}
        >
          Internships ({jobs.filter((j) => j.jobType === 'Internship').length})
        </button>
        <button
          type="button"
          onClick={() => setFilterType('REMOTE')}
          className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer border-0 transition-colors ${
            filterType === 'REMOTE'
              ? 'bg-blue-600 text-white'
              : 'bg-[#101520] text-neutral-400 hover:text-white'
          }`}
          style={{ borderRadius: 0 }}
        >
          Remote
        </button>
      </div>

      {/* Jobs List */}
      <div className="space-y-4">
        {filteredJobs.length === 0 ? (
          <div className="p-12 text-center text-xs text-neutral-500 bg-[#0c1017] border border-neutral-800" style={{ borderRadius: 0 }}>
            No opportunities found in this category. Click &ldquo;+ Post Job or Referral&rdquo; to add one.
          </div>
        ) : (
          filteredJobs.map((job) => {
            const isMyJob = job.alumniId === currentAlumni.id;
            const referralRequests = isMyJob
              ? jobApplications.filter((a) => a.jobId === job.id)
              : [];

            return (
              <div
                key={job.id}
                className={`p-5 bg-[#0c1017] border transition-colors flex flex-col md:flex-row md:items-start justify-between gap-5 ${
                  isMyJob ? 'border-blue-500/50' : 'border-neutral-800 hover:border-neutral-700'
                }`}
                style={{ borderRadius: 0 }}
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-white">
                      {job.title}
                    </span>
                    <span className="text-xs font-semibold text-blue-400 bg-blue-950/40 px-2 py-0.5 border border-blue-800/40">
                      {job.company}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-neutral-800 text-neutral-300 border border-neutral-700">
                      {job.jobType}
                    </span>
                    {isMyJob && (
                      <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 border border-emerald-800/40">
                        Posted by You
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-neutral-400 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <div>Location: <span className="text-neutral-200">{job.location}</span></div>
                    <div>Experience: <span className="text-neutral-200">{job.experienceLevel}</span></div>
                    <div>Referral Contact: <span className="text-neutral-200">{job.alumniName}</span></div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                      Targets:
                    </span>
                    {getTargetedDepartmentDetails(job).map((dept) => (
                      <span
                        key={dept.id}
                        title={dept.name}
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border ${
                          dept.id === 'ALL'
                            ? 'bg-emerald-950/30 text-emerald-300 border-emerald-800/60'
                            : 'bg-[#121824] text-blue-300 border-blue-900/50'
                        }`}
                      >
                        {dept.id === 'ALL' ? 'All Departments' : `${dept.code} · ${dept.name}`}
                      </span>
                    ))}
                  </div>

                  <p className="text-xs text-neutral-300 leading-relaxed pt-1 m-0">
                    {job.description}
                  </p>

                  <div className="bg-[#070a10] border border-neutral-800 p-3 text-xs space-y-1" style={{ borderRadius: 0 }}>
                    <div className="font-semibold text-neutral-200">Requirements:</div>
                    <div className="text-neutral-400">{job.requirements}</div>
                  </div>

                  <div className="pt-2 flex items-center gap-2 text-xs">
                    <span className="text-neutral-400">Application Instructions:</span>
                    <span className="font-mono text-emerald-400 font-medium">{job.applyUrlOrEmail}</span>
                  </div>

                  {isMyJob && referralRequests.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-neutral-800 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-blue-300">
                        Student Referral Requests ({referralRequests.length})
                      </div>
                      {referralRequests.map((req) => (
                        <div
                          key={req.id}
                          className="p-3 bg-[#070a10] border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <div className="font-semibold text-white">
                              {req.studentName} ({req.studentRoll}) ·{' '}
                              <span className="text-blue-400 font-mono">{req.studentEmail}</span>
                            </div>
                            <div className="text-[11px] text-neutral-400 mt-0.5">
                              {req.programme} · {req.departmentName}
                            </div>
                            <div className="text-[11px] text-neutral-300 italic mt-1">
                              &ldquo;{req.note}&rdquo;
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span
                              className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                req.status === 'REFERRED'
                                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                  : req.status === 'REVIEWED'
                                  ? 'bg-neutral-800 text-neutral-300'
                                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {req.status}
                            </span>
                            {req.status === 'PENDING' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => respondToJobApplication(req.id, 'REFERRED')}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-[10px] font-semibold border-0 cursor-pointer"
                                  style={{ borderRadius: 0 }}
                                >
                                  Mark Referred
                                </button>
                                <button
                                  type="button"
                                  onClick={() => respondToJobApplication(req.id, 'REVIEWED')}
                                  className="bg-neutral-800 hover:bg-neutral-700 text-neutral-300 px-2.5 py-1 text-[10px] border border-neutral-700 cursor-pointer"
                                  style={{ borderRadius: 0 }}
                                >
                                  Reviewed
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-end justify-between gap-3 flex-shrink-0">
                  <span className="text-[11px] text-neutral-500">
                    Posted: {new Date(job.createdAt).toLocaleDateString()}
                  </span>

                  {isMyJob && (
                    <button
                      type="button"
                      onClick={() => setDeleteTargetId(job.id)}
                      className="bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/50 text-[11px] px-3 py-1 cursor-pointer transition-colors"
                      style={{ borderRadius: 0 }}
                    >
                      Remove Posting
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL: POST JOB */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Post Job Opening or Referral Opportunity"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-950/40 border border-red-800 text-red-200 text-xs" style={{ borderRadius: 0 }}>
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs" style={{ borderRadius: 0 }}>
              {successMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Role / Job Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Hiring Organization / Company *
              </label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Location *
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Engagement Type
              </label>
              <select
                value={jobType}
                onChange={(e) =>
                  setJobType(e.target.value as 'Full-time' | 'Internship' | 'Contract' | 'Remote')
                }
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              >
                <option value="Full-time">Full-time Position</option>
                <option value="Internship">Student Internship</option>
                <option value="Remote">Remote Role</option>
                <option value="Contract">Contract / Project</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Target Experience
              </label>
              <input
                type="text"
                required
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <DepartmentMultiSelect
            label="Target Department Visibility *"
            selectedIds={targetDeptIds}
            onChange={setTargetDeptIds}
            defaultDeptId={currentAlumni.departmentId}
            helperText="Target your own department, pick multiple departments across schools, or select All Departments."
          />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Role Description &amp; Scope *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Requirements &amp; Preferred Skills *
            </label>
            <textarea
              required
              rows={2}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              How Students / Alumni Should Apply *
            </label>
            <input
              type="text"
              required
              value={applyUrlOrEmail}
              onChange={(e) => setApplyUrlOrEmail(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="bg-neutral-800 text-neutral-300 text-xs px-4 py-2 border-0 cursor-pointer"
              style={{ borderRadius: 0 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 border-0 cursor-pointer"
              style={{ borderRadius: 0 }}
            >
              Publish Opportunity &rarr;
            </button>
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        title="Confirm Removal of Job Opening"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-xs text-neutral-300 leading-relaxed">
            Are you sure you want to remove this job opportunity? It will be taken down from the alumni job board immediately.
          </p>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={() => setDeleteTargetId(null)}
              className="bg-neutral-800 text-neutral-300 text-xs px-4 py-2 border-0 cursor-pointer"
              style={{ borderRadius: 0 }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                if (deleteTargetId) await deleteJob(deleteTargetId);
                setDeleteTargetId(null);
              }}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2 border-0 cursor-pointer"
              style={{ borderRadius: 0 }}
            >
              Confirm Removal
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AlumniJobsView;

