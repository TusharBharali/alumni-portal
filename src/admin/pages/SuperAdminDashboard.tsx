import React from 'react';
import { useAdminStore } from '../adminStore';
import { TEZPUR_UNIVERSITY_DEPARTMENTS, TEZPUR_UNIVERSITY_SCHOOLS } from '../departmentsData';
import { AdminTab } from '../components/AdminSidebar';

interface SuperAdminDashboardProps {
  onNavigate: (tab: AdminTab, section?: 'ALUMNI' | 'STUDENTS') => void;
  onOpenCreateSubAdmin: (departmentId?: string) => void;
}

export const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({
  onNavigate,
  onOpenCreateSubAdmin,
}) => {
  const { alumni, students, users, approveAlumni, rejectAlumni, approveStudent, rejectStudent } =
    useAdminStore();

  const totalAlumni = alumni.length;
  const pendingAlumni = alumni.filter((a) => a.status === 'PENDING');
  const approvedAlumni = alumni.filter((a) => a.status === 'APPROVED');
  const pendingStudents = students.filter((s) => s.status === 'PENDING');
  const subAdmins = users.filter((u) => u.role === 'DEPT_ADMIN');

  return (
    <div className="flex flex-col gap-6">
      {/* Page Title & Super Admin Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white mb-1">
            Super Administrator Control Center
          </h1>
          <p className="text-xs text-neutral-400">
            University-wide overview across all 32 departments of Tezpur University.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenCreateSubAdmin()}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs uppercase tracking-wider px-4 py-2.5 transition-colors cursor-pointer border-0 flex items-center gap-1.5"
            style={{ borderRadius: 0 }}
          >
            <span>+</span> Create Department Sub-Admin
          </button>
          <button
            type="button"
            onClick={() => onNavigate('approvals', 'ALUMNI')}
            className="bg-[#121824] hover:bg-[#1a2333] text-neutral-200 border border-neutral-700 text-xs font-semibold uppercase tracking-wider px-4 py-2.5 transition-colors cursor-pointer"
            style={{ borderRadius: 0 }}
          >
            Review Approvals ({pendingAlumni.length + pendingStudents.length})
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#0c1017] border border-neutral-800 p-4" style={{ borderRadius: 0 }}>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">
            Total Alumni
          </div>
          <div className="text-3xl font-bold text-white mb-1">{totalAlumni}</div>
          <div className="text-[11px] text-neutral-500">Registered across all batches</div>
        </div>

        <div className="bg-[#0c1017] border border-amber-800/40 p-4" style={{ borderRadius: 0 }}>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300 mb-1">
            Pending Approvals
          </div>
          <div className="text-3xl font-bold text-amber-400 mb-1">
            {pendingAlumni.length + pendingStudents.length}
          </div>
          <div className="text-[11px] text-amber-200/60">
            {pendingAlumni.length} Alumni · {pendingStudents.length} Students
          </div>
        </div>

        <div className="bg-[#0c1017] border border-emerald-800/40 p-4" style={{ borderRadius: 0 }}>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300 mb-1">
            Verified Alumni
          </div>
          <div className="text-3xl font-bold text-emerald-400 mb-1">{approvedAlumni.length}</div>
          <div className="text-[11px] text-emerald-200/60">Approved community members</div>
        </div>

        <div className="bg-[#0c1017] border border-blue-800/40 p-4" style={{ borderRadius: 0 }}>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-300 mb-1">
            Department Admins
          </div>
          <div className="text-3xl font-bold text-blue-400 mb-1">{subAdmins.length}</div>
          <div className="text-[11px] text-blue-200/60">
            Assigned across {TEZPUR_UNIVERSITY_DEPARTMENTS.length} departments
          </div>
        </div>
      </div>

      {/* Pending Approvals Queue (Quick Review) */}
      <div className="bg-[#0c1017] border border-neutral-800 p-5" style={{ borderRadius: 0 }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Pending Alumni Approvals
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Alumni awaiting verification. As Super Admin, you can approve or reject alumni from any department.
            </p>
          </div>
          {pendingAlumni.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('approvals')}
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold bg-transparent border-0 cursor-pointer"
            >
              View Full Queue ({pendingAlumni.length}) →
            </button>
          )}
        </div>

        {pendingAlumni.length === 0 ? (
          <div className="p-8 text-center text-xs text-neutral-500 bg-[#080b11] border border-neutral-800">
            No pending alumni registrations at this time. All submissions have been processed!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#080b11] text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800">
                <tr>
                  <th className="p-3 font-semibold">Alumni Name</th>
                  <th className="p-3 font-semibold">Department</th>
                  <th className="p-3 font-semibold">Programme / Batch</th>
                  <th className="p-3 font-semibold">Organization</th>
                  <th className="p-3 font-semibold">Registered</th>
                  <th className="p-3 font-semibold text-right">Super Admin Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800">
                {pendingAlumni.slice(0, 5).map((record) => (
                  <tr key={record.id} className="hover:bg-[#121824]/60 transition-colors">
                    <td className="p-3">
                      <div className="font-semibold text-white">{record.fullName}</div>
                      <div className="text-[11px] text-neutral-400">{record.email}</div>
                    </td>
                    <td className="p-3">
                      <span className="text-neutral-200 font-medium">{record.departmentName}</span>
                    </td>
                    <td className="p-3">
                      <div className="text-neutral-200">{record.programme}</div>
                      <div className="text-[11px] text-neutral-400">Class of {record.graduationYear}</div>
                    </td>
                    <td className="p-3">
                      <div className="text-neutral-200">{record.currentDesignation}</div>
                      <div className="text-[11px] text-neutral-400">{record.currentOrganization}</div>
                    </td>
                    <td className="p-3 text-neutral-400">
                      {new Date(record.registeredAt).toLocaleDateString()}
                    </td>
                    <td className="p-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => approveAlumni(record.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] px-3 py-1 cursor-pointer border-0"
                          style={{ borderRadius: 0 }}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectAlumni(record.id, 'Information could not be verified by Super Admin')}
                          className="bg-red-900/60 hover:bg-red-800 text-red-200 font-semibold text-[11px] px-3 py-1 cursor-pointer border border-red-700/50"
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

      {/* Pending Student Approvals Queue (Quick Review) */}
      <div className="bg-[#0c1017] border border-neutral-800 p-5" style={{ borderRadius: 0 }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Pending Student Gateway Registrations
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Enrolled students requesting access to department events, mentorship, and alumni jobs.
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
          <div className="p-6 text-center text-xs text-neutral-500 bg-[#080b11] border border-neutral-800">
            No pending student registrations at this time.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#080b11] text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800">
                <tr>
                  <th className="p-3 font-semibold">Roll Number</th>
                  <th className="p-3 font-semibold">Student Name</th>
                  <th className="p-3 font-semibold">Department</th>
                  <th className="p-3 font-semibold">Programme</th>
                  <th className="p-3 font-semibold text-right">Super Admin Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800">
                {pendingStudents.slice(0, 5).map((student) => (
                  <tr key={student.id} className="hover:bg-[#121824]/60 transition-colors">
                    <td className="p-3 font-mono font-bold text-blue-400">{student.rollNumber}</td>
                    <td className="p-3">
                      <div className="font-semibold text-white">{student.fullName}</div>
                      <div className="text-[11px] text-neutral-400">{student.email}</div>
                    </td>
                    <td className="p-3 text-neutral-200">{student.departmentName}</td>
                    <td className="p-3 text-neutral-300">
                      {student.programme} ({student.currentSemester})
                    </td>
                    <td className="p-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => approveStudent(student.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] px-3 py-1 cursor-pointer border-0"
                          style={{ borderRadius: 0 }}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            rejectStudent(student.id, 'Enrollment could not be verified by Super Admin')
                          }
                          className="bg-red-900/60 hover:bg-red-800 text-red-200 font-semibold text-[11px] px-3 py-1 cursor-pointer border border-red-700/50"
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

      {/* Department Breakdown & Sub-Admin Coverage */}
      <div className="bg-[#0c1017] border border-neutral-800 p-5" style={{ borderRadius: 0 }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Official University Departments & Sub-Admin Assignment
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Live status from Tezpur University (tezu.ernet.in). Create sub-admins to delegate department-specific alumni approvals.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('subadmins')}
            className="text-xs text-blue-400 hover:text-blue-300 font-semibold bg-transparent border-0 cursor-pointer"
          >
            Manage Sub-Admins ({subAdmins.length}) →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TEZPUR_UNIVERSITY_SCHOOLS.map((school) => {
            const deptsInSchool = TEZPUR_UNIVERSITY_DEPARTMENTS.filter(
              (d) => d.schoolId === school.id
            );

            return (
              <div key={school.id} className="bg-[#080b11] border border-neutral-800 p-4" style={{ borderRadius: 0 }}>
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-neutral-800">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400">
                    {school.name} ({school.code})
                  </h4>
                  <span className="text-[10px] text-neutral-500">
                    {deptsInSchool.length} Departments
                  </span>
                </div>

                <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
                  {deptsInSchool.map((dept) => {
                    const assignedAdmin = users.find(
                      (u) => u.role === 'DEPT_ADMIN' && u.departmentId === dept.id
                    );
                    const deptAlumni = alumni.filter((a) => a.departmentId === dept.id);
                    const deptPending = deptAlumni.filter((a) => a.status === 'PENDING').length;

                    return (
                      <div
                        key={dept.id}
                        className="p-2.5 bg-[#0f141f] border border-neutral-800/80 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-semibold text-white">{dept.name}</div>
                          <div className="text-[11px] text-neutral-400 flex items-center gap-2 mt-0.5">
                            {assignedAdmin ? (
                              <span className="text-emerald-400 flex items-center gap-1">
                                Admin: {assignedAdmin.name}
                              </span>
                            ) : (
                              <span className="text-neutral-500 italic">No Sub-Admin assigned</span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 text-right">
                          <div>
                            <div className="font-semibold text-neutral-200">
                              {deptAlumni.length} Alumni
                            </div>
                            {deptPending > 0 ? (
                              <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 border border-amber-500/30">
                                {deptPending} Pending
                              </span>
                            ) : (
                              <span className="text-[10px] text-neutral-500">0 pending</span>
                            )}
                          </div>

                          {!assignedAdmin && (
                            <button
                              type="button"
                              onClick={() => onOpenCreateSubAdmin(dept.id)}
                              className="text-[10px] bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white px-2 py-1 transition-colors border border-blue-500/30 cursor-pointer"
                              style={{ borderRadius: 0 }}
                              title={`Create Sub-Admin for ${dept.name}`}
                            >
                              + Assign
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;

