import React, { useState } from 'react';
import { useAdminStore } from '../adminStore';
import { TEZPUR_UNIVERSITY_DEPARTMENTS, TEZPUR_UNIVERSITY_SCHOOLS } from '../departmentsData';
import Modal from '../components/Modal';
import { AdminUser } from '../types';

export const SubAdminManagement: React.FC = () => {
  const {
    currentUser,
    users,
    createSubAdmin,
    toggleSubAdminStatus,
    deleteSubAdmin,
    resetSubAdminPassword,
  } = useAdminStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('admin123');
  const [selectedDeptId, setSelectedDeptId] = useState(TEZPUR_UNIVERSITY_DEPARTMENTS[0].id);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Reset Password Modal
  const [resetModalUser, setResetModalUser] = useState<AdminUser | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSchool, setFilterSchool] = useState('ALL');

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);

  if (!currentUser || currentUser.role !== 'SUPER_ADMIN') {
    return (
      <div className="p-8 text-center bg-[#0c1017] border border-red-900/40 text-red-300 text-xs" style={{ borderRadius: 0 }}>
        Access Restricted: Only the Super Administrator has permission to view and manage Department Sub-Admins.
      </div>
    );
  }

  const subAdmins = users.filter((u) => u.role === 'DEPT_ADMIN');
  const assignedDeptIds = new Set(subAdmins.map((u) => u.departmentId));
  const unassignedCount = TEZPUR_UNIVERSITY_DEPARTMENTS.length - assignedDeptIds.size;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const result = await createSubAdmin({
      name,
      email,
      password,
      departmentId: selectedDeptId,
    });

    if (result.success) {
      setFormSuccess('Department Sub-Admin created successfully!');
      setName('');
      setEmail('');
      setPassword('admin123');
      setTimeout(() => {
        setModalOpen(false);
        setFormSuccess(null);
      }, 1000);
    } else {
      setFormError(result.error || 'Failed to create sub-admin');
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetModalUser) return;
    setResetError(null);
    setResetSuccess(null);

    const result = await resetSubAdminPassword(resetModalUser.id, newPassword);
    if (result.success) {
      setResetSuccess(`Password for ${resetModalUser.name} has been updated.`);
      setNewPassword('');
      setTimeout(() => {
        setResetModalUser(null);
        setResetSuccess(null);
      }, 1000);
    } else {
      setResetError(result.error || 'Failed to update password');
    }
  };

  // Filtered sub-admins
  const filteredSubAdmins = subAdmins.filter((sub) => {
    const matchesSearch =
      sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (sub.departmentName && sub.departmentName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesSchool =
      filterSchool === 'ALL' ||
      TEZPUR_UNIVERSITY_DEPARTMENTS.find((d) => d.id === sub.departmentId)?.schoolId === filterSchool;

    return matchesSearch && matchesSchool;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white mb-1">
            Department Sub-Administrators
          </h1>
          <p className="text-xs text-neutral-400">
            Super Administrator controls: Appoint, monitor, update passwords, and control department-level access rights across all 32 departments.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setFormSuccess(null);
            setModalOpen(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 border-0 transition-colors cursor-pointer"
          style={{ borderRadius: 0 }}
        >
          + Create New Sub-Admin
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0c1017] border border-neutral-800 p-4" style={{ borderRadius: 0 }}>
          <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Active Sub-Admins
          </div>
          <div className="text-2xl font-bold text-blue-400 mt-1">
            {subAdmins.filter((u) => u.status === 'ACTIVE').length}
          </div>
          <div className="text-[11px] text-neutral-500 mt-0.5">
            Operating department verification
          </div>
        </div>

        <div className="bg-[#0c1017] border border-neutral-800 p-4" style={{ borderRadius: 0 }}>
          <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Covered Departments
          </div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">
            {assignedDeptIds.size} / {TEZPUR_UNIVERSITY_DEPARTMENTS.length}
          </div>
          <div className="text-[11px] text-neutral-500 mt-0.5">
            Departments with appointed admin
          </div>
        </div>

        <div className="bg-[#0c1017] border border-neutral-800 p-4" style={{ borderRadius: 0 }}>
          <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Unassigned Departments
          </div>
          <div className="text-2xl font-bold text-amber-400 mt-1">
            {unassignedCount}
          </div>
          <div className="text-[11px] text-neutral-500 mt-0.5">
            Pending sub-admin appointment
          </div>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-[#0c1017] border border-neutral-800 p-3 flex flex-col md:flex-row gap-3 items-center justify-between" style={{ borderRadius: 0 }}>
        <input
          type="text"
          placeholder="Search by name, email, or department..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full md:w-80 bg-[#121824] border border-neutral-700 text-white px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500"
          style={{ borderRadius: 0 }}
        />

        <div className="flex items-center gap-2 w-full md:w-auto">
          <span className="text-xs text-neutral-400">School:</span>
          <select
            value={filterSchool}
            onChange={(e) => setFilterSchool(e.target.value)}
            className="bg-[#121824] border border-neutral-700 text-white text-xs px-3 py-1.5 focus:outline-none focus:border-blue-500"
            style={{ borderRadius: 0 }}
          >
            <option value="ALL">All Schools</option>
            {TEZPUR_UNIVERSITY_SCHOOLS.map((school) => (
              <option key={school.id} value={school.id}>
                {school.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sub-Admin Table */}
      <div className="bg-[#0c1017] border border-neutral-800 overflow-x-auto" style={{ borderRadius: 0 }}>
        {filteredSubAdmins.length === 0 ? (
          <div className="p-8 text-center text-xs text-neutral-400">
            No department sub-administrators match the search filters.
          </div>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#121824] text-neutral-300 border-b border-neutral-800 uppercase tracking-wider text-[10px]">
                <th className="p-3 font-semibold">Administrator Name</th>
                <th className="p-3 font-semibold">Assigned Department</th>
                <th className="p-3 font-semibold">School</th>
                <th className="p-3 font-semibold">Status</th>
                <th className="p-3 font-semibold">Created / Last Login</th>
                <th className="p-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {filteredSubAdmins.map((sub) => (
                <tr key={sub.id} className="hover:bg-[#121824]/60 transition-colors">
                  <td className="p-3">
                    <div className="font-semibold text-white">{sub.name}</div>
                    <div className="text-[11px] text-neutral-400">{sub.email}</div>
                  </td>
                  <td className="p-3">
                    <span className="font-semibold text-blue-300 bg-blue-950/40 px-2 py-0.5 border border-blue-800/40">
                      {sub.departmentName}
                    </span>
                  </td>
                  <td className="p-3 text-neutral-300">
                    {sub.schoolName}
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        sub.status === 'ACTIVE'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-red-500/15 text-red-300 border border-red-500/30'
                      }`}
                      style={{ borderRadius: 0 }}
                    >
                      {sub.status}
                    </span>
                  </td>
                  <td className="p-3 text-neutral-400 text-[11px]">
                    <div>Added: {new Date(sub.createdAt).toLocaleDateString()}</div>
                    <div>Login: {sub.lastLogin ? new Date(sub.lastLogin).toLocaleDateString() : 'Never'}</div>
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setResetModalUser(sub);
                          setNewPassword('');
                          setResetError(null);
                          setResetSuccess(null);
                        }}
                        className="bg-[#121824] hover:bg-[#1a2333] text-neutral-200 text-[11px] font-medium px-2.5 py-1 border border-neutral-700 transition-colors cursor-pointer"
                        style={{ borderRadius: 0 }}
                        title="Update sub-admin password"
                      >
                        Reset Password
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSubAdminStatus(sub.id)}
                        className="bg-[#121824] hover:bg-neutral-800 text-neutral-300 text-[11px] font-medium px-2.5 py-1 border border-neutral-700 transition-colors cursor-pointer"
                        style={{ borderRadius: 0 }}
                      >
                        {sub.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(sub)}
                        className="bg-red-950/40 hover:bg-red-900/60 text-red-300 text-[11px] font-medium px-2.5 py-1 border border-red-800/50 transition-colors cursor-pointer"
                        style={{ borderRadius: 0 }}
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* CREATE SUB-ADMIN MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Appoint New Department Sub-Administrator"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {formError && (
            <div className="p-3 bg-red-950/40 border border-red-800 text-red-200 text-xs" style={{ borderRadius: 0 }}>
              {formError}
            </div>
          )}

          {formSuccess && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs" style={{ borderRadius: 0 }}>
              {formSuccess}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Administrator Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Official University Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Initial Password
            </label>
            <input
              type="text"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500 font-mono"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Assigned Department (Authority Scope)
            </label>
            <select
              value={selectedDeptId}
              onChange={(e) => setSelectedDeptId(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            >
              {TEZPUR_UNIVERSITY_DEPARTMENTS.map((dept) => {
                const isAssigned = assignedDeptIds.has(dept.id);
                return (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.schoolName}) {isAssigned ? '[Active Admin Exists]' : ''}
                  </option>
                );
              })}
            </select>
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
              Create Account
            </button>
          </div>
        </form>
      </Modal>

      {/* RESET PASSWORD MODAL */}
      <Modal
        isOpen={!!resetModalUser}
        onClose={() => setResetModalUser(null)}
        title="Reset Sub-Admin Password"
        maxWidth="max-w-md"
      >
        {resetModalUser && (
          <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
            {resetError && (
              <div className="p-3 bg-red-950/40 border border-red-800 text-red-200 text-xs" style={{ borderRadius: 0 }}>
                {resetError}
              </div>
            )}
            {resetSuccess && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs" style={{ borderRadius: 0 }}>
                {resetSuccess}
              </div>
            )}

            <div className="text-xs text-neutral-300">
              Resetting password for <span className="font-semibold text-white">{resetModalUser.name}</span> ({resetModalUser.email}), Department of {resetModalUser.departmentName}.
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                New Password
              </label>
              <input
                type="text"
                required
                placeholder="Enter new password (min 6 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500 font-mono"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
              <button
                type="button"
                onClick={() => setResetModalUser(null)}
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
                Save New Password
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Revoke Sub-Admin Appointment"
        maxWidth="max-w-md"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-xs text-neutral-300 leading-relaxed">
              Are you sure you want to remove <span className="font-semibold text-white">{deleteTarget.name}</span> as administrator for <span className="font-semibold text-white">{deleteTarget.departmentName}</span>?
              They will immediately lose access to review alumni and publish department events.
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="bg-neutral-800 text-neutral-300 text-xs px-4 py-2 border-0 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteSubAdmin(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2 border-0 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                Confirm Removal
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default SubAdminManagement;
