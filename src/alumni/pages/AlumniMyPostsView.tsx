import React, { useState } from 'react';
import { useAlumniStore } from '../alumniStore';
import Modal from '../../admin/components/Modal';

export const AlumniMyPostsView: React.FC = () => {
  const {
    currentAlumni,
    stories,
    events,
    jobs,
    deleteStory,
    deleteEvent,
    deleteJob,
  } = useAlumniStore();

  const [deleteModal, setDeleteModal] = useState<{
    type: 'story' | 'event' | 'job';
    id: string;
    title: string;
  } | null>(null);

  if (!currentAlumni) return null;

  const myStories = stories.filter((s) => s.authorAlumniId === currentAlumni.id);
  const myEvents = events.filter((e) => e.authorAlumniId === currentAlumni.id);
  const myJobs = jobs.filter((j) => j.alumniId === currentAlumni.id);

  const handleConfirmDelete = () => {
    if (!deleteModal) return;
    const { type, id } = deleteModal;
    if (type === 'story') deleteStory(id);
    else if (type === 'event') deleteEvent(id);
    else if (type === 'job') deleteJob(id);
    setDeleteModal(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-neutral-800">
        <h1 className="text-xl font-bold tracking-tight text-white mb-1">
          My Published Updates &amp; Content
        </h1>
        <p className="text-xs text-neutral-400">
          Manage everything you have published to the live alumni network: stories, event sessions, and job openings.
        </p>
      </div>

      {/* SECTION 1: MY STORIES */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">
            My Published Stories ({myStories.length})
          </h2>
        </div>

        {myStories.length === 0 ? (
          <div className="p-6 text-center text-xs text-neutral-500 bg-[#0c1017] border border-neutral-800" style={{ borderRadius: 0 }}>
            You haven&apos;t published any alumni stories yet. Go to the Stories section to share your journey.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myStories.map((story) => (
              <div
                key={story.id}
                className="bg-[#0c1017] border border-neutral-800 p-4 flex flex-col justify-between"
                style={{ borderRadius: 0 }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-neutral-800 text-neutral-300">
                      {story.category}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-semibold">
                      Live on Website
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1">
                    {story.title}
                  </h3>
                  <blockquote className="text-xs italic text-neutral-400 line-clamp-2 my-2">
                    &ldquo;{story.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-neutral-800 mt-2">
                  <span className="text-[10px] text-neutral-500">
                    {new Date(story.createdAt).toLocaleDateString()}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteModal({
                        type: 'story',
                        id: story.id,
                        title: story.title,
                      })
                    }
                    className="bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/50 text-[11px] px-2.5 py-1 cursor-pointer transition-colors"
                    style={{ borderRadius: 0 }}
                  >
                    Delete Story
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: MY EVENTS */}
      <div className="space-y-3 pt-4">
        <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">
            My Proposed Events &amp; Webinars ({myEvents.length})
          </h2>
        </div>

        {myEvents.length === 0 ? (
          <div className="p-6 text-center text-xs text-neutral-500 bg-[#0c1017] border border-neutral-800" style={{ borderRadius: 0 }}>
            You haven&apos;t proposed any events or webinars yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myEvents.map((evt) => (
              <div
                key={evt.id}
                className="bg-[#0c1017] border border-neutral-800 p-4 flex flex-col justify-between"
                style={{ borderRadius: 0 }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-blue-500/15 text-blue-300">
                      {evt.categoryLabel}
                    </span>
                    <span className="text-[11px] font-mono text-neutral-400">
                      {evt.dateBadge}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1">
                    {evt.title}
                  </h3>
                  <div className="text-[11px] text-neutral-400">Time: {evt.time}</div>
                  <div className="text-[11px] text-neutral-400">Venue: {evt.location}</div>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-neutral-800 mt-2">
                  <span className="text-[10px] text-emerald-400 font-semibold">Active Calendar</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteModal({
                        type: 'event',
                        id: evt.id,
                        title: evt.title,
                      })
                    }
                    className="bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/50 text-[11px] px-2.5 py-1 cursor-pointer transition-colors"
                    style={{ borderRadius: 0 }}
                  >
                    Delete Event
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 3: MY JOBS */}
      <div className="space-y-3 pt-4">
        <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">
            My Job &amp; Internship Postings ({myJobs.length})
          </h2>
        </div>

        {myJobs.length === 0 ? (
          <div className="p-6 text-center text-xs text-neutral-500 bg-[#0c1017] border border-neutral-800" style={{ borderRadius: 0 }}>
            You haven&apos;t posted any job or internship openings yet.
          </div>
        ) : (
          <div className="space-y-3">
            {myJobs.map((job) => (
              <div
                key={job.id}
                className="bg-[#0c1017] border border-neutral-800 p-4 flex items-center justify-between gap-4"
                style={{ borderRadius: 0 }}
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-white text-xs">{job.title}</span>
                    <span className="text-xs text-blue-400 font-semibold">{job.company}</span>
                    <span className="text-[10px] uppercase px-1.5 py-0.5 bg-neutral-800 text-neutral-300">
                      {job.jobType}
                    </span>
                  </div>
                  <div className="text-[11px] text-neutral-400">
                    Location: {job.location} &middot; Experience: {job.experienceLevel} &middot; Apply: {job.applyUrlOrEmail}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setDeleteModal({
                      type: 'job',
                      id: job.id,
                      title: job.title,
                    })
                  }
                  className="bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/50 text-[11px] px-3 py-1 cursor-pointer transition-colors flex-shrink-0"
                  style={{ borderRadius: 0 }}
                >
                  Remove Job
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CONFIRM DELETE MODAL */}
      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title="Confirm Removal"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-xs text-neutral-300 leading-relaxed">
            Are you sure you want to remove &ldquo;
            <span className="font-semibold text-white">{deleteModal?.title}</span>&rdquo;?
            This will immediately remove it from the live website.
          </p>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={() => setDeleteModal(null)}
              className="bg-neutral-800 text-neutral-300 text-xs px-4 py-2 border-0 cursor-pointer"
              style={{ borderRadius: 0 }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2 border-0 cursor-pointer"
              style={{ borderRadius: 0 }}
            >
              Confirm Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AlumniMyPostsView;

