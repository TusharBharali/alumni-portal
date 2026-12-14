import React, { useState } from 'react';
import { useAlumniStore } from '../alumniStore';

const AVAILABLE_TOPICS = [
  'Mock Technical Interviews',
  'Resume & Portfolio Reviews',
  'System Design & Distributed Architectures',
  'AI / ML & Research Publishing',
  'Higher Studies (MS / Ph.D.) Guidance',
  'Campus Placement & Off-Campus Referrals',
  'Startup & Product Founding',
  'Corporate Finance & FMCG Brand Management',
];

export const AlumniMentorshipView: React.FC = () => {
  const { currentAlumni, updateMentorshipOffer, mentorshipBookings, respondToBooking } = useAlumniStore();

  const [available, setAvailable] = useState(currentAlumni?.mentoringAvailable ?? true);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(
    currentAlumni?.mentoringTopics ?? ['Resume & Portfolio Reviews', 'Mock Technical Interviews']
  );
  const [note, setNote] = useState(
    currentAlumni?.mentoringNote ??
      'Happy to connect with 3rd and 4th year students preparing for placements and internships.'
  );
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!currentAlumni) return null;

  const myBookings = mentorshipBookings.filter((b) => b.alumniId === currentAlumni.id);

  const handleToggleTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await updateMentorshipOffer({
      mentoringAvailable: available,
      mentoringTopics: selectedTopics,
      mentoringNote: note,
    });
    if (res.success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2400);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-neutral-800">
        <h1 className="text-xl font-bold tracking-tight text-white mb-1">
          Student Mentoring Hub
        </h1>
        <p className="text-xs text-neutral-400">
          Guide students through mock interviews, resume critiques, and career planning.
        </p>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs" style={{ borderRadius: 0 }}>
          Your mentorship preferences have been saved and updated on your alumni profile.
        </div>
      )}

      {/* Two Column Layout: Mentoring Preferences & Incoming Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Mentorship Availability Form */}
        <div className="bg-[#0c1017] border border-neutral-800 p-5 space-y-4" style={{ borderRadius: 0 }}>
          <div className="border-b border-neutral-800 pb-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Mentorship Preferences
            </h2>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Control your availability and subjects you feel comfortable advising students on.
            </p>
          </div>

          <form onSubmit={handleSavePreferences} className="space-y-4 text-xs">
            {/* Availability Checkbox */}
            <div className="flex items-center gap-2.5 p-3 bg-[#121824] border border-neutral-700" style={{ borderRadius: 0 }}>
              <input
                type="checkbox"
                id="mentoringActive"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
                className="cursor-pointer"
              />
              <label htmlFor="mentoringActive" className="font-semibold text-white cursor-pointer select-none">
                Active Mentor: Allow current Tezpur University students to reach out
              </label>
            </div>

            {/* Topics Checkboxes */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2">
                Mentoring Focus Areas
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {AVAILABLE_TOPICS.map((topic) => {
                  const isChecked = selectedTopics.includes(topic);
                  return (
                    <label
                      key={topic}
                      className={`flex items-center gap-2 p-2 border text-xs cursor-pointer transition-colors ${
                        isChecked
                          ? 'bg-blue-950/30 border-blue-500 text-white'
                          : 'bg-[#080b11] border-neutral-800 text-neutral-400 hover:border-neutral-700'
                      }`}
                      style={{ borderRadius: 0 }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleTopic(topic)}
                        className="cursor-pointer"
                      />
                      <span className="text-[11px]">{topic}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Note to Students */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Personal Note / Availability Guidelines for Students
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs uppercase tracking-wider px-5 py-2.5 border-0 cursor-pointer transition-colors"
                style={{ borderRadius: 0 }}
              >
                Save Mentorship Settings
              </button>
            </div>
          </form>
        </div>

        {/* Right: Incoming Student Inquiries */}
        <div className="bg-[#0c1017] border border-neutral-800 p-5 space-y-4" style={{ borderRadius: 0 }}>
          <div className="border-b border-neutral-800 pb-2 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                Student Inquiries &amp; Requests
              </h2>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Students requesting sessions or feedback from you.
              </p>
            </div>
            <span className="text-xs font-semibold text-blue-400">
              {myBookings.length} Requests
            </span>
          </div>

          <div className="space-y-3">
            {myBookings.length === 0 ? (
              <div className="p-8 text-center text-xs text-neutral-500 bg-[#080b11] border border-neutral-800" style={{ borderRadius: 0 }}>
                No active student requests at this moment. When students book a mentorship slot with you, their request details will appear here.
              </div>
            ) : (
              myBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="bg-[#080b11] border border-neutral-800 p-4 space-y-2"
                  style={{ borderRadius: 0 }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white text-xs">
                      {booking.studentName} ({booking.studentRoll})
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        booking.status === 'ACCEPTED'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : booking.status === 'COMPLETED'
                          ? 'bg-neutral-800 text-neutral-400'
                          : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                      }`}
                      style={{ borderRadius: 0 }}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="text-[11px] text-blue-400">
                    Topic: {booking.topic} &middot; Preferred: {booking.preferredDate}
                  </div>

                  <p className="text-xs text-neutral-300 leading-relaxed bg-[#0c1017] border border-neutral-800/80 p-2.5 m-0">
                    &ldquo;{booking.message}&rdquo;
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-neutral-800 text-[11px] text-neutral-400">
                    <span>Email: {booking.studentEmail}</span>
                    <div className="flex items-center gap-2">
                      {booking.status === 'PENDING' && (
                        <button
                          type="button"
                          onClick={() => respondToBooking(booking.id, 'ACCEPTED')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-2.5 py-1 text-[10px] border-0 cursor-pointer"
                          style={{ borderRadius: 0 }}
                        >
                          Accept Session
                        </button>
                      )}
                      {booking.status === 'ACCEPTED' && (
                        <button
                          type="button"
                          onClick={() => respondToBooking(booking.id, 'COMPLETED')}
                          className="bg-neutral-800 hover:bg-neutral-700 text-neutral-300 px-2.5 py-1 text-[10px] border border-neutral-700 cursor-pointer"
                          style={{ borderRadius: 0 }}
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlumniMentorshipView;

