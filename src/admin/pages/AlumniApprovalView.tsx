import React, { useEffect, useState } from 'react';
import { useAdminStore } from '../adminStore';
import { AlumniRecord, AlumniStatus, StudentRecord, StudentStatus } from '../types';
import { TEZPUR_UNIVERSITY_DEPARTMENTS } from '../departmentsData';
import Modal from '../components/Modal';
import { getPassCertificateSignedUrl } from '../../shared/supabasePortal';

interface AlumniApprovalViewProps {
  initialSection?: 'ALUMNI' | 'STUDENTS';
}

export const AlumniApprovalView: React.FC<AlumniApprovalViewProps> = ({
  initialSection = 'ALUMNI',
}) => {
  const {
    currentUser,
    getScopedAlumni,
    approveAlumni,
    rejectAlumni,
    getScopedStudents,
    approveStudent,
    rejectStudent,
  } = useAdminStore();

  const [activeSection, setActiveSection] = useState<'ALUMNI' | 'STUDENTS'>(initialSection);

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);
  const [activeStatus, setActiveStatus] = useState<AlumniStatus | 'ALL'>('PENDING');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');

  // Alumni Modals
  const [selectedAlumni, setSelectedAlumni] = useState<AlumniRecord | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [actionNotes, setActionNotes] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [signedCertUrl, setSignedCertUrl] = useState<string | null>(null);
  const [loadingCertUrl, setLoadingCertUrl] = useState(false);

  useEffect(() => {
    let active = true;
    const loadSignedCert = async () => {
      if (!detailModalOpen || !selectedAlumni) {
        if (active) setSignedCertUrl(null);
        return;
      }
      if (selectedAlumni.passCertificateDataUrl) {
        if (active) setSignedCertUrl(selectedAlumni.passCertificateDataUrl);
        return;
      }
      if (selectedAlumni.passCertificatePath) {
        if (active) setLoadingCertUrl(true);
        const url = await getPassCertificateSignedUrl(selectedAlumni.passCertificatePath);
        if (active) {
          setSignedCertUrl(url);
          setLoadingCertUrl(false);
        }
        return;
      }
      if (active) setSignedCertUrl(null);
    };
    void loadSignedCert();
    return () => {
      active = false;
    };
  }, [detailModalOpen, selectedAlumni]);

  // Student Modals
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [studentDetailOpen, setStudentDetailOpen] = useState(false);
  const [studentApproveOpen, setStudentApproveOpen] = useState(false);
  const [studentRejectOpen, setStudentRejectOpen] = useState(false);
  const [studentNotes, setStudentNotes] = useState('');
  const [studentReason, setStudentReason] = useState('');
  const [studentError, setStudentError] = useState<string | null>(null);

  if (!currentUser) return null;

  const isSuper = currentUser.role === 'SUPER_ADMIN';
  const allScopedAlumni = getScopedAlumni();
  const allScopedStudents = getScopedStudents();

  // Alumni filtering
  const filteredAlumni = allScopedAlumni.filter((record) => {
    if (activeStatus !== 'ALL' && record.status !== activeStatus) return false;
    if (isSuper && selectedDeptFilter !== 'ALL' && record.departmentId !== selectedDeptFilter) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = record.fullName.toLowerCase().includes(q);
      const matchEmail = record.email.toLowerCase().includes(q);
      const matchDept = record.departmentName.toLowerCase().includes(q);
      const matchOrg = record.currentOrganization.toLowerCase().includes(q);
      const matchBatch = record.batch.toLowerCase().includes(q);
      return matchName || matchEmail || matchDept || matchOrg || matchBatch;
    }
    return true;
  });

  // Student filtering
  const filteredStudents = allScopedStudents.filter((student) => {
    if (activeStatus !== 'ALL' && student.status !== (activeStatus as StudentStatus)) return false;
    if (isSuper && selectedDeptFilter !== 'ALL' && student.departmentId !== selectedDeptFilter) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = student.fullName.toLowerCase().includes(q);
      const matchRoll = student.rollNumber.toLowerCase().includes(q);
      const matchEmail = student.email.toLowerCase().includes(q);
      const matchDept = student.departmentName.toLowerCase().includes(q);
      const matchProg = student.programme.toLowerCase().includes(q);
      return matchName || matchRoll || matchEmail || matchDept || matchProg;
    }
    return true;
  });

  const pendingAlumniCount = allScopedAlumni.filter((a) => a.status === 'PENDING').length;
  const approvedAlumniCount = allScopedAlumni.filter((a) => a.status === 'APPROVED').length;
  const rejectedAlumniCount = allScopedAlumni.filter((a) => a.status === 'REJECTED').length;

  const pendingStudentCount = allScopedStudents.filter((s) => s.status === 'PENDING').length;
  const approvedStudentCount = allScopedStudents.filter((s) => s.status === 'APPROVED').length;
  const rejectedStudentCount = allScopedStudents.filter((s) => s.status === 'REJECTED').length;

  const currentPendingCount = activeSection === 'ALUMNI' ? pendingAlumniCount : pendingStudentCount;
  const currentApprovedCount = activeSection === 'ALUMNI' ? approvedAlumniCount : approvedStudentCount;
  const currentRejectedCount = activeSection === 'ALUMNI' ? rejectedAlumniCount : rejectedStudentCount;
  const currentTotalCount = activeSection === 'ALUMNI' ? allScopedAlumni.length : allScopedStudents.length;

  // Alumni handlers
  const handleOpenApprove = (record: AlumniRecord) => {
    setSelectedAlumni(record);
    setActionNotes('');
    setActionError(null);
    setApproveModalOpen(true);
  };

  const handleConfirmApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAlumni) return;

    const result = await approveAlumni(selectedAlumni.id, actionNotes);
    if (result.success) {
      setApproveModalOpen(false);
      setSelectedAlumni(null);
    } else {
      setActionError(result.error || 'Failed to approve alumni');
    }
  };

  const handleOpenReject = (record: AlumniRecord) => {
    setSelectedAlumni(record);
    setRejectReason('');
    setActionError(null);
    setRejectModalOpen(true);
  };

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAlumni) return;

    if (!rejectReason.trim()) {
      setActionError('Please provide a specific reason for rejection');
      return;
    }

    const result = await rejectAlumni(selectedAlumni.id, rejectReason);
    if (result.success) {
      setRejectModalOpen(false);
      setSelectedAlumni(null);
    } else {
      setActionError(result.error || 'Failed to reject alumni');
    }
  };

  // Student handlers
  const handleOpenApproveStudent = (student: StudentRecord) => {
    setSelectedStudent(student);
    setStudentNotes('');
    setStudentError(null);
    setStudentApproveOpen(true);
  };

  const handleConfirmApproveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    const result = await approveStudent(selectedStudent.id, studentNotes);
    if (result.success) {
      setStudentApproveOpen(false);
      setSelectedStudent(null);
    } else {
      setStudentError(result.error || 'Failed to approve student');
    }
  };

  const handleOpenRejectStudent = (student: StudentRecord) => {
    setSelectedStudent(student);
    setStudentReason('');
    setStudentError(null);
    setStudentRejectOpen(true);
  };

  const handleConfirmRejectStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    if (!studentReason.trim()) {
      setStudentError('Please provide a reason for rejecting student registration');
      return;
    }

    const result = await rejectStudent(selectedStudent.id, studentReason);
    if (result.success) {
      setStudentRejectOpen(false);
      setSelectedStudent(null);
    } else {
      setStudentError(result.error || 'Failed to reject student');
    }
  };

  const getStatusBadge = (status: AlumniStatus | StudentStatus) => {
    switch (status) {
      case 'PENDING':
        return (
          <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-950/80 text-amber-300 border border-amber-500/40">
            Pending Review
          </span>
        );
      case 'APPROVED':
        return (
          <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
            Approved
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-red-950/80 text-red-300 border border-red-500/40">
            Rejected
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Approvals and Verification
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            {isSuper
              ? 'University-wide verification queue for alumni and student portal accounts across all 32 departments.'
              : `Verification queue for ${currentUser.departmentName}. Approvals grant exclusive portal access.`}
          </p>
        </div>
      </div>

      {/* Target Registrations Selector: Alumni vs Students */}
      <div className="flex border-b border-neutral-800 gap-2">
        <button
          type="button"
          onClick={() => {
            setActiveSection('ALUMNI');
            setActiveStatus('PENDING');
          }}
          className={`pb-3 px-4 text-xs font-semibold uppercase tracking-wider cursor-pointer border-b-2 transition-colors flex items-center gap-2 ${
            activeSection === 'ALUMNI'
              ? 'border-blue-500 text-white'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
          style={{ borderRadius: 0 }}
        >
          <span>Alumni Registrations</span>
          <span className="bg-neutral-800 text-neutral-300 px-2 py-0.5 text-[10px]">
            {pendingAlumniCount} Pending
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveSection('STUDENTS');
            setActiveStatus('PENDING');
          }}
          className={`pb-3 px-4 text-xs font-semibold uppercase tracking-wider cursor-pointer border-b-2 transition-colors flex items-center gap-2 ${
            activeSection === 'STUDENTS'
              ? 'border-blue-500 text-white'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
          style={{ borderRadius: 0 }}
        >
          <span>Student Registrations</span>
          <span className="bg-amber-950/70 border border-amber-600/40 text-amber-300 px-2 py-0.5 text-[10px]">
            {pendingStudentCount} Pending
          </span>
        </button>
      </div>

      {/* Filters and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Status Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveStatus('PENDING')}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer border-0 flex items-center gap-2 ${
              activeStatus === 'PENDING'
                ? 'bg-amber-600 text-white'
                : 'bg-[#121824] text-neutral-300 hover:text-white'
            }`}
            style={{ borderRadius: 0 }}
          >
            <span>Pending Review</span>
            <span className="bg-black/30 px-1.5 py-0.5 text-[10px] font-bold">
              {currentPendingCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveStatus('APPROVED')}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer border-0 flex items-center gap-2 ${
              activeStatus === 'APPROVED'
                ? 'bg-emerald-600 text-white'
                : 'bg-[#121824] text-neutral-300 hover:text-white'
            }`}
            style={{ borderRadius: 0 }}
          >
            <span>Approved</span>
            <span className="bg-black/30 px-1.5 py-0.5 text-[10px] font-bold">
              {currentApprovedCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveStatus('REJECTED')}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer border-0 flex items-center gap-2 ${
              activeStatus === 'REJECTED'
                ? 'bg-red-700 text-white'
                : 'bg-[#121824] text-neutral-300 hover:text-white'
            }`}
            style={{ borderRadius: 0 }}
          >
            <span>Rejected</span>
            <span className="bg-black/30 px-1.5 py-0.5 text-[10px] font-bold">
              {currentRejectedCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveStatus('ALL')}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer border-0 ${
              activeStatus === 'ALL'
                ? 'bg-blue-600 text-white'
                : 'bg-[#121824] text-neutral-300 hover:text-white'
            }`}
            style={{ borderRadius: 0 }}
          >
            All ({currentTotalCount})
          </button>
        </div>

        {/* Search & Department Selector */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {isSuper && (
            <select
              value={selectedDeptFilter}
              onChange={(e) => setSelectedDeptFilter(e.target.value)}
              className="bg-[#121824] border border-neutral-700 text-neutral-200 text-xs px-3 py-2 focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            >
              <option value="ALL">All 32 Departments</option>
              {TEZPUR_UNIVERSITY_DEPARTMENTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}

          <input
            type="text"
            placeholder={
              activeSection === 'ALUMNI'
                ? 'Search alumni by name, batch, org...'
                : 'Search student by name, roll number, dept...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-[#121824] border border-neutral-700 text-white text-xs px-3 py-2 focus:outline-none focus:border-blue-500 w-full sm:w-64"
            style={{ borderRadius: 0 }}
          />
        </div>
      </div>

      {/* SECTION 1: ALUMNI TABLE */}
      {activeSection === 'ALUMNI' && (
        <div className="border border-neutral-800 bg-[#0c1017]">
          {filteredAlumni.length === 0 ? (
            <div className="p-12 text-center text-neutral-400">
              <p className="text-sm font-medium">No alumni records found.</p>
              <p className="text-xs text-neutral-500 mt-1">
                Try switching the status tab or clearing your search filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-neutral-300">
                <thead className="bg-[#121824] text-neutral-400 font-semibold border-b border-neutral-800 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Alumni Profile</th>
                    <th className="py-3 px-4">Department & Degree</th>
                    <th className="py-3 px-4">Current Role</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Registered</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60">
                  {filteredAlumni.map((record) => (
                    <tr key={record.id} className="hover:bg-[#121824]/50 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white text-sm">{record.fullName}</div>
                        <div className="text-neutral-400 text-[11px]">{record.email}</div>
                        {record.linkedIn && (
                          <a
                            href={record.linkedIn}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-400 hover:text-blue-300 text-[10px] inline-flex items-center gap-1 mt-0.5"
                          >
                            LinkedIn Profile &rarr;
                          </a>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-white">{record.departmentName}</div>
                        <div className="text-neutral-400 text-[11px]">
                          {record.programme} · Batch {record.batch} ({record.graduationYear})
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-neutral-200 font-medium">{record.currentDesignation}</div>
                        <div className="text-neutral-400 text-[11px]">{record.currentOrganization}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div>{record.city}, {record.country}</div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-neutral-400">
                        {new Date(record.registeredAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {getStatusBadge(record.status)}
                        {record.passCertificateName && (
                          <div className="mt-1">
                            <span className="inline-block px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider bg-blue-950/80 text-blue-300 border border-blue-700/40">
                              Certificate Attached
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedAlumni(record);
                              setDetailModalOpen(true);
                            }}
                            className="px-2.5 py-1.5 text-xs bg-[#151c2a] hover:bg-[#1e2738] text-neutral-200 border border-neutral-700 cursor-pointer"
                            style={{ borderRadius: 0 }}
                          >
                            Review
                          </button>

                          {record.status === 'PENDING' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenApprove(record)}
                                className="px-2.5 py-1.5 text-xs bg-emerald-700 hover:bg-emerald-600 text-white font-semibold cursor-pointer border-0"
                                style={{ borderRadius: 0 }}
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenReject(record)}
                                className="px-2.5 py-1.5 text-xs bg-red-800 hover:bg-red-700 text-white font-semibold cursor-pointer border-0"
                                style={{ borderRadius: 0 }}
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: STUDENT TABLE */}
      {activeSection === 'STUDENTS' && (
        <div className="border border-neutral-800 bg-[#0c1017]">
          {filteredStudents.length === 0 ? (
            <div className="p-12 text-center text-neutral-400">
              <p className="text-sm font-medium">No student records found.</p>
              <p className="text-xs text-neutral-500 mt-1">
                Try switching the status tab or clearing your search filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-neutral-300">
                <thead className="bg-[#121824] text-neutral-400 font-semibold border-b border-neutral-800 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Roll Number</th>
                    <th className="py-3 px-4">Student Name & Email</th>
                    <th className="py-3 px-4">Department & School</th>
                    <th className="py-3 px-4">Degree & Semester</th>
                    <th className="py-3 px-4">Registered At</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60">
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-[#121824]/50 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-400 text-xs">
                        {student.rollNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white text-sm">{student.fullName}</div>
                        <div className="text-neutral-400 text-[11px]">{student.email}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-white">{student.departmentName}</div>
                        <div className="text-neutral-400 text-[11px]">{student.schoolName}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-neutral-200 font-medium">{student.programme}</div>
                        <div className="text-neutral-400 text-[11px]">
                          {student.currentSemester} · Batch {student.batch}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-neutral-400">
                        {new Date(student.registeredAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {getStatusBadge(student.status)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedStudent(student);
                              setStudentDetailOpen(true);
                            }}
                            className="px-2.5 py-1.5 text-xs bg-[#151c2a] hover:bg-[#1e2738] text-neutral-200 border border-neutral-700 cursor-pointer"
                            style={{ borderRadius: 0 }}
                          >
                            Details
                          </button>

                          {student.status === 'PENDING' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenApproveStudent(student)}
                                className="px-2.5 py-1.5 text-xs bg-emerald-700 hover:bg-emerald-600 text-white font-semibold cursor-pointer border-0"
                                style={{ borderRadius: 0 }}
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenRejectStudent(student)}
                                className="px-2.5 py-1.5 text-xs bg-red-800 hover:bg-red-700 text-white font-semibold cursor-pointer border-0"
                                style={{ borderRadius: 0 }}
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ================= MODALS ================= */}

      {/* Alumni Detail Modal */}
      {selectedAlumni && (
        <Modal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title={`Alumni Record: ${selectedAlumni.fullName}`}
        >
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div>
                <div className="text-base font-bold text-white">{selectedAlumni.fullName}</div>
                <div className="text-neutral-400">{selectedAlumni.email} · {selectedAlumni.phone}</div>
              </div>
              <div>{getStatusBadge(selectedAlumni.status)}</div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#121824] p-3 border border-neutral-800">
              <div>
                <span className="text-neutral-400 text-[11px] block">Department</span>
                <span className="text-white font-medium">{selectedAlumni.departmentName}</span>
              </div>
              <div>
                <span className="text-neutral-400 text-[11px] block">School</span>
                <span className="text-white font-medium">{selectedAlumni.schoolName}</span>
              </div>
              <div>
                <span className="text-neutral-400 text-[11px] block">Programme & Batch</span>
                <span className="text-white font-medium">
                  {selectedAlumni.programme} ({selectedAlumni.batch})
                </span>
              </div>
              <div>
                <span className="text-neutral-400 text-[11px] block">Graduation Year</span>
                <span className="text-white font-medium">{selectedAlumni.graduationYear}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#121824] p-3 border border-neutral-800">
              <div>
                <span className="text-neutral-400 text-[11px] block">Current Organization</span>
                <span className="text-white font-medium">{selectedAlumni.currentOrganization}</span>
              </div>
              <div>
                <span className="text-neutral-400 text-[11px] block">Designation</span>
                <span className="text-white font-medium">{selectedAlumni.currentDesignation}</span>
              </div>
              <div>
                <span className="text-neutral-400 text-[11px] block">Location</span>
                <span className="text-white font-medium">{selectedAlumni.city}, {selectedAlumni.country}</span>
              </div>
              <div>
                <span className="text-neutral-400 text-[11px] block">Alumni Dashboard ID</span>
                <span className="text-blue-400 font-mono font-medium">{selectedAlumni.dashboardId || 'Not assigned yet'}</span>
              </div>
            </div>

            {selectedAlumni.bio && (
              <div>
                <span className="text-neutral-400 text-[11px] block mb-1">Biography</span>
                <p className="bg-[#121824] p-3 text-neutral-300 leading-relaxed border border-neutral-800">
                  {selectedAlumni.bio}
                </p>
              </div>
            )}

            <div>
              <span className="text-neutral-400 text-[11px] block mb-1">
                University Pass Certificate (Verification Document)
              </span>
              {loadingCertUrl ? (
                <div className="bg-[#121824] p-3 text-neutral-400 border border-neutral-800 text-xs">
                  Generating secure Storage preview link...
                </div>
              ) : signedCertUrl ? (
                <div className="bg-[#121824] p-3 border border-blue-800/40 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white font-semibold truncate">
                      {selectedAlumni.passCertificateName || 'Pass Certificate'}
                    </span>
                    <a
                      href={signedCertUrl}
                      download={selectedAlumni.passCertificateName || 'pass-certificate'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold no-underline whitespace-nowrap"
                    >
                      Open / Download
                    </a>
                  </div>
                  {selectedAlumni.passCertificateType?.startsWith('image/') && (
                    <img
                      src={signedCertUrl}
                      alt="Uploaded University Pass Certificate"
                      className="max-h-56 w-auto border border-neutral-700"
                    />
                  )}
                </div>
              ) : (
                <div className="bg-[#121824] p-3 text-neutral-500 border border-neutral-800">
                  {selectedAlumni.passCertificateName
                    ? `Uploaded file "${selectedAlumni.passCertificateName}" could not be previewed (signed URL unavailable).`
                    : 'No pass certificate uploaded with this record.'}
                </div>
              )}
            </div>

            {selectedAlumni.reviewNotes && (
              <div>
                <span className="text-neutral-400 text-[11px] block mb-1">Audit / Review Notes</span>
                <p className="bg-[#121824] p-3 text-neutral-300 leading-relaxed border border-neutral-800">
                  {selectedAlumni.reviewNotes}
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-neutral-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDetailModalOpen(false)}
                className="bg-neutral-800 hover:bg-neutral-700 text-white text-xs px-4 py-2 border-0 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Alumni Approve Modal */}
      {selectedAlumni && (
        <Modal
          isOpen={approveModalOpen}
          onClose={() => setApproveModalOpen(false)}
          title={`Approve Alumni: ${selectedAlumni.fullName}`}
        >
          <form onSubmit={handleConfirmApprove} className="flex flex-col gap-4 text-xs">
            {actionError && (
              <div className="p-3 bg-red-950/40 border border-red-800 text-red-200">
                {actionError}
              </div>
            )}

            <p className="text-neutral-300 leading-relaxed">
              You are about to verify and approve <strong>{selectedAlumni.fullName}</strong> ({selectedAlumni.programme}, {selectedAlumni.departmentName}).
            </p>

            {selectedAlumni.passCertificateDataUrl && (
              <div className="p-3 bg-[#121824] border border-blue-800/40 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase font-bold text-blue-300">
                    Attached Pass Certificate
                  </div>
                  <div className="text-white truncate">{selectedAlumni.passCertificateName}</div>
                </div>
                <a
                  href={selectedAlumni.passCertificateDataUrl}
                  download={selectedAlumni.passCertificateName || 'pass-certificate'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold no-underline flex-shrink-0"
                >
                  Inspect Document
                </a>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Verification Note (Optional)
              </label>
              <textarea
                rows={3}
                value={actionNotes}
                onChange={(e) => setActionNotes(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white p-3 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div className="pt-3 border-t border-neutral-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setApproveModalOpen(false)}
                className="bg-transparent hover:bg-neutral-800 text-neutral-300 text-xs px-4 py-2 border border-neutral-700 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider px-5 py-2 border-0 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Confirm Approval &rarr;
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Alumni Reject Modal */}
      {selectedAlumni && (
        <Modal
          isOpen={rejectModalOpen}
          onClose={() => setRejectModalOpen(false)}
          title={`Reject Alumni Submission: ${selectedAlumni.fullName}`}
        >
          <form onSubmit={handleConfirmReject} className="flex flex-col gap-4 text-xs">
            {actionError && (
              <div className="p-3 bg-red-950/40 border border-red-800 text-red-200">
                {actionError}
              </div>
            )}

            <p className="text-neutral-300 leading-relaxed">
              Please state why this registration for <strong>{selectedAlumni.fullName}</strong> ({selectedAlumni.departmentName}) is being rejected.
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
                onClick={() => setRejectModalOpen(false)}
                className="bg-transparent hover:bg-neutral-800 text-neutral-300 text-xs px-4 py-2 border border-neutral-700 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-red-700 hover:bg-red-800 text-white font-bold text-xs uppercase tracking-wider px-5 py-2 border-0 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Confirm Rejection
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Student Detail Modal */}
      {selectedStudent && (
        <Modal
          isOpen={studentDetailOpen}
          onClose={() => setStudentDetailOpen(false)}
          title={`Student Record: ${selectedStudent.fullName} (${selectedStudent.rollNumber})`}
        >
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div>
                <div className="text-base font-bold text-white">{selectedStudent.fullName}</div>
                <div className="text-blue-400 font-mono text-xs">{selectedStudent.rollNumber}</div>
                <div className="text-neutral-400">{selectedStudent.email}</div>
              </div>
              <div>{getStatusBadge(selectedStudent.status)}</div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#121824] p-3 border border-neutral-800">
              <div>
                <span className="text-neutral-400 text-[11px] block">Department</span>
                <span className="text-white font-medium">{selectedStudent.departmentName}</span>
              </div>
              <div>
                <span className="text-neutral-400 text-[11px] block">School</span>
                <span className="text-white font-medium">{selectedStudent.schoolName}</span>
              </div>
              <div>
                <span className="text-neutral-400 text-[11px] block">Degree Programme</span>
                <span className="text-white font-medium">{selectedStudent.programme}</span>
              </div>
              <div>
                <span className="text-neutral-400 text-[11px] block">Current Semester & Batch</span>
                <span className="text-white font-medium">
                  {selectedStudent.currentSemester} · Batch {selectedStudent.batch}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#121824] p-3 border border-neutral-800">
              <div>
                <span className="text-neutral-400 text-[11px] block">Registered On</span>
                <span className="text-white font-medium">
                  {new Date(selectedStudent.registeredAt).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-neutral-400 text-[11px] block">Reviewed By</span>
                <span className="text-white font-medium">{selectedStudent.reviewedBy || 'Not reviewed yet'}</span>
              </div>
            </div>

            {selectedStudent.reviewNotes && (
              <div>
                <span className="text-neutral-400 text-[11px] block mb-1">Review Notes</span>
                <p className="bg-[#121824] p-3 text-neutral-300 leading-relaxed border border-neutral-800">
                  {selectedStudent.reviewNotes}
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-neutral-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setStudentDetailOpen(false)}
                className="bg-neutral-800 hover:bg-neutral-700 text-white text-xs px-4 py-2 border-0 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Student Approve Modal */}
      {selectedStudent && (
        <Modal
          isOpen={studentApproveOpen}
          onClose={() => setStudentApproveOpen(false)}
          title={`Approve Student: ${selectedStudent.fullName}`}
        >
          <form onSubmit={handleConfirmApproveStudent} className="flex flex-col gap-4 text-xs">
            {studentError && (
              <div className="p-3 bg-red-950/40 border border-red-800 text-red-200">
                {studentError}
              </div>
            )}

            <p className="text-neutral-300 leading-relaxed">
              You are approving student portal access for <strong>{selectedStudent.fullName}</strong> (Roll: {selectedStudent.rollNumber}, {selectedStudent.departmentName}).
            </p>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Approval Note (Optional)
              </label>
              <textarea
                rows={3}
                value={studentNotes}
                onChange={(e) => setStudentNotes(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white p-3 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div className="pt-3 border-t border-neutral-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setStudentApproveOpen(false)}
                className="bg-transparent hover:bg-neutral-800 text-neutral-300 text-xs px-4 py-2 border border-neutral-700 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider px-5 py-2 border-0 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Confirm Approval &rarr;
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Student Reject Modal */}
      {selectedStudent && (
        <Modal
          isOpen={studentRejectOpen}
          onClose={() => setStudentRejectOpen(false)}
          title={`Reject Student: ${selectedStudent.fullName}`}
        >
          <form onSubmit={handleConfirmRejectStudent} className="flex flex-col gap-4 text-xs">
            {studentError && (
              <div className="p-3 bg-red-950/40 border border-red-800 text-red-200">
                {studentError}
              </div>
            )}

            <p className="text-neutral-300 leading-relaxed">
              State the reason for rejecting student access for <strong>{selectedStudent.fullName}</strong> ({selectedStudent.rollNumber}).
            </p>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Rejection Reason *
              </label>
              <textarea
                required
                rows={3}
                value={studentReason}
                onChange={(e) => setStudentReason(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white p-3 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div className="pt-3 border-t border-neutral-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setStudentRejectOpen(false)}
                className="bg-transparent hover:bg-neutral-800 text-neutral-300 text-xs px-4 py-2 border border-neutral-700 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-red-700 hover:bg-red-800 text-white font-bold text-xs uppercase tracking-wider px-5 py-2 border-0 cursor-pointer"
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

export default AlumniApprovalView;
