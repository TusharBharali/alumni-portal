import React, { useState } from 'react';
import { useAlumniStore } from '../alumniStore';
import Modal from '../../admin/components/Modal';

export const AlumniStoriesView: React.FC = () => {
  const { currentAlumni, stories, shareStory, deleteStory } = useAlumniStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Career Milestones');
  const [quote, setQuote] = useState('');
  const [fullStory, setFullStory] = useState('');
  const [advice, setAdvice] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!currentAlumni) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const result = await shareStory({
      title,
      category,
      quote,
      fullStory,
      advice,
    });

    if (result.success) {
      setSuccessMsg('Your story has been published to the Alumni Stories page!');
      setTitle('');
      setQuote('');
      setFullStory('');
      setAdvice('');
      setTimeout(() => {
        setModalOpen(false);
        setSuccessMsg(null);
      }, 1000);
    } else {
      setErrorMsg(result.error || 'Failed to publish story');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white mb-1">
            Alumni Stories &amp; Career Spotlights
          </h1>
          <p className="text-xs text-neutral-400">
            Inspire current Tezpur University students by publishing your milestones, career transitions, and memories of Napaam.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setSuccessMsg(null);
            setModalOpen(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 border-0 cursor-pointer transition-colors"
          style={{ borderRadius: 0 }}
        >
          + Share Your Story
        </button>
      </div>

      {/* Stories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {stories.map((story) => {
          const isMyStory = story.authorAlumniId === currentAlumni.id;

          return (
            <div
              key={story.id}
              className={`p-5 bg-[#0c1017] border flex flex-col justify-between transition-colors ${
                isMyStory ? 'border-blue-500/50' : 'border-neutral-800 hover:border-neutral-700'
              }`}
              style={{ borderRadius: 0 }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-neutral-800 text-neutral-300 border border-neutral-700">
                    {story.category}
                  </span>
                  {isMyStory ? (
                    <span className="text-[10px] font-semibold text-blue-400 bg-blue-950/40 px-2 py-0.5 border border-blue-800/40">
                      Authored by You
                    </span>
                  ) : (
                    <span className="text-[11px] text-neutral-400 font-medium">
                      {story.batch}
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-white mb-1.5 leading-snug">
                  {story.title}
                </h3>

                <div className="text-xs font-semibold text-blue-300 mb-2">
                  {story.authorName} &middot; {story.designation}
                </div>

                <div className="text-[11px] text-neutral-400 mb-3">
                  Department: {story.departmentName}
                </div>

                <blockquote className="bg-[#070a10] border-l-2 border-blue-500 p-3 text-xs italic text-neutral-300 mb-3">
                  &ldquo;{story.quote}&rdquo;
                </blockquote>

                {story.fullStory && (
                  <p className="text-xs text-neutral-400 line-clamp-4 leading-relaxed mb-3 whitespace-pre-line">
                    {story.fullStory}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-neutral-800">
                <span className="text-[10px] text-neutral-400">
                  Published: {new Date(story.createdAt).toLocaleDateString()}
                </span>
                {isMyStory && (
                  <button
                    type="button"
                    onClick={() => setDeleteTargetId(story.id)}
                    className="bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/50 text-[11px] px-3 py-1 cursor-pointer transition-colors"
                    style={{ borderRadius: 0 }}
                  >
                    Delete Story
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL: SHARE STORY */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Share Your Story with the Network"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-950/40 border border-red-800 text-red-200 text-xs" style={{ borderRadius: 0 }}>
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs" style={{ borderRadius: 0 }}>
              {successMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Story Headline *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              >
                <option value="Career Milestones">Career Milestones</option>
                <option value="Research Breakthroughs">Research Breakthroughs</option>
                <option value="Startup &amp; Founding">Startup &amp; Founding</option>
                <option value="Tech Reflections">Tech Reflections</option>
                <option value="Global Journey">Global Journey</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Author &amp; Batch Attribution
              </label>
              <input
                type="text"
                disabled
                value={`${currentAlumni.fullName} · ${currentAlumni.programme} (${currentAlumni.batch})`}
                className="w-full bg-[#080b11] border border-neutral-800 text-neutral-400 px-3 py-2 text-xs cursor-not-allowed"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Key Quote or Highlight *
            </label>
            <input
              type="text"
              required
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Full Story Article *
            </label>
            <textarea
              required
              rows={4}
              value={fullStory}
              onChange={(e) => setFullStory(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Advice for Current Students (Optional)
            </label>
            <textarea
              rows={2}
              value={advice}
              onChange={(e) => setAdvice(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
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
              Publish to Website &rarr;
            </button>
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        title="Confirm Story Removal"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-xs text-neutral-300 leading-relaxed">
            Are you sure you want to remove this story? It will no longer be visible on the public website.
          </p>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={() => setDeleteTargetId(null)}
              className="bg-neutral-800 text-neutral-300 text-xs px-4 py-2 border-0 cursor-pointer"
              style={{ borderRadius: 0 }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                if (deleteTargetId) await deleteStory(deleteTargetId);
                setDeleteTargetId(null);
              }}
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

export default AlumniStoriesView;

