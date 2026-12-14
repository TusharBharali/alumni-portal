import React, { useState } from 'react';
import { useAdminStore } from '../adminStore';
import { getDepartmentById } from '../departmentsData';
import { AdminTab } from '../components/AdminSidebar';
import Modal from '../components/Modal';

interface DeptAdminDashboardProps {
  onNavigate: (tab: AdminTab, section?: 'ALUMNI' | 'STUDENTS') => void;
}

export const DeptAdminDashboard: React.FC<DeptAdminDashboardProps> = ({ onNavigate }) => {
  const {
    currentUser,
    getScopedAlumni,
    getScopedStudents,
    approveAlumni,
    rejectAlumni,
    approveStudent,
    rejectStudent,
    getScopedEvents,
    getScopedStories,
  } = useAdminStore();

  const [rejectModal, setRejectModal] = useState<{
    type: 'ALUMNI' | 'STUDENT';
    id: string;
    name: string;
  } | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  if (!currentUser || currentUser.role !== 'DEPT_ADMIN') return null;

  const dept = currentUser.departmentId ? getDepartmentById(currentUser.departmentId) : undefined;
  const deptAlumni = getScopedAlumni();
  const pendingAlumni = deptAlumni.filter((a) => a.status === 'PENDING');
  const approvedAlumni = deptAlumni.filter((a) => a.status === 'APPROVED');

  const deptStudents = getScopedStudents();
  const pendingStudents = deptStudents.filter((s) => s.status === 'PENDING');

  const deptEvents = getScopedEvents();
  const deptStories = getScopedStories();

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModal || !rejectReason.trim()) return;
    if (rejectModal.type === 'ALUMNI') {
      await rejectAlumni(rejectModal.id, rejectReason);
    } else {
      await rejectStudent(rejectModal.id, rejectReason);
    }
    setRejectModal(null);
    setRejectReason('');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Department Header Banner */}
      <div className="bg-[#0c1017] border border-blue-800/40 p-6 relative overflow-hidden" style={{ borderRadius: 0 }}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-400 uppercase tracking-widest mb-1.5">
              <span>{currentUser.schoolName || 'Tezpur University'}</span>
              <span>&middot;</span>
              <span>{dept?.code || 'DEPT'}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white mb-2">
              {currentUser.departmentName}
            </h1>
            <p className="text-xs text-neutral-300 max-w-2xl leading-relaxed">
              Welcome, <strong>{currentUser.name}</strong>. As the appointed Department Administrator, you have
              authority to verify alumni and enrolled students and publish department events, stories, and announcements.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('content')}
              className="bg-[#121824] hover:bg-[#1a2333] text-neutral-200 font-semibold text-xs uppercase tracking-wider px-4 py-3 transition-colors cursor-pointer border border-neutral-700"
              style={{ borderRadius: 0 }}
            >
              Manage Events &amp; Posts
            </button>
            <button
              type="button"
              onClick={() => onNavigate('approvals', pendingAlumni.length > 0 ? 'ALUMNI' : 'STUDENTS')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider px-5 py-3 transition-colors cursor-pointer border-0"
              style={{ borderRadius: 0 }}
            >
              Verify Pending ({pendingAlumni.length + pendingStudents.length})
            </button>
          </div>
        </div>

        {/* Degrees offered pill badges */}
        {dept && dept.degreesOffered.length > 0 && (
          <div className="mt-5 pt-4 border-t border-neutral-800/80 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
              Department Programs:
            </span>
            {dept.degreesOffered.map((deg) => (
              <span
                key={deg}
                className="bg-[#121824] border border-neutral-700 text-neutral-300 text-[11px] px-2.5 py-0.5"
                style={{ borderRadius: 0 }}
              >
                {deg}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Scoped KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#0c1017] border border-neutral-800 p-4" style={{ borderRadius: 0 }}>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">
            Department Alumni
          </div>
          <div className="text-3xl font-bold text-white mb-1">{deptAlumni.length}</div>
          <div className="text-[11px] text-neutral-500">{approvedAlumni.length} verified</div>
        </div>

        <div className="bg-[#0c1017] border border-amber-800/40 p-4" style={{ borderRadius: 0 }}>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300 mb-1">
            Pending Verifications
          </div>
          <div className="text-3xl font-bold text-amber-400 mb-1">
            {pendingAlumni.length + pendingStudents.length}
          </div>
          <div className="text-[11px] text-amber-200/60">
            {pendingAlumni.length} Alumni &middot; {pendingStudents.length} Students
          </div>
        </div>

        <div className="bg-[#0c1017] border border-emerald-800/40 p-4" style={{ borderRadius: 0 }}>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300 mb-1">
            Enrolled Students
          </div>
          <div className="text-3xl font-bold text-emerald-400 mb-1">{deptStudents.length}</div>
          <div className="text-[11px] text-emerald-200/60">Registered in portal</div>
        </div>

        <div className="bg-[#0c1017] border border-blue-800/40 p-4" style={{ borderRadius: 0 }}>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-300 mb-1">
            Department Content
          </div>
          <div className="text-3xl font-bold text-blue-400 mb-1">{deptEvents.length + deptStories.length}</div>
          <div className="text-[11px] text-blue-200/60">Published events &amp; stories</div>
        </div>
      </div>

      {/* Department Pending Alumni Queue */}
      <div className="bg-[#0c1017] border border-neutral-800 p-5" style={{ borderRadius: 0 }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Pending Alumni Submissions for {currentUser.departmentName}
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Review graduate credentials against student records and approve verified profiles.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('approvals', 'ALUMNI')}
            className="text-xs text-blue-400 hover:text-blue-300 font-semibold bg-transparent border-0 cursor-pointer"
          >
            Open Full Verification Table &rarr;
          </button>
        </div>

        {pendingAlumni.length === 0 ? (
          <div className="p-6 text-center text-xs text-neutral-500 bg-[#080b11] border border-neutral-800" style={{ borderRadius: 0 }}>
            No pending alumni submissions for {currentUser.departmentName}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#080b11] text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800">
                <tr>
                  <th className="p-3 font-semibold">Alumni Name</th>
                  <th className="p-3 font-semibold">Programme</th>
                  <th className="p-3 font-semibold">Batch</th>
                  <th className="p-3 font-semibold">Current Career</th>
                  <th className="p-3 font-semibold">Submission Date</th>
                  <th className="p-3 font-semibold text-right">Department Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800">
                {pendingAlumni.map((record) => (
                  <tr key={record.id} className="hover:bg-[#121824]/60 transition-colors">
                    <td className="p-3">
                      <div className="font-semibold text-white">{record.fullName}</div>
                      <div className="text-[11px] text-neutral-400">{record.email} &middot; {record.phone}</div>
                    </td>
                    <td className="p-3 text-neutral-200 font-medium">{record.programme}</td>
                    <td className="p-3">
                      <div className="text-neutral-200">{record.batch}</div>
                      <div className="text-[11px] text-neutral-400">Class of {record.graduationYear}</div>
                    </td>
                    <td className="p-3">
                      <div className="text-neutral-200">{record.currentDesignation}</div>
                      <div className="text-[11px] text-neutral-400">{record.currentOrganization} ({record.city})</div>
                    </td>
                    <td className="p-3 text-neutral-400">
                      {new Date(record.registeredAt).toLocaleDateString()}
                    </td>
                    <td className="p-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => approveAlumni(record.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] px-3.5 py-1.5 cursor-pointer border-0"
                          style={{ borderRadius: 0 }}
                        >
                          Approve Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectReason('');
                            setRejectModal({ type: 'ALUMNI', id: record.id, name: record.fullName });
                          }}
                          className="bg-red-900/60 hover:bg-red-800 text-red-200 font-semibold text-[11px] px-3.5 py-1.5 cursor-pointer border border-red-700/50"
                          style={{ borderRadius: 0 }}
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Department Pending Student Queue */}
      <div className="bg-[#0c1017] border border-neutral-800 p-5" style={{ borderRadius: 0 }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Pending Student Registrations for {currentUser.departmentName}
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Verify enrolled students requesting access to Student Gateway events, mentors, and jobs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('approvals', 'STUDENTS')}
            className="text-xs text-blue-400 hover:text-blue-300 font-semibold bg-transparent border-0 cursor-pointer"
          >
            Open Student Queue ({pendingStudents.length}) &rarr;
          </button>
        </div>

        {pendingStudents.length === 0 ? (
          <div className="p-6 text-center text-xs text-neutral-500 bg-[#080b11] border border-neutral-800" style={{ borderRadius: 0 }}>
            No pending student registrations for {currentUser.departmentName}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#080b11] text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800">
                <tr>
                  <th className="p-3 font-semibold">Roll Number</th>
                  <th className="p-3 font-semibold">Student Name</th>
                  <th className="p-3 font-semibold">Programme &amp; Semester</th>
                  <th className="p-3 font-semibold text-right">Department Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800">
                {pendingStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-[#121824]/60 transition-colors">
                    <td className="p-3 font-mono font-bold text-blue-400">{student.rollNumber}</td>
                    <td className="p-3">
                      <div className="font-semibold text-white">{student.fullName}</div>
                      <div className="text-[11px] text-neutral-400">{student.email}</div>
                    </td>
                    <td className="p-3 text-neutral-200">
                      {student.programme} ({student.currentSemester})
                    </td>
                    <td className="p-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => approveStudent(student.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] px-3.5 py-1.5 cursor-pointer border-0"
                          style={{ borderRadius: 0 }}
                        >
                          Approve Student
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectReason('');
                            setRejectModal({ type: 'STUDENT', id: student.id, name: student.fullName });
                          }}
                          className="bg-red-900/60 hover:bg-red-800 text-red-200 font-semibold text-[11px] px-3.5 py-1.5 cursor-pointer border border-red-700/50"
                          style={{ borderRadius: 0 }}
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Permission scope notice */}
      <div className="bg-[#080b11] border border-neutral-800 p-4 text-xs text-neutral-400 flex items-center justify-between" style={{ borderRadius: 0 }}>
        <div>
          <span className="font-semibold text-neutral-300">Department Scope Enforcement:</span> You only have authority over records and content for {currentUser.departmentName}.
        </div>
        <span className="text-[11px] text-neutral-500 uppercase tracking-wider font-semibold">
          Role: DEPT_ADMIN
        </span>
      </div>

      {/* Proper Rejection Modal */}
      {rejectModal && (
        <Modal
          isOpen={!!rejectModal}
          onClose={() => setRejectModal(null)}
          title={`Reject ${rejectModal.type === 'ALUMNI' ? 'Alumni' : 'Student'}: ${rejectModal.name}`}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleConfirmReject} className="space-y-4 text-xs">
            <p className="text-neutral-300 leading-relaxed">
              Specify the reason for rejecting <strong>{rejectModal.name}</strong> ({currentUser.departmentName}).
            </p>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Rejection Reason *
              </label>
              <textarea
                required
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white p-3 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>
            <div className="pt-3 border-t border-neutral-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModal(null)}
                className="bg-neutral-800 text-neutral-300 text-xs px-4 py-2 border-0 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-red-700 hover:bg-red-800 text-white font-bold text-xs uppercase tracking-wider px-4 py-2 border-0 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Confirm Rejection
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default DeptAdminDashboard;
