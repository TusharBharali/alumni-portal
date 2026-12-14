import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStudentStore } from './studentStore';
import { DepartmentEvent } from '../admin/types';
import { TEZPUR_UNIVERSITY_DEPARTMENTS, getDepartmentById } from '../admin/departmentsData';
import {
  getTargetedDepartmentDetails,
  matchesDepartmentScope,
} from '../shared/portalStorage';
import { TopRibbon } from '../components/Ribbons';
import Modal from '../admin/components/Modal';

export const StudentEventsPage: React.FC = () => {
  const {
    currentStudent,
    events,
    rsvpEvent,
    cancelRsvp,
    isRsvpd,
    getMyRsvp,
    getEventRsvpCount,
  } = useStudentStore();
  const [searchParams] = useSearchParams();
  const focusedEventId = searchParams.get('eventId');

  // By default, filter is set to the student's department!
  const defaultDeptId = currentStudent?.departmentId || 'dept-cse';
  const [selectedDeptId, setSelectedDeptId] = useState<string>(defaultDeptId);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [rsvpNotification, setRsvpNotification] = useState<string | null>(null);

  // Registration Form Modal State
  const [registerModalEvent, setRegisterModalEvent] = useState<DepartmentEvent | null>(null);
  const [regEmail, setRegEmail] = useState<string>(currentStudent?.email || '');
  const [regPhone, setRegPhone] = useState<string>('');
  const [attendanceMode, setAttendanceMode] = useState<'Online' | 'In-Person'>('Online');
  const [focusArea, setFocusArea] = useState<string>('');
  const [portfolioUrl, setPortfolioUrl] = useState<string>('');
  const [questionsOrNotes, setQuestionsOrNotes] = useState<string>('');
  const [regError, setRegError] = useState<string | null>(null);

  // Receipt / Details Modal for already registered events
  const [receiptEvent, setReceiptEvent] = useState<DepartmentEvent | null>(null);

  useEffect(() => {
    if (focusedEventId) {
      const target = events.find((e) => e.id === focusedEventId);
      if (target && selectedDeptId !== 'ALL' && !matchesDepartmentScope(target, selectedDeptId)) {
        const nextScope = target.targetDepartmentIds?.[0] || target.departmentId || 'ALL';
        setSelectedDeptId(nextScope);
      }
    }
  }, [focusedEventId, events]);

  const selectedDepartment = useMemo(() => {
    if (selectedDeptId === 'ALL') return null;
    return getDepartmentById(selectedDeptId);
  }, [selectedDeptId]);

  const isMyDepartmentSelected = selectedDeptId === currentStudent?.departmentId;

  // Filter events
  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      // Department filter
      if (selectedDeptId !== 'ALL' && !matchesDepartmentScope(evt, selectedDeptId)) {
        return false;
      }

      // Category filter
      if (selectedCategory !== 'all' && evt.category !== selectedCategory) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = evt.title.toLowerCase().includes(q);
        const matchDesc = evt.description.toLowerCase().includes(q);
        const matchLoc = evt.location.toLowerCase().includes(q);
        const matchDept =
          evt.departmentName?.toLowerCase().includes(q) ||
          getTargetedDepartmentDetails(evt).some(
            (d) => d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q)
          );
        return matchTitle || matchDesc || matchLoc || matchDept;
      }

      return true;
    });
  }, [events, selectedDeptId, selectedCategory, searchQuery]);

  const getDefaultFocusArea = (category: DepartmentEvent['category']) => {
    switch (category) {
      case 'webinar':
        return 'Technical Q&A & Career Insights';
      case 'mentoring':
        return 'Mock Interview & Resume Critique';
      case 'reunion':
        return 'Student Project Showcase & Networking';
      case 'meetup':
        return 'Industry Networking & Mentorship';
      default:
        return 'General Participation';
    }
  };

  const handleOpenRegistrationForm = (event: DepartmentEvent) => {
    const locLower = event.location.toLowerCase();
    const isOnlineEvent =
      locLower.includes('online') || locLower.includes('virtual') || locLower.includes('meet');
    setRegisterModalEvent(event);
    setRegEmail(currentStudent?.email || '');
    setRegPhone('');
    setAttendanceMode(isOnlineEvent ? 'Online' : 'In-Person');
    setFocusArea(getDefaultFocusArea(event.category));
    setPortfolioUrl('');
    setQuestionsOrNotes('');
    setRegError(null);
  };

  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerModalEvent) return;
    setRegError(null);

    if (!regEmail.trim() || !regPhone.trim()) {
      setRegError('Please provide both your email address and contact phone number.');
      return;
    }

    const res = await rsvpEvent(registerModalEvent.id, {
      studentEmail: regEmail,
      studentPhone: regPhone,
      attendanceMode,
      focusArea,
      portfolioOrResumeUrl: portfolioUrl,
      questionsOrNotes,
    });

    if (res.success) {
      const eventTitle = registerModalEvent.title;
      setRegisterModalEvent(null);
      setRsvpNotification(
        `Registration confirmed for "${eventTitle}"! Confirmation details sent to ${regEmail.trim()}.`
      );
      setTimeout(() => setRsvpNotification(null), 5000);
    } else {
      setRegError(res.error || 'Failed to complete registration.');
    }
  };

  const categories = [
    { key: 'all', label: 'All Categories' },
    { key: 'reunion', label: 'Campus Reunions' },
    { key: 'webinar', label: 'Webinars & Talks' },
    { key: 'mentoring', label: 'Student Mentoring' },
    { key: 'meetup', label: 'Regional Meetups' },
  ];

  const getModalHeading = (evt: DepartmentEvent) => {
    switch (evt.category) {
      case 'webinar':
        return `Webinar Registration: ${evt.title}`;
      case 'mentoring':
        return `Mentoring / Workshop Registration: ${evt.title}`;
      case 'reunion':
        return `Reunion RSVP Form: ${evt.title}`;
      case 'meetup':
        return `Meetup Registration: ${evt.title}`;
      default:
        return `Event Registration: ${evt.title}`;
    }
  };

  return (
    <>
      <TopRibbon />

      <main className="min-h-screen pb-16 bg-[#050505] text-white">
        {/* Hero Section */}
        <section className="events-hero pt-12 pb-8 px-4 text-center max-w-5xl mx-auto">
          <h1 className="serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-3">
            Tezpur University Events
          </h1>
          <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl mx-auto leading-relaxed">
            Exclusive campus gatherings, alumni webinars, and career mentoring sessions. By default, this schedule shows events tailored to your department.
          </p>
        </section>

        {/* Department Focus Banner */}
        <section className="max-w-6xl mx-auto px-4 mb-6">
          <div
            className="bg-[#0c1017] border border-neutral-800 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            style={{ borderRadius: 0, minHeight: '104px' }}
          >
            {/* Left Content Column */}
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
                  ? `Logged in as ${currentStudent?.fullName}. Showing events tailored for ${currentStudent?.departmentName}.`
                  : `Browsing events from other departments across Tezpur University.`}
              </div>
            </div>

            {/* Right Side Buttons */}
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

        {/* RSVP Notification Banner */}
        {rsvpNotification && (
          <div className="max-w-6xl mx-auto px-4 mb-6">
            <div className="p-4 bg-emerald-950/80 border border-emerald-600 text-emerald-200 text-xs flex items-center justify-between">
              <span>{rsvpNotification}</span>
              <button
                type="button"
                onClick={() => setRsvpNotification(null)}
                className="text-emerald-400 hover:text-white bg-transparent border-0 cursor-pointer font-bold ml-4"
              >
                [X]
              </button>
            </div>
          </div>
        )}

        {/* Filters and Search Bar */}
        <section className="max-w-6xl mx-auto px-4 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer border-0 ${
                    selectedCategory === cat.key
                      ? 'bg-blue-600 text-white'
                      : 'bg-[#121824] text-neutral-400 hover:text-white'
                  }`}
                  style={{ borderRadius: 0 }}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div>
              <input
                type="text"
                placeholder="Search events by title, venue..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#121824] border border-neutral-700 text-white text-xs px-3.5 py-2 focus:outline-none focus:border-blue-500 w-full sm:w-64"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>
        </section>

        {/* Events Grid */}
        <section className="max-w-6xl mx-auto px-4">
          {filteredEvents.length === 0 ? (
            <div className="p-12 text-center bg-[#0c1017] border border-neutral-800" style={{ borderRadius: 0 }}>
              <h3 className="text-base font-bold text-white mb-2">No events scheduled for this selection</h3>
              <p className="text-xs text-neutral-400 max-w-md mx-auto mb-5 leading-relaxed">
                There are currently no events posted matching your criteria for{' '}
                {selectedDepartment?.name || 'this department'}. You can check back soon or browse events across all university departments.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedDeptId('ALL');
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider cursor-pointer border-0"
                style={{ borderRadius: 0 }}
              >
                View All University Events &rarr;
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((event) => {
                const rsvpd = isRsvpd(event.id);
                const rsvpCount = getEventRsvpCount(event.id);
                const isFocused = focusedEventId === event.id;

                return (
                  <article
                    key={event.id}
                    className={`bg-[#0c1017] border transition-colors flex flex-col justify-between ${
                      isFocused
                        ? 'border-blue-500 ring-1 ring-blue-500/40'
                        : 'border-neutral-800 hover:border-neutral-700'
                    }`}
                    style={{ borderRadius: 0 }}
                  >
                    <div className="p-6">
                      {/* Top meta tags */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-950/80 px-2 py-0.5 border border-blue-500/30">
                          {event.categoryLabel || event.category.toUpperCase()}
                        </span>
                        <span className="text-[11px] font-bold tracking-wider text-neutral-300 font-mono">
                          {event.dateBadge}
                        </span>
                      </div>

                      {/* Department Tag */}
                      <div className="text-[11px] font-medium text-neutral-400 mb-2 flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1">
                          {getTargetedDepartmentDetails(event).map((dept) => (
                            <span
                              key={dept.id}
                              title={dept.name}
                              className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 border ${
                                dept.id === 'ALL'
                                  ? 'bg-emerald-950/40 text-emerald-300 border-emerald-700/50'
                                  : 'bg-[#121824] text-neutral-300 border-neutral-700'
                              }`}
                            >
                              {dept.id === 'ALL'
                                ? 'All Departments'
                                : getTargetedDepartmentDetails(event).length > 1
                                  ? dept.code
                                  : dept.name}
                            </span>
                          ))}
                        </div>
                        <span className="text-[10px] text-emerald-400 font-semibold shrink-0">
                          {rsvpCount} {rsvpCount === 1 ? 'Student' : 'Students'} Registered
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-lg font-bold text-white mb-2 leading-snug">
                        {event.title}
                      </h3>

                      {/* Time & Venue */}
                      <div className="text-xs text-neutral-300 flex flex-col gap-1 mb-3 pt-2 border-t border-neutral-800/80">
                        <div className="flex items-center gap-1.5 text-neutral-400">
                          <span className="font-semibold text-neutral-200">Time:</span> {event.time}
                        </div>
                        <div className="flex items-center gap-1.5 text-neutral-400">
                          <span className="font-semibold text-neutral-200">Venue:</span> {event.location}
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-neutral-400 leading-relaxed">
                        {event.description}
                      </p>
                    </div>

                    {/* Action Bar */}
                    <div className="p-6 pt-0 border-t border-neutral-800/40 mt-4">
                      {rsvpd ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setReceiptEvent(event)}
                            className="flex-1 py-2.5 text-center text-xs font-bold uppercase tracking-wider bg-emerald-950 hover:bg-emerald-900/70 text-emerald-300 border border-emerald-600/40 cursor-pointer"
                            style={{ borderRadius: 0 }}
                          >
                            Registered &middot; View Pass
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await cancelRsvp(event.id);
                              setRsvpNotification(`Cancelled registration for "${event.title}".`);
                              setTimeout(() => setRsvpNotification(null), 3000);
                            }}
                            className="py-2.5 px-3 text-xs font-semibold uppercase tracking-wider bg-[#121824] hover:bg-red-950/60 text-neutral-300 hover:text-red-300 border border-neutral-700 cursor-pointer"
                            style={{ borderRadius: 0 }}
                            title="Cancel Registration"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleOpenRegistrationForm(event)}
                          className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer border-0"
                          style={{ borderRadius: 0 }}
                        >
                          {event.buttonLabel || 'REGISTER FOR EVENT ↗'}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* EVENT REGISTRATION FORM MODAL */}
        {registerModalEvent && (
          <Modal
            isOpen={!!registerModalEvent}
            onClose={() => setRegisterModalEvent(null)}
            title={getModalHeading(registerModalEvent)}
            maxWidth="max-w-xl"
          >
            <form onSubmit={handleSubmitRegistration} className="space-y-4 text-xs">
              {regError && (
                <div className="p-3 bg-red-950/60 border border-red-800 text-red-200">
                  {regError}
                </div>
              )}

              {/* Event Summary Banner */}
              <div className="p-3.5 bg-[#121824] border border-blue-800/40 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                    {registerModalEvent.categoryLabel || registerModalEvent.category}
                  </span>
                  <span className="text-[11px] font-mono text-neutral-300">
                    {registerModalEvent.dateBadge}
                  </span>
                </div>
                <div className="font-bold text-white text-sm">{registerModalEvent.title}</div>
                <div className="text-neutral-400 text-[11px]">
                  {registerModalEvent.time} &middot; {registerModalEvent.location}
                </div>
              </div>

              {/* Verified Student Identity (Read-only from Student Session) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-[#080b11] border border-neutral-800">
                <div>
                  <span className="text-[10px] uppercase font-bold text-neutral-500 block">
                    Student Name
                  </span>
                  <span className="text-white font-semibold">{currentStudent?.fullName}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-neutral-500 block">
                    Roll Number
                  </span>
                  <span className="text-blue-400 font-mono font-bold">
                    {currentStudent?.rollNumber}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-neutral-500 block">
                    Programme
                  </span>
                  <span className="text-neutral-200">{currentStudent?.programme}</span>
                </div>
              </div>

              {/* Contact Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                    Email for Updates / Link *
                  </label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                    style={{ borderRadius: 0 }}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 9XXXXXXXXX"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                    style={{ borderRadius: 0 }}
                  />
                </div>
              </div>

              {/* Attendance Mode & Focus Area */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                    Attendance Mode *
                  </label>
                  <select
                    value={attendanceMode}
                    onChange={(e) =>
                      setAttendanceMode(e.target.value as 'Online' | 'In-Person')
                    }
                    className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                    style={{ borderRadius: 0 }}
                  >
                    <option value="Online">Online (Video Link)</option>
                    <option value="In-Person">In-Person (Campus Venue)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                    {registerModalEvent.category === 'mentoring'
                      ? 'Session Focus / Track *'
                      : 'Primary Interest / Track'}
                  </label>
                  <input
                    type="text"
                    required={registerModalEvent.category === 'mentoring'}
                    value={focusArea}
                    onChange={(e) => setFocusArea(e.target.value)}
                    className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                    style={{ borderRadius: 0 }}
                  />
                </div>
              </div>

              {/* Mentoring / Workshop Resume or Portfolio URL */}
              {registerModalEvent.category === 'mentoring' && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                    Resume / GitHub / LinkedIn URL (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://drive.google.com/... or https://github.com/..."
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                    style={{ borderRadius: 0 }}
                  />
                </div>
              )}

              {/* Questions / Notes */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                  {registerModalEvent.category === 'webinar'
                    ? 'Questions or Topics for the Speaker (Optional)'
                    : registerModalEvent.category === 'mentoring'
                    ? 'Preparation Goals / Areas for Feedback'
                    : 'Additional Notes or Remarks (Optional)'}
                </label>
                <textarea
                  rows={3}
                  value={questionsOrNotes}
                  onChange={(e) => setQuestionsOrNotes(e.target.value)}
                  placeholder={
                    registerModalEvent.category === 'webinar'
                      ? 'Share any technical questions you would like addressed during Q&A...'
                      : 'Let the organizer know your goals or expectations...'
                  }
                  className="w-full bg-[#121824] border border-neutral-700 text-white p-2.5 text-xs focus:outline-none focus:border-blue-500"
                  style={{ borderRadius: 0 }}
                />
              </div>

              <label className="flex items-center gap-2 text-[11px] text-neutral-300 cursor-pointer pt-1">
                <input type="checkbox" required defaultChecked />
                <span>
                  I confirm my registration as {currentStudent?.fullName} ({currentStudent?.rollNumber}).
                </span>
              </label>

              <div className="pt-3 border-t border-neutral-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRegisterModalEvent(null)}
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
                  Confirm Registration &rarr;
                </button>
              </div>
            </form>
          </Modal>
        )}

        {/* REGISTERED PASS / RECEIPT MODAL */}
        {receiptEvent && (
          <Modal
            isOpen={!!receiptEvent}
            onClose={() => setReceiptEvent(null)}
            title="Confirmed Event Registration"
            maxWidth="max-w-md"
          >
            {(() => {
              const myRsvp = getMyRsvp(receiptEvent.id);
              return (
                <div className="space-y-4 text-xs">
                  <div className="p-3 bg-emerald-950/40 border border-emerald-600/40 text-emerald-200">
                    <div className="font-bold text-sm text-white mb-0.5">
                      {receiptEvent.title}
                    </div>
                    <div className="text-[11px] text-emerald-300">
                      {receiptEvent.dateBadge} &middot; {receiptEvent.time}
                    </div>
                    <div className="text-[11px] text-neutral-300 mt-1">
                      Venue: {receiptEvent.location}
                    </div>
                  </div>

                  <div className="bg-[#121824] border border-neutral-800 p-3 space-y-1.5">
                    <div>
                      <span className="text-neutral-400">Attendee: </span>
                      <span className="text-white font-semibold">
                        {myRsvp?.studentName} ({myRsvp?.studentRoll})
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-400">Email: </span>
                      <span className="text-blue-300 font-mono">{myRsvp?.studentEmail}</span>
                    </div>
                    {myRsvp?.studentPhone && (
                      <div>
                        <span className="text-neutral-400">Phone: </span>
                        <span className="text-neutral-200">{myRsvp.studentPhone}</span>
                      </div>
                    )}
                    {myRsvp?.attendanceMode && (
                      <div>
                        <span className="text-neutral-400">Mode: </span>
                        <span className="text-neutral-200">{myRsvp.attendanceMode}</span>
                      </div>
                    )}
                    {myRsvp?.focusArea && (
                      <div>
                        <span className="text-neutral-400">Track / Focus: </span>
                        <span className="text-neutral-200">{myRsvp.focusArea}</span>
                      </div>
                    )}
                    {myRsvp?.questionsOrNotes && (
                      <div className="pt-1 border-t border-neutral-800">
                        <span className="text-neutral-400 block mb-0.5">Notes / Questions:</span>
                        <span className="text-neutral-300 italic">{myRsvp.questionsOrNotes}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-neutral-800 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setReceiptEvent(null)}
                      className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider px-5 py-2 border-0 cursor-pointer"
                      style={{ borderRadius: 0 }}
                    >
                      Done
                    </button>
                  </div>
                </div>
              );
            })()}
          </Modal>
        )}
      </main>
    </>
  );
};

export default StudentEventsPage;
