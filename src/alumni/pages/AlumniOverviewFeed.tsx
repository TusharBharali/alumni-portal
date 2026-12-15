import React from 'react';
import { useAlumniStore } from '../alumniStore';
import { AlumniTab } from '../components/AlumniSidebar';

interface AlumniOverviewFeedProps {
  onNavigate: (tab: AlumniTab) => void;
}

export const AlumniOverviewFeed: React.FC<AlumniOverviewFeedProps> = ({ onNavigate }) => {
  const {
    currentAlumni,
    stories,
    events,
    jobs,
    notices,
    mentorshipBookings,
    jobApplications,
  } = useAlumniStore();

  if (!currentAlumni) return null;

  const myStories = stories.filter((s) => s.authorAlumniId === currentAlumni.id);
  const myEvents = events.filter((e) => e.authorAlumniId === currentAlumni.id);
  const myJobs = jobs.filter((j) => j.alumniId === currentAlumni.id);
  const myPendingMentorships = mentorshipBookings.filter(
    (b) => b.alumniId === currentAlumni.id && b.status === 'PENDING'
  );
  const myPendingReferrals = jobApplications.filter(
    (a) => a.alumniId === currentAlumni.id && a.status === 'PENDING'
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome Banner */}
      <div className="bg-[#0c1017] border border-blue-900/40 p-6 relative overflow-hidden" style={{ borderRadius: 0 }}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-400 uppercase tracking-widest mb-1.5">
              <span>{currentAlumni.departmentName}</span>
              <span>&middot;</span>
              <span>{currentAlumni.programme} ({currentAlumni.batch})</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white mb-2">
              Welcome back, {currentAlumni.fullName}
            </h1>
            <p className="text-xs text-neutral-300 max-w-2xl leading-relaxed">
              You are connected as a verified graduate of Tezpur University. Share your experiences, mentor students, organize alumni reunions, and offer career opportunities to the TU community.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('stories')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs uppercase tracking-wider px-4 py-2.5 transition-colors cursor-pointer border-0"
              style={{ borderRadius: 0 }}
            >
              + Share Story
            </button>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="bg-[#121824] hover:bg-[#1a2333] text-neutral-200 border border-neutral-700 font-semibold text-xs uppercase tracking-wider px-4 py-2.5 transition-colors cursor-pointer"
              style={{ borderRadius: 0 }}
            >
              + Propose Event
            </button>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="bg-[#121824] hover:bg-[#1a2333] text-neutral-200 border border-neutral-700 font-semibold text-xs uppercase tracking-wider px-4 py-2.5 transition-colors cursor-pointer"
              style={{ borderRadius: 0 }}
            >
              + Post Job
            </button>
          </div>
        </div>

        {/* Current Role Banner */}
        <div className="mt-5 pt-4 border-t border-neutral-800/80 flex flex-wrap items-center justify-between text-xs text-neutral-400 gap-2">
          <div>
            Current Role: <strong className="text-white">{currentAlumni.currentDesignation}</strong> at <strong className="text-white">{currentAlumni.currentOrganization}</strong> ({currentAlumni.city}, {currentAlumni.country})
          </div>
          <div>
            Mentorship Status: {currentAlumni.mentoringAvailable ? (
              <span className="text-emerald-400 font-semibold">Active Mentor</span>
            ) : (
              <span className="text-neutral-500">Not Accepting Mentees</span>
            )}
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('stories')}
          className="text-left bg-[#0c1017] hover:border-neutral-700 border border-neutral-800 p-4 cursor-pointer transition-colors"
          style={{ borderRadius: 0 }}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">
            My Published Stories
          </div>
          <div className="text-3xl font-bold text-white mb-1">{myStories.length}</div>
          <div className="text-[11px] text-neutral-500">Spotlights on website &rarr;</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('events')}
          className="text-left bg-[#0c1017] hover:border-blue-700 border border-blue-900/40 p-4 cursor-pointer transition-colors"
          style={{ borderRadius: 0 }}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-300 mb-1">
            My Proposed Events
          </div>
          <div className="text-3xl font-bold text-blue-400 mb-1">{myEvents.length}</div>
          <div className="text-[11px] text-blue-200/60">Webinars &amp; reunions &rarr;</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('jobs')}
          className="text-left bg-[#0c1017] hover:border-emerald-700 border border-emerald-900/40 p-4 cursor-pointer transition-colors"
          style={{ borderRadius: 0 }}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300 mb-1">
            Active Jobs / Referrals
          </div>
          <div className="text-3xl font-bold text-emerald-400 mb-1">
            {myJobs.length}{' '}
            {myPendingReferrals.length > 0 && (
              <span className="text-xs font-semibold text-amber-300">
                ({myPendingReferrals.length} req)
              </span>
            )}
          </div>
          <div className="text-[11px] text-emerald-200/60">Shared opportunities &rarr;</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('mentorship')}
          className="text-left bg-[#0c1017] hover:border-amber-700 border border-amber-900/40 p-4 cursor-pointer transition-colors"
          style={{ borderRadius: 0 }}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300 mb-1">
            Mentoring Inquiries
          </div>
          <div className="text-3xl font-bold text-amber-400 mb-1">{myPendingMentorships.length}</div>
          <div className="text-[11px] text-amber-200/60">Pending student requests &rarr;</div>
        </button>
      </div>

      {/* Two Column Layout: Community Announcements & Quick Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Department Notices & Announcements */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              University &amp; Department Announcements
            </h2>
            <span className="text-[11px] text-neutral-400">Live Noticeboard</span>
          </div>

          <div className="space-y-3">
            {notices.map((notice) => (
              <div
                key={notice.id}
                className="bg-[#0c1017] border border-neutral-800 p-4"
                style={{ borderRadius: 0 }}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  {notice.isPinned && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      Pinned
                    </span>
                  )}
                  <span className="text-xs font-semibold text-blue-400">
                    {notice.departmentName}
                  </span>
                  <span className="text-xs text-neutral-500">&middot;</span>
                  <span className="text-xs text-neutral-400">{notice.date}</span>
                </div>
                <h3 className="text-sm font-bold text-white mb-1">
                  {notice.title}
                </h3>
                <p className="text-xs text-neutral-300 leading-relaxed m-0">
                  {notice.content}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Quick Actions & Community Highlights */}
        <div className="space-y-4">
          <div className="pb-2 border-b border-neutral-800">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Alumni Action Hub
            </h2>
          </div>

          <div className="bg-[#0c1017] border border-neutral-800 p-4 space-y-3" style={{ borderRadius: 0 }}>
            <div className="font-semibold text-xs text-white">Share with the Network</div>
            <p className="text-[11px] text-neutral-400 leading-relaxed m-0">
              Your updates are immediately featured on the public website and distributed to fellow alumni and current students.
            </p>

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('stories')}
                className="w-full text-left bg-[#121824] hover:bg-[#1a2333] p-2.5 text-xs text-neutral-200 border border-neutral-700 transition-colors cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                <div className="font-semibold text-blue-300">Write an Alumni Story</div>
                <div className="text-[11px] text-neutral-400">Share your career journey from Napaam to today</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="w-full text-left bg-[#121824] hover:bg-[#1a2333] p-2.5 text-xs text-neutral-200 border border-neutral-700 transition-colors cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                <div className="font-semibold text-emerald-300">Host a Tech Talk or Reunion</div>
                <div className="text-[11px] text-neutral-400">Schedule a Google Meet session or campus meetup</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('jobs')}
                className="w-full text-left bg-[#121824] hover:bg-[#1a2333] p-2.5 text-xs text-neutral-200 border border-neutral-700 transition-colors cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                <div className="font-semibold text-amber-300">Refer Students for Jobs</div>
                <div className="text-[11px] text-neutral-400">Open doors for final year students and juniors</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('mentorship')}
                className="w-full text-left bg-[#121824] hover:bg-[#1a2333] p-2.5 text-xs text-neutral-200 border border-neutral-700 transition-colors cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                <div className="font-semibold text-purple-300">Offer Mentorship Slots</div>
                <div className="text-[11px] text-neutral-400">Conduct mock interviews and resume reviews</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('directory')}
                className="w-full text-left bg-[#121824] hover:bg-[#1a2333] p-2.5 text-xs text-neutral-200 border border-neutral-700 transition-colors cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                <div className="font-semibold text-cyan-300">Reconnect in Alumni Directory</div>
                <div className="text-[11px] text-neutral-400">Find batchmates &amp; peers across all departments</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('stories')}
                className="w-full text-left bg-[#080b11] hover:bg-[#121824] p-2.5 text-xs text-blue-400 border border-neutral-800 transition-colors cursor-pointer block"
                style={{ borderRadius: 0 }}
              >
                View Published Alumni Stories &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlumniOverviewFeed;

