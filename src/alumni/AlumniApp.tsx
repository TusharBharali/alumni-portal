import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlumniStoreProvider, useAlumniStore } from './alumniStore';
import AlumniNavbar from './components/AlumniNavbar';
import AlumniSidebar, { AlumniTab } from './components/AlumniSidebar';
import AlumniLogin from './pages/AlumniLogin';
import AlumniOverviewFeed from './pages/AlumniOverviewFeed';
import AlumniStoriesView from './pages/AlumniStoriesView';
import AlumniEventsView from './pages/AlumniEventsView';
import AlumniJobsView from './pages/AlumniJobsView';
import AlumniMentorshipView from './pages/AlumniMentorshipView';
import AlumniDirectoryView from './pages/AlumniDirectoryView';
import AlumniMyPostsView from './pages/AlumniMyPostsView';
import AlumniProfileView from './pages/AlumniProfileView';

const TAB_TO_PATH: Record<AlumniTab, string> = {
  overview: '/alumni',
  stories: '/alumni/stories',
  events: '/alumni/events',
  jobs: '/alumni/jobs',
  mentorship: '/alumni/mentorship',
  directory: '/alumni/directory',
  myposts: '/alumni/my-posts',
  profile: '/alumni/profile',
};

function getTabFromPath(pathname: string): AlumniTab {
  if (pathname.startsWith('/alumni/stories')) return 'stories';
  if (pathname.startsWith('/alumni/events')) return 'events';
  if (pathname.startsWith('/alumni/jobs')) return 'jobs';
  if (pathname.startsWith('/alumni/mentorship')) return 'mentorship';
  if (pathname.startsWith('/alumni/directory')) return 'directory';
  if (pathname.startsWith('/alumni/my-posts') || pathname.startsWith('/alumni/myposts')) return 'myposts';
  if (pathname.startsWith('/alumni/profile')) return 'profile';
  return 'overview';
}

const AlumniAppContent: React.FC = () => {
  const { currentAlumni } = useAlumniStore();
  const location = useLocation();
  const navigate = useNavigate();

  const currentTab = getTabFromPath(location.pathname);
  const handleSelectTab = (tab: AlumniTab) => {
    navigate(TAB_TO_PATH[tab]);
  };

  if (!currentAlumni) {
    return <AlumniLogin />;
  }

  return (
    <div className="h-screen w-full overflow-hidden bg-[#05080e] text-neutral-200 flex flex-col font-sans">
      {/* Top Fixed Header */}
      <AlumniNavbar />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Fixed Sidebar (Will not scroll with content) */}
        <AlumniSidebar currentTab={currentTab} onSelectTab={handleSelectTab} />

        {/* Right Scrollable Content Pane */}
        <main className="flex-1 p-6 overflow-y-auto min-h-0 bg-[#070a10]">
          {currentTab === 'overview' && <AlumniOverviewFeed onNavigate={handleSelectTab} />}
          {currentTab === 'stories' && <AlumniStoriesView />}
          {currentTab === 'events' && <AlumniEventsView />}
          {currentTab === 'jobs' && <AlumniJobsView />}
          {currentTab === 'mentorship' && <AlumniMentorshipView />}
          {currentTab === 'directory' && <AlumniDirectoryView />}
          {currentTab === 'myposts' && <AlumniMyPostsView />}
          {currentTab === 'profile' && <AlumniProfileView />}
        </main>
      </div>
    </div>
  );
};

export const AlumniApp: React.FC = () => {
  return (
    <AlumniStoreProvider>
      <AlumniAppContent />
    </AlumniStoreProvider>
  );
};

export default AlumniApp;
