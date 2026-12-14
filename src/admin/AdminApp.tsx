import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AdminStoreProvider, useAdminStore } from './adminStore';
import AdminNavbar from './components/AdminNavbar';
import AdminSidebar, { AdminTab } from './components/AdminSidebar';
import AdminLogin from './pages/AdminLogin';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import DeptAdminDashboard from './pages/DeptAdminDashboard';
import SubAdminManagement from './pages/SubAdminManagement';
import AlumniApprovalView from './pages/AlumniApprovalView';
import DepartmentsDirectoryView from './pages/DepartmentsDirectoryView';
import DepartmentContentManager from './pages/DepartmentContentManager';
import ChangePasswordView from './pages/ChangePasswordView';
import AuditLogsView from './pages/AuditLogsView';
import Modal from './components/Modal';
import { TEZPUR_UNIVERSITY_DEPARTMENTS } from './departmentsData';

const TAB_TO_PATH: Record<AdminTab, string> = {
  overview: '/admin',
  approvals: '/admin/approvals',
  content: '/admin/content',
  subadmins: '/admin/sub-admins',
  departments: '/admin/departments',
  logs: '/admin/logs',
  security: '/admin/security',
};

function getTabFromPath(pathname: string): AdminTab {
  if (pathname.startsWith('/admin/approvals') || pathname.startsWith('/admin/alumni-approval')) {
    return 'approvals';
  }
  if (pathname.startsWith('/admin/content')) return 'content';
  if (pathname.startsWith('/admin/sub-admins') || pathname.startsWith('/admin/subadmins')) {
    return 'subadmins';
  }
  if (pathname.startsWith('/admin/departments')) return 'departments';
  if (pathname.startsWith('/admin/logs')) return 'logs';
  if (pathname.startsWith('/admin/security') || pathname.startsWith('/admin/change-password')) {
    return 'security';
  }
  return 'overview';
}

const AdminAppContent: React.FC = () => {
  const { currentUser, createSubAdmin } = useAdminStore();
  const location = useLocation();
  const navigate = useNavigate();

  const currentTab = getTabFromPath(location.pathname);
  const approvalSectionParam = new URLSearchParams(location.search).get('section');
  const initialApprovalSection: 'ALUMNI' | 'STUDENTS' =
    approvalSectionParam === 'STUDENTS' ? 'STUDENTS' : 'ALUMNI';

  const handleSelectTab = (tab: AdminTab, section?: 'ALUMNI' | 'STUDENTS') => {
    if (tab === 'approvals' && section) {
      navigate(`${TAB_TO_PATH[tab]}?section=${section}`);
    } else {
      navigate(TAB_TO_PATH[tab]);
    }
  };

  // Quick sub-admin creation modal triggered from anywhere
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [subName, setSubName] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [subDeptId, setSubDeptId] = useState(TEZPUR_UNIVERSITY_DEPARTMENTS[0].id);
  const [quickError, setQuickError] = useState<string | null>(null);
  const [quickSuccess, setQuickSuccess] = useState<string | null>(null);

  if (!currentUser) {
    return <AdminLogin />;
  }

  const isSuper = currentUser.role === 'SUPER_ADMIN';

  const handleOpenQuickCreate = (preselectedDeptId?: string) => {
    setQuickError(null);
    setQuickSuccess(null);
    if (preselectedDeptId) {
      setSubDeptId(preselectedDeptId);
    }
    setQuickCreateOpen(true);
  };

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuickError(null);
    setQuickSuccess(null);

    const result = await createSubAdmin({
      name: subName,
      email: subEmail,
      departmentId: subDeptId,
    });

    if (result.success) {
      setQuickSuccess('Department Sub-Admin created successfully!');
      setSubName('');
      setSubEmail('');
      setTimeout(() => {
        setQuickCreateOpen(false);
        setQuickSuccess(null);
        handleSelectTab('subadmins');
      }, 1000);
    } else {
      setQuickError(result.error || 'Failed to create sub-admin');
    }
  };

  return (
    <div className="h-screen w-full overflow-hidden bg-[#05080e] text-neutral-200 flex flex-col font-sans">
      {/* Top Navigation */}
      <AdminNavbar />

      {/* Main Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Sidebar */}
        <AdminSidebar currentTab={currentTab} onSelectTab={(tab) => handleSelectTab(tab)} />

        {/* Dynamic Content Pane */}
        <main className="flex-1 p-6 overflow-y-auto min-h-0 bg-[#070a10]">
          {currentTab === 'overview' && (
            isSuper ? (
              <SuperAdminDashboard
                onNavigate={handleSelectTab}
                onOpenCreateSubAdmin={handleOpenQuickCreate}
              />
            ) : (
              <DeptAdminDashboard onNavigate={handleSelectTab} />
            )
          )}

          {currentTab === 'approvals' && (
            <AlumniApprovalView initialSection={initialApprovalSection} />
          )}

          {currentTab === 'content' && <DepartmentContentManager />}

          {currentTab === 'subadmins' && (
            isSuper ? (
              <SubAdminManagement />
            ) : (
              <div className="p-8 text-center bg-[#0c1017] border border-red-900/40 text-red-300 text-xs" style={{ borderRadius: 0 }}>
                Access Restricted: Only Super Administrator can manage department sub-admins.
              </div>
            )
          )}

          {currentTab === 'departments' && (
            <DepartmentsDirectoryView onOpenCreateSubAdmin={handleOpenQuickCreate} />
          )}

          {currentTab === 'logs' && <AuditLogsView />}

          {currentTab === 'security' && <ChangePasswordView />}
        </main>
      </div>

      {/* Global Quick Sub-Admin Creation Modal */}
      {isSuper && (
        <Modal
          isOpen={quickCreateOpen}
          onClose={() => setQuickCreateOpen(false)}
          title="Create Department Sub-Administrator"
        >
          <form onSubmit={handleQuickCreate} className="flex flex-col gap-4 text-xs">
            {quickError && (
              <div className="p-3 bg-red-950/40 border border-red-800 text-red-200" style={{ borderRadius: 0 }}>
                {quickError}
              </div>
            )}
            {quickSuccess && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-200" style={{ borderRadius: 0 }}>
                {quickSuccess}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Select Tezpur University Department *
              </label>
              <select
                required
                value={subDeptId}
                onChange={(e) => setSubDeptId(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              >
                {TEZPUR_UNIVERSITY_DEPARTMENTS.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.schoolName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Sub-Administrator Name *
              </label>
              <input
                type="text"
                required
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Official Email Address *
              </label>
              <input
                type="email"
                required
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
              <button
                type="button"
                onClick={() => setQuickCreateOpen(false)}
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
                Create Sub-Admin
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export const AdminApp: React.FC = () => {
  return (
    <AdminStoreProvider>
      <AdminAppContent />
    </AdminStoreProvider>
  );
};

export default AdminApp;
