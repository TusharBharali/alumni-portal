import React, { useState } from 'react';
import { useAlumniStore } from '../alumniStore';
import { DepartmentMultiSelect } from '../../components/DepartmentMultiSelect';
import { getTargetedDepartmentDetails } from '../../shared/portalStorage';
import Modal from '../../admin/components/Modal';

export const AlumniEventsView: React.FC = () => {
  const { currentAlumni, events, eventRsvps, proposeEvent, deleteEvent } = useAlumniStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [expandedRsvpEventId, setExpandedRsvpEventId] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'reunion' | 'webinar' | 'mentoring' | 'meetup'>('webinar');
  const [dateBadge, setDateBadge] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [targetDeptIds, setTargetDeptIds] = useState<string[]>(
    currentAlumni?.departmentId ? [currentAlumni.departmentId] : ['ALL']
  );
  const [description, setDescription] = useState('');
  const [buttonLabel, setButtonLabel] = useState('Register for Session');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!currentAlumni) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (targetDeptIds.length === 0) {
      setErrorMsg('Please select at least one target department.');
      return;
    }

    const result = await proposeEvent({
      title,
      category,
      dateBadge,
      time,
      location,
      description,
      buttonLabel,
      targetDepartmentIds: targetDeptIds,
    });

    if (result.success) {
      setSuccessMsg('Your event has been published to the Events & Updates board!');
      setTitle('');
      setDateBadge('');
      setTime('');
      setLocation('');
      setDescription('');
      setTargetDeptIds([currentAlumni.departmentId]);
      setTimeout(() => {
        setModalOpen(false);
        setSuccessMsg(null);
      }, 1000);
    } else {
      setErrorMsg(result.error || 'Failed to publish event');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white mb-1">
            Alumni Events &amp; Webinars
          </h1>
          <p className="text-xs text-neutral-400">
            Host technical webinars, batch reunions, or campus visits for students and fellow graduates.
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
          + Propose or Host Event
        </button>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map((evt) => {
          const isMyEvent = evt.authorAlumniId === currentAlumni.id;
          const rsvpsForEvent = eventRsvps.filter((r) => r.eventId === evt.id);
          const isExpanded = expandedRsvpEventId === evt.id;

          return (
            <div
              key={evt.id}
              className={`p-5 bg-[#0c1017] border flex flex-col justify-between transition-colors ${
                isMyEvent ? 'border-blue-500/50' : 'border-neutral-800 hover:border-neutral-700'
              }`}
              style={{ borderRadius: 0 }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-blue-500/15 text-blue-300 border border-blue-500/30">
                    {evt.categoryLabel}
                  </span>
                  <span className="text-[11px] font-mono text-neutral-400">
                    {evt.dateBadge}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white mb-1.5 leading-snug">
                  {evt.title}
                </h3>

                <div className="text-[11px] font-semibold text-blue-400 mb-2 flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1">
                    {getTargetedDepartmentDetails(evt).map((dept) => (
                      <span
                        key={dept.id}
                        title={dept.name}
                        className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 border ${
                          dept.id === 'ALL'
                            ? 'bg-emerald-950/30 text-emerald-300 border-emerald-800/60'
                            : 'bg-blue-950/30 text-blue-300 border-blue-900/50'
                        }`}
                      >
                        {dept.id === 'ALL'
                          ? 'All Departments'
                          : getTargetedDepartmentDetails(evt).length > 1
                            ? dept.code
                            : dept.name}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedRsvpEventId(isExpanded ? null : evt.id)}
                    className="text-[10px] text-emerald-400 hover:text-emerald-300 bg-transparent border-0 cursor-pointer p-0 underline shrink-0"
                  >
                    {rsvpsForEvent.length} Student RSVPs
                  </button>
                </div>

                <p className="text-xs text-neutral-300 line-clamp-3 mb-3 leading-relaxed">
                  {evt.description}
                </p>

                <div className="text-[11px] text-neutral-400 space-y-0.5 mb-3 pt-2 border-t border-neutral-800/80">
                  <div>Time: {evt.time}</div>
                  <div>Venue: {evt.location}</div>
                  <div>Organizer: {evt.createdBy}</div>
                </div>

                {isExpanded && (
                  <div className="mb-3 p-2.5 bg-[#080b11] border border-neutral-800 text-[11px] space-y-1">
                    <div className="font-bold text-neutral-300 uppercase text-[10px]">
                      Registered Students ({rsvpsForEvent.length})
                    </div>
                    {rsvpsForEvent.length === 0 ? (
                      <div className="text-neutral-500">No student RSVPs yet.</div>
                    ) : (
                      rsvpsForEvent.map((r) => (
                        <div key={r.id} className="text-neutral-300 border-t border-neutral-800/80 pt-1.5 mt-1.5">
                          <div className="flex justify-between">
                            <span className="font-semibold text-white">{r.studentName}</span>
                            <span className="font-mono text-blue-400">{r.studentRoll}</span>
                          </div>
                          {(r.attendanceMode || r.studentPhone || r.focusArea) && (
                            <div className="text-[10px] text-neutral-400 mt-0.5">
                              {[r.attendanceMode, r.studentPhone, r.focusArea].filter(Boolean).join(' · ')}
                            </div>
                          )}
                          {r.questionsOrNotes && (
                            <div className="text-[10px] text-neutral-300 italic mt-0.5">
                              &ldquo;{r.questionsOrNotes}&rdquo;
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-neutral-800">
                {isMyEvent ? (
                  <span className="text-[10px] font-semibold text-blue-400 bg-blue-950/40 px-2 py-0.5 border border-blue-800/40">
                    Hosted by You
                  </span>
                ) : (
                  <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold">
                    Live on Website
                  </span>
                )}

                {isMyEvent && (
                  <button
                    type="button"
                    onClick={() => setDeleteTargetId(evt.id)}
                    className="bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/50 text-[11px] px-3 py-1 cursor-pointer transition-colors"
                    style={{ borderRadius: 0 }}
                  >
                    Delete Event
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL: PROPOSE EVENT */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Propose Alumni Event or Technical Webinar"
        maxWidth="max-w-xl"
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
              Event Title *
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as 'reunion' | 'webinar' | 'mentoring' | 'meetup')
                }
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              >
                <option value="webinar">Online Technical Webinar</option>
                <option value="reunion">Batch Reunion / Meetup</option>
                <option value="mentoring">Student Career Mentoring</option>
                <option value="meetup">Regional Chapter Meetup</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Date *
              </label>
              <input
                type="text"
                required
                value={dateBadge}
                onChange={(e) => setDateBadge(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Time *
              </label>
              <input
                type="text"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Location or Video Platform *
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <DepartmentMultiSelect
            label="Target Department Visibility *"
            selectedIds={targetDeptIds}
            onChange={setTargetDeptIds}
            defaultDeptId={currentAlumni.departmentId}
            helperText="Target your own department, multiple departments across schools, or All University Departments."
          />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Description &amp; Agenda *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Call to Action Button Text
            </label>
            <input
              type="text"
              value={buttonLabel}
              onChange={(e) => setButtonLabel(e.target.value)}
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
              Publish Event &rarr;
            </button>
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        title="Confirm Event Removal"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-xs text-neutral-300 leading-relaxed">
            Are you sure you want to delete this event? It will be removed from the public event calendar.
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
                if (deleteTargetId) await deleteEvent(deleteTargetId);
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

export default AlumniEventsView;

