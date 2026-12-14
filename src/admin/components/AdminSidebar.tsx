import React from 'react';
import { useAdminStore } from '../adminStore';

export type AdminTab =
  | 'overview'
  | 'approvals'
  | 'content'
  | 'subadmins'
  | 'departments'
  | 'logs'
  | 'security';

interface AdminSidebarProps {
  currentTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
}

interface NavItem {
  id: AdminTab;
  label: string;
  badge?: number;
  superOnly?: boolean;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ currentTab, onSelectTab }) => {
  const { currentUser, getScopedStats } = useAdminStore();

  if (!currentUser) return null;

  const isSuper = currentUser.role === 'SUPER_ADMIN';
  const stats = getScopedStats();

  const mainSectionItems: NavItem[] = [
    {
      id: 'overview',
      label: 'Dashboard Overview',
    },
    {
      id: 'approvals',
      label: 'Approvals & Verification',
      badge: stats.pending + (stats.pendingStudentsCount || 0),
    },
    {
      id: 'content',
      label: 'Department Events & Posts',
      badge: stats.eventsCount,
    },
  ];

  const adminSectionItems: NavItem[] = [
    {
      id: 'subadmins',
      label: 'Department Sub-Admins',
      badge: stats.subAdminsCount,
      superOnly: true,
    },
    {
      id: 'departments',
      label: 'Academic Departments',
    },
    {
      id: 'logs',
      label: 'System Audit Logs',
    },
  ];

  const settingsSectionItems: NavItem[] = [
    {
      id: 'security',
      label: 'Change Password',
    },
  ];

  const renderNavList = (items: NavItem[]) => {
    const visible = items.filter((item) => !item.superOnly || isSuper);

    return (
      <div className="flex flex-col gap-0.5">
        {visible.map((item) => {
          const active = currentTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex items-center justify-between px-3.5 py-2.5 text-xs text-left transition-colors cursor-pointer border-y-0 border-r-0 ${
                active
                  ? 'bg-[#151c2a] text-white font-semibold border-l-2 border-blue-500'
                  : 'text-neutral-300 hover:bg-[#101520] hover:text-white border-l-2 border-transparent'
              }`}
              style={{ borderRadius: 0 }}
            >
              <span className="tracking-wide">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'bg-[#1a2333] text-blue-300 border border-blue-500/30'
                  }`}
                  style={{ borderRadius: 0 }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <aside className="w-64 bg-[#0a0e16] border-r border-neutral-800 flex flex-col justify-between p-3 flex-shrink-0 h-full overflow-y-auto">
      <div className="flex flex-col gap-5">
        {/* Main Section */}
        <div>
          <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest px-3.5 mb-1.5">
            Operations
          </div>
          {renderNavList(mainSectionItems)}
        </div>

        {/* Administration Section */}
        <div>
          <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest px-3.5 mb-1.5">
            Administration
          </div>
          {renderNavList(adminSectionItems)}
        </div>

        {/* Account Security Section */}
        <div>
          <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest px-3.5 mb-1.5">
            Account Security
          </div>
          {renderNavList(settingsSectionItems)}
        </div>
      </div>

      {/* Scope Info Card at bottom */}
      <div
        className={`p-3 border text-xs ${
          isSuper
            ? 'bg-amber-950/20 border-amber-800/40 text-amber-200'
            : 'bg-blue-950/20 border-blue-800/40 text-blue-200'
        }`}
        style={{ borderRadius: 0 }}
      >
        <div className="font-semibold text-[11px] uppercase tracking-wider mb-1">
          {isSuper ? 'Universal Authority' : 'Department Scope'}
        </div>
        <p className="text-[11px] leading-relaxed text-neutral-300 m-0">
          {isSuper
            ? 'Authorized for all 32 departments across the 4 schools of Tezpur University.'
            : `Restricted strictly to ${currentUser.departmentName}. Approvals and events outside this department are disabled.`}
        </p>
      </div>
    </aside>
  );
};

export default AdminSidebar;
