import React from 'react';
import { useAlumniStore } from '../alumniStore';

export type AlumniTab =
  | 'overview'
  | 'stories'
  | 'events'
  | 'jobs'
  | 'mentorship'
  | 'directory'
  | 'myposts'
  | 'profile';

interface AlumniSidebarProps {
  currentTab: AlumniTab;
  onSelectTab: (tab: AlumniTab) => void;
}

interface NavItem {
  id: AlumniTab;
  label: string;
  badge?: number;
}

export const AlumniSidebar: React.FC<AlumniSidebarProps> = ({ currentTab, onSelectTab }) => {
  const { currentAlumni, alumniList, stories, events, jobs, mentorshipBookings, jobApplications } = useAlumniStore();

  if (!currentAlumni) return null;

  // Counts for items authored by or relevant to this alumnus
  const myStoriesCount = stories.filter((s) => s.authorAlumniId === currentAlumni.id).length;
  const myEventsCount = events.filter((e) => e.authorAlumniId === currentAlumni.id).length;
  const myJobsCount = jobs.filter((j) => j.alumniId === currentAlumni.id).length;
  const totalMyPosts = myStoriesCount + myEventsCount + myJobsCount;

  const myPendingMentorships = mentorshipBookings.filter(
    (b) => b.alumniId === currentAlumni.id && b.status === 'PENDING'
  ).length;
  const myPendingReferrals = jobApplications.filter(
    (a) => a.alumniId === currentAlumni.id && a.status === 'PENDING'
  ).length;
  const verifiedPeersCount = alumniList.filter((a) => a.status === 'APPROVED').length;

  const communitySectionItems: NavItem[] = [
    {
      id: 'overview',
      label: 'Community Feed',
    },
    {
      id: 'stories',
      label: 'Stories & Spotlights',
      badge: stories.length,
    },
    {
      id: 'events',
      label: 'Events & Reunions',
      badge: events.length,
    },
    {
      id: 'directory',
      label: 'Alumni Directory',
      badge: verifiedPeersCount,
    },
  ];

  const opportunitiesSectionItems: NavItem[] = [
    {
      id: 'jobs',
      label: 'Job & Internship Board',
      badge: myPendingReferrals > 0 ? myPendingReferrals : jobs.length,
    },
    {
      id: 'mentorship',
      label: 'Student Mentoring Hub',
      badge: myPendingMentorships > 0 ? myPendingMentorships : undefined,
    },
  ];

  const accountSectionItems: NavItem[] = [
    {
      id: 'myposts',
      label: 'My Published Updates',
      badge: totalMyPosts > 0 ? totalMyPosts : undefined,
    },
    {
      id: 'profile',
      label: 'Profile & Security',
    },
  ];

  const renderNavList = (items: NavItem[]) => {
    return (
      <div className="flex flex-col gap-0.5">
        {items.map((item) => {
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
        {/* Community Section */}
        <div>
          <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest px-3.5 mb-1.5">
            Community
          </div>
          {renderNavList(communitySectionItems)}
        </div>

        {/* Opportunities Section */}
        <div>
          <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest px-3.5 mb-1.5">
            Opportunities
          </div>
          {renderNavList(opportunitiesSectionItems)}
        </div>

        {/* My Account Section */}
        <div>
          <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest px-3.5 mb-1.5">
            My Workspace
          </div>
          {renderNavList(accountSectionItems)}
        </div>
      </div>

      {/* Alumni Status Card */}
      <div
        className="p-3 border text-xs bg-[#0c121d] border-blue-900/40 text-blue-200 mt-4"
        style={{ borderRadius: 0 }}
      >
        <div className="font-semibold text-[11px] uppercase tracking-wider text-blue-300 mb-1">
          Alumni Credentials
        </div>
        <div className="text-[11px] text-neutral-300 space-y-0.5">
          <div>ID: <span className="font-mono text-white">{currentAlumni.dashboardId || 'TU-VERIFIED'}</span></div>
          <div>Batch: <span className="text-white">{currentAlumni.batch}</span></div>
          <div>Department: <span className="text-white">{currentAlumni.departmentName}</span></div>
        </div>
      </div>
    </aside>
  );
};

export default AlumniSidebar;

