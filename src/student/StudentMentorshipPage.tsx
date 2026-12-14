import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStudentStore } from './studentStore';
import { AlumniRecord } from '../admin/types';
import { TEZPUR_UNIVERSITY_DEPARTMENTS, getDepartmentById } from '../admin/departmentsData';
import { TopRibbon } from '../components/Ribbons';
import Modal from '../admin/components/Modal';

export const StudentMentorshipPage: React.FC = () => {
  const { currentStudent, alumniMentors, mentorshipBookings, bookMentorship } = useStudentStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const defaultDeptId = currentStudent?.departmentId || 'dept-cse';
  const [selectedDeptId, setSelectedDeptId] = useState<string>(defaultDeptId);
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeView, setActiveView] = useState<'MENTORS' | 'MY_REQUESTS'>('MENTORS');

  // Booking Modal State
  const [selectedMentor, setSelectedMentor] = useState<AlumniRecord | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState<boolean>(false);
  const [topic, setTopic] = useState<string>('');
  const [preferredDate, setPreferredDate] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  // Support deep link ?alumniId=... from Stories or Jobs page
  useEffect(() => {
    const targetId = searchParams.get('alumniId');
    if (targetId) {
      const targetMentor = alumniMentors.find((a) => a.id === targetId);
      if (targetMentor) {
        setSelectedDeptId(targetMentor.departmentId);
        setOnlyAvailable(false);
        setSelectedMentor(targetMentor);
        setTopic(targetMentor.mentoringTopics?.[0] || 'Career Guidance & Resume Review');
        setPreferredDate('');
        setMessage('');
        setBookingError(null);
        setBookingModalOpen(true);
      }
    }
  }, [searchParams, alumniMentors]);

  const selectedDepartment = useMemo(() => {
    if (selectedDeptId === 'ALL') return null;
    return getDepartmentById(selectedDeptId);
  }, [selectedDeptId]);

  const isMyDepartmentSelected = selectedDeptId === currentStudent?.departmentId;

  const filteredMentors = useMemo(() => {
    return alumniMentors.filter((alum) => {
      if (selectedDeptId !== 'ALL' && alum.departmentId !== selectedDeptId) {
        return false;
      }
      if (onlyAvailable && !alum.mentoringAvailable) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = alum.fullName.toLowerCase().includes(q);
        const matchOrg = alum.currentOrganization.toLowerCase().includes(q);
        const matchRole = alum.currentDesignation.toLowerCase().includes(q);
        const matchSkills = (alum.skills || []).some((s) => s.toLowerCase().includes(q));
        const matchTopics = (alum.mentoringTopics || []).some((t) => t.toLowerCase().includes(q));
        return matchName || matchOrg || matchRole || matchSkills || matchTopics;
      }
      return true;
    });
  }, [alumniMentors, selectedDeptId, onlyAvailable, searchQuery]);

  const myRequests = useMemo(() => {
    if (!currentStudent) return [];
    return mentorshipBookings.filter(
      (b) =>
        b.studentId === currentStudent.id ||
        b.studentRoll.toUpperCase() === currentStudent.rollNumber.toUpperCase() ||
        b.studentEmail.toLowerCase() === currentStudent.email.toLowerCase()
    );
  }, [mentorshipBookings, currentStudent]);

  const handleOpenBooking = (mentor: AlumniRecord) => {
    setSelectedMentor(mentor);
    setTopic(mentor.mentoringTopics?.[0] || 'Mock Technical Interviews');
    setPreferredDate('');
    setMessage('');
    setBookingError(null);
    setBookingModalOpen(true);
  };

  const handleCloseModal = () => {
    setBookingModalOpen(false);
    if (searchParams.has('alumniId')) {
      searchParams.delete('alumniId');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentor) return;
    setBookingError(null);

    const res = await bookMentorship({
      alumniId: selectedMentor.id,
      topic,
      preferredDate,
      message,
    });

    if (res.success) {
      setBookingSuccess(
        `Mentorship request sent to ${selectedMentor.fullName}! Track status under "My Requests".`
      );
      handleCloseModal();
      setActiveView('MY_REQUESTS');
      setTimeout(() => setBookingSuccess(null), 5000);
    } else {
      setBookingError(res.error || 'Could not submit mentorship request.');
    }
  };

  return (
    <>
      <TopRibbon />

      <main className="min-h-screen pb-16 bg-[#050505] text-white">
        {/* Hero Section */}
        <section className="pt-12 pb-8 px-4 text-center max-w-5xl mx-auto">
          <h1 className="serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-3">
            Alumni Mentors &amp; Directory
          </h1>
          <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl mx-auto leading-relaxed">
            Connect directly with verified Tezpur University graduates for mock interviews, resume critiques, higher studies advice, and industry insights.
          </p>
        </section>

        {/* Department Focus Banner */}
        <section className="max-w-6xl mx-auto px-4 mb-6">
          <div
            className="bg-[#0c1017] border border-neutral-800 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            style={{ borderRadius: 0, minHeight: '104px' }}
          >
            <div className="flex-1 min-w-0 pr-0 md:pr-6">
              <div className="h-5 flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Active Department Filter:
                </span>
                {isMyDepartmentSelected ? (
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-950 text-blue-300 border border-blue-500/40">
                    Your Department
                  </span>
                ) : (
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-neutral-900 text-neutral-400 border border-neutral-700">
                    Cross-Department View
                  </span>
                )}
              </div>
              <div className="text-lg sm:text-xl font-bold text-white mt-1 truncate">
                {selectedDeptId === 'ALL'
                  ? 'All University Departments'
                  : selectedDepartment?.name || 'Department Specific'}
              </div>
              <div className="text-xs text-neutral-400 mt-0.5 truncate">
                {isMyDepartmentSelected
                  ? `Showing verified alumni mentors from ${currentStudent?.departmentName}.`
                  : `Browsing verified alumni mentors across Tezpur University.`}
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2 whitespace-nowrap self-start md:self-center ml-auto">
              <button
                type="button"
                onClick={() => setSelectedDeptId(defaultDeptId)}
                className={`h-9 px-4 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer border-0 flex items-center justify-center whitespace-nowrap ${
                  isMyDepartmentSelected
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#121824] text-neutral-300 hover:text-white'
                }`}
                style={{ borderRadius: 0 }}
              >
                My Department
              </button>

              <button
                type="button"
                onClick={() => setSelectedDeptId('ALL')}
                className={`h-9 px-4 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer border-0 flex items-center justify-center whitespace-nowrap ${
                  selectedDeptId === 'ALL'
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#121824] text-neutral-300 hover:text-white'
                }`}
                style={{ borderRadius: 0 }}
              >
                All Departments
              </button>

              <select
                value={selectedDeptId}
                onChange={(e) => setSelectedDeptId(e.target.value)}
                className="h-9 w-48 sm:w-56 bg-[#121824] border border-neutral-700 text-neutral-200 text-xs px-3 focus:outline-none focus:border-blue-500 cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                <option value="ALL">Browse Other Departments &rarr;</option>
                {TEZPUR_UNIVERSITY_DEPARTMENTS.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {bookingSuccess && (
          <div className="max-w-6xl mx-auto px-4 mb-6">
            <div className="p-4 bg-emerald-950/80 border border-emerald-600 text-emerald-200 text-xs flex items-center justify-between">
              <span>{bookingSuccess}</span>
              <button
                type="button"
                onClick={() => setBookingSuccess(null)}
                className="text-emerald-400 hover:text-white bg-transparent border-0 cursor-pointer font-bold ml-4"
              >
                [X]
              </button>
            </div>
          </div>
        )}

        {/* View Toggle & Search */}
        <section className="max-w-6xl mx-auto px-4 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveView('MENTORS')}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer border-0 ${
                  activeView === 'MENTORS'
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#121824] text-neutral-400 hover:text-white'
                }`}
                style={{ borderRadius: 0 }}
              >
                Verified Alumni Mentors ({filteredMentors.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveView('MY_REQUESTS')}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer border-0 ${
                  activeView === 'MY_REQUESTS'
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#121824] text-neutral-400 hover:text-white'
                }`}
                style={{ borderRadius: 0 }}
              >
                My Mentorship Requests ({myRequests.length})
              </button>

              {activeView === 'MENTORS' && (
                <label className="ml-2 inline-flex items-center gap-1.5 text-xs text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyAvailable}
                    onChange={(e) => setOnlyAvailable(e.target.checked)}
                  />
                  <span>Active Mentors Only</span>
                </label>
              )}
            </div>

            {activeView === 'MENTORS' && (
              <input
                type="text"
                placeholder="Search by name, company, skill, topic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#121824] border border-neutral-700 text-white text-xs px-3.5 py-2 focus:outline-none focus:border-blue-500 w-full sm:w-72"
                style={{ borderRadius: 0 }}
              />
            )}
          </div>
        </section>

        {/* Main Content */}
        <section className="max-w-6xl mx-auto px-4">
          {activeView === 'MENTORS' ? (
            filteredMentors.length === 0 ? (
              <div className="p-12 text-center bg-[#0c1017] border border-neutral-800" style={{ borderRadius: 0 }}>
                <h3 className="text-base font-bold text-white mb-2">No alumni mentors match this filter</h3>
                <p className="text-xs text-neutral-400 max-w-md mx-auto mb-5 leading-relaxed">
                  Try switching to All Departments or clearing your search filter to explore verified mentors across Tezpur University.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDeptId('ALL');
                    setOnlyAvailable(false);
                    setSearchQuery('');
                  }}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider cursor-pointer border-0"
                  style={{ borderRadius: 0 }}
                >
                  Browse All Verified Alumni &rarr;
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMentors.map((mentor) => (
                  <article
                    key={mentor.id}
                    className="bg-[#0c1017] border border-neutral-800 hover:border-neutral-700 transition-colors flex flex-col justify-between"
                    style={{ borderRadius: 0 }}
                  >
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border ${
                            mentor.mentoringAvailable
                              ? 'bg-emerald-950/70 text-emerald-300 border-emerald-600/40'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-700'
                          }`}
                        >
                          {mentor.mentoringAvailable ? 'Accepting Mentees' : 'Verified Alumnus'}
                        </span>
                        <span className="text-[11px] font-mono text-neutral-400">
                          Batch {mentor.batch}
                        </span>
                      </div>

                      <div className="text-[11px] font-medium text-blue-400 mb-1">
                        {mentor.departmentName}
                      </div>

                      <h3 className="text-lg font-bold text-white mb-0.5 leading-snug">
                        {mentor.fullName}
                      </h3>
                      <div className="text-xs font-semibold text-neutral-300 mb-2">
                        {mentor.currentDesignation} at {mentor.currentOrganization}
                      </div>
                      <div className="text-[11px] text-neutral-400 mb-3">
                        {mentor.programme} &middot; {mentor.city}, {mentor.country}
                      </div>

                      {mentor.bio && (
                        <p className="text-xs text-neutral-400 line-clamp-3 leading-relaxed mb-3">
                          {mentor.bio}
                        </p>
                      )}

                      {mentor.mentoringTopics && mentor.mentoringTopics.length > 0 && (
                        <div className="mb-3">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1.5">
                            Mentoring Topics:
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {mentor.mentoringTopics.map((t) => (
                              <span
                                key={t}
                                className="text-[10px] bg-[#121824] border border-neutral-700 text-blue-300 px-2 py-0.5"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {mentor.mentoringNote && (
                        <div className="p-2.5 bg-[#080b11] border border-neutral-800 text-[11px] text-neutral-300 italic">
                          &ldquo;{mentor.mentoringNote}&rdquo;
                        </div>
                      )}
                    </div>

                    <div className="p-6 pt-0 border-t border-neutral-800/40 mt-4 flex flex-col gap-2">
                      {mentor.mentoringAvailable ? (
                        <button
                          type="button"
                          onClick={() => handleOpenBooking(mentor)}
                          className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer border-0"
                          style={{ borderRadius: 0 }}
                        >
                          Request Mentorship Session &rarr;
                        </button>
                      ) : (
                        <div className="w-full py-2.5 text-center text-xs font-semibold uppercase tracking-wider bg-[#121824] text-neutral-500 border border-neutral-800">
                          Not Currently Accepting Slots
                        </div>
                      )}
                      {mentor.linkedIn && (
                        <a
                          href={mentor.linkedIn}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-center text-[11px] text-blue-400 hover:text-blue-300 no-underline pt-1"
                        >
                          View LinkedIn Profile &rarr;
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : (
            <div className="space-y-4">
              {myRequests.length === 0 ? (
                <div className="p-12 text-center bg-[#0c1017] border border-neutral-800" style={{ borderRadius: 0 }}>
                  <h3 className="text-base font-bold text-white mb-2">No mentorship requests submitted yet</h3>
                  <p className="text-xs text-neutral-400 max-w-md mx-auto mb-5">
                    Select an active mentor from the Verified Alumni Mentors tab to book a 1-on-1 resume review, mock interview, or career discussion.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveView('MENTORS')}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider cursor-pointer border-0"
                    style={{ borderRadius: 0 }}
                  >
                    Browse Alumni Mentors &rarr;
                  </button>
                </div>
              ) : (
                myRequests.map((req) => {
                  const mentor = alumniMentors.find((a) => a.id === req.alumniId);
                  return (
                    <div
                      key={req.id}
                      className="bg-[#0c1017] border border-neutral-800 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      style={{ borderRadius: 0 }}
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-white">
                            Mentor: {req.alumniName || mentor?.fullName || 'Verified Alumnus'}
                          </span>
                          {mentor && (
                            <span className="text-xs text-blue-400">
                              ({mentor.currentDesignation}, {mentor.currentOrganization})
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              req.status === 'ACCEPTED'
                                ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-600/40'
                                : req.status === 'COMPLETED'
                                ? 'bg-neutral-800 text-neutral-300'
                                : 'bg-amber-950/70 text-amber-300 border border-amber-600/40'
                            }`}
                          >
                            {req.status}
                          </span>
                        </div>
                        <div className="text-xs text-neutral-400">
                          Topic: <strong className="text-neutral-200">{req.topic}</strong> &middot; Preferred Slot:{' '}
                          <strong className="text-neutral-200">{req.preferredDate}</strong>
                        </div>
                        <p className="text-xs text-neutral-300 bg-[#080b11] border border-neutral-800 p-3 m-0">
                          &ldquo;{req.message}&rdquo;
                        </p>
                      </div>
                      <div className="text-right text-[11px] text-neutral-500 flex-shrink-0">
                        <div>Requested: {new Date(req.createdAt).toLocaleDateString()}</div>
                        {req.status === 'ACCEPTED' && mentor?.email && (
                          <div className="text-emerald-400 font-mono mt-1">
                            Contact: {mentor.email}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Cross-Links */}
          <div className="mt-12 p-6 bg-[#0c1017] border border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-white mb-1">
                Looking for internships, referrals, or upcoming workshops?
              </h3>
              <p className="text-xs text-neutral-400 m-0">
                Check out verified alumni job openings and department webinars.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/student/jobs"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider no-underline"
                style={{ borderRadius: 0 }}
              >
                Explore Jobs &rarr;
              </Link>
              <Link
                to="/student/events"
                className="px-4 py-2 bg-[#121824] hover:bg-[#1a2333] border border-neutral-700 text-white text-xs font-bold uppercase tracking-wider no-underline"
                style={{ borderRadius: 0 }}
              >
                Department Events &rarr;
              </Link>
            </div>
          </div>
        </section>

        {/* Booking Modal */}
        {selectedMentor && (
          <Modal
            isOpen={bookingModalOpen}
            onClose={handleCloseModal}
            title={`Request Mentorship: ${selectedMentor.fullName}`}
          >
            <form onSubmit={handleSubmitBooking} className="space-y-4 text-xs">
              {bookingError && (
                <div className="p-3 bg-red-950/50 border border-red-800 text-red-200">
                  {bookingError}
                </div>
              )}

              <div className="p-3 bg-[#121824] border border-neutral-800">
                <div className="font-bold text-white text-sm">{selectedMentor.fullName}</div>
                <div className="text-neutral-300">
                  {selectedMentor.currentDesignation} at {selectedMentor.currentOrganization}
                </div>
                <div className="text-blue-400 text-[11px] mt-0.5">
                  {selectedMentor.departmentName} · Batch {selectedMentor.batch}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                  Mentorship Topic *
                </label>
                <input
                  type="text"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., System Design Practice, Resume Review"
                  className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                  style={{ borderRadius: 0 }}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                  Preferred Date &amp; Time *
                </label>
                <input
                  type="text"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  placeholder="e.g., Saturday, Dec 12 at 5:00 PM IST"
                  className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                  style={{ borderRadius: 0 }}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                  Your Question / Introduction *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Briefly share your semester, goals, and what guidance you're looking for..."
                  className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                  style={{ borderRadius: 0 }}
                />
              </div>

              <div className="pt-3 border-t border-neutral-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="bg-transparent hover:bg-neutral-800 text-neutral-300 text-xs px-4 py-2 border border-neutral-700 cursor-pointer"
                  style={{ borderRadius: 0 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider px-5 py-2 border-0 cursor-pointer"
                  style={{ borderRadius: 0 }}
                >
                  Send Mentorship Request &rarr;
                </button>
              </div>
            </form>
          </Modal>
        )}
      </main>
    </>
  );
};

export default StudentMentorshipPage;
