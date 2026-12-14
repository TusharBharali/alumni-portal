import React, { useState } from 'react';
import { useAdminStore } from '../adminStore';
import Modal from '../components/Modal';
import { DepartmentEvent } from '../types';
import { TEZPUR_UNIVERSITY_DEPARTMENTS, getDepartmentById } from '../departmentsData';
import { DepartmentMultiSelect } from '../../components/DepartmentMultiSelect';
import { getTargetedDepartmentDetails, matchesDepartmentScope } from '../../shared/portalStorage';

type ContentSubTab = 'events' | 'stories' | 'notices' | 'jobs';

export const DepartmentContentManager: React.FC = () => {
  const {
    currentUser,
    eventRsvps,
    getScopedEvents,
    getScopedStories,
    getScopedNotices,
    getScopedJobs,
    addDepartmentEvent,
    deleteDepartmentEvent,
    addDepartmentStory,
    deleteDepartmentStory,
    addDepartmentNotice,
    deleteDepartmentNotice,
    addDepartmentJob,
    deleteAlumniJob,
  } = useAdminStore();

  const [activeSubTab, setActiveSubTab] = useState<ContentSubTab>('events');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('ALL');

  // Modal states
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [inspectRsvpEvent, setInspectRsvpEvent] = useState<DepartmentEvent | null>(null);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState<{
    type: 'event' | 'story' | 'notice' | 'job';
    id: string;
    title: string;
  } | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'error' | 'success';
    message: string;
  } | null>(null);

  const defaultDeptIds =
    currentUser?.role === 'DEPT_ADMIN' && currentUser.departmentId
      ? [currentUser.departmentId]
      : [TEZPUR_UNIVERSITY_DEPARTMENTS[0].id];

  // Form states - Event
  const [eventTitle, setEventTitle] = useState('');
  const [eventTargetDeptIds, setEventTargetDeptIds] = useState<string[]>(defaultDeptIds);
  const [eventCategory, setEventCategory] = useState<'reunion' | 'webinar' | 'mentoring' | 'meetup'>('webinar');
  const [eventDateBadge, setEventDateBadge] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventButtonLabel, setEventButtonLabel] = useState('Register Now');

  // Form states - Story
  const [storyTitle, setStoryTitle] = useState('');
  const [storyDeptId, setStoryDeptId] = useState(
    currentUser?.role === 'DEPT_ADMIN' ? currentUser.departmentId || '' : TEZPUR_UNIVERSITY_DEPARTMENTS[0].id
  );
  const [storyCategory, setStoryCategory] = useState('Engineering Leadership');
  const [storyAuthor, setStoryAuthor] = useState('');
  const [storyBatch, setStoryBatch] = useState('');
  const [storyDesignation, setStoryDesignation] = useState('');
  const [storyQuote, setStoryQuote] = useState('');
  const [storyFull, setStoryFull] = useState('');

  // Form states - Notice
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeTargetDeptIds, setNoticeTargetDeptIds] = useState<string[]>(defaultDeptIds);
  const [noticeContent, setNoticeContent] = useState('');
  const [noticePinned, setNoticePinned] = useState(false);

  // Form states - Job Opening
  const [jobTitle, setJobTitle] = useState('');
  const [jobCompany, setJobCompany] = useState('');
  const [jobLocation, setJobLocation] = useState('');
  const [jobTargetDeptIds, setJobTargetDeptIds] = useState<string[]>(
    currentUser?.role === 'DEPT_ADMIN' && currentUser.departmentId
      ? [currentUser.departmentId]
      : ['ALL']
  );
  const [jobType, setJobType] = useState<'Full-time' | 'Internship' | 'Contract' | 'Remote'>('Full-time');
  const [jobExperience, setJobExperience] = useState('Freshers to 2 Years');
  const [jobContactName, setJobContactName] = useState(currentUser?.name || '');
  const [jobContactEmail, setJobContactEmail] = useState(currentUser?.email || '');
  const [jobDescription, setJobDescription] = useState('');
  const [jobRequirements, setJobRequirements] = useState('');
  const [jobApplyUrlOrEmail, setJobApplyUrlOrEmail] = useState('');

  // Feedback states
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!currentUser) return null;

  const isSuper = currentUser.role === 'SUPER_ADMIN';

  // Retrieve scoped items
  const scopedEvents = getScopedEvents().filter((e) => {
    if (!isSuper || selectedDeptFilter === 'ALL') return true;
    return matchesDepartmentScope(e, selectedDeptFilter);
  });

  const scopedStories = getScopedStories().filter((s) => {
    if (!isSuper || selectedDeptFilter === 'ALL') return true;
    return s.departmentId === selectedDeptFilter;
  });

  const scopedNotices = getScopedNotices().filter((n) => {
    if (!isSuper || selectedDeptFilter === 'ALL') return true;
    return matchesDepartmentScope(n, selectedDeptFilter);
  });

  const scopedJobs = getScopedJobs().filter((j) => {
    if (!isSuper || selectedDeptFilter === 'ALL') return true;
    return matchesDepartmentScope(j, selectedDeptFilter);
  });

  // Handlers
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (eventTargetDeptIds.length === 0) {
      setErrorMsg('Please select at least one target department.');
      return;
    }

    const result = await addDepartmentEvent({
      targetDepartmentIds: eventTargetDeptIds,
      title: eventTitle,
      category: eventCategory,
      categoryLabel: eventCategory.toUpperCase(),
      dateBadge: eventDateBadge,
      time: eventTime,
      location: eventLocation,
      description: eventDescription,
      buttonLabel: eventButtonLabel,
    });

    if (result.success) {
      setSuccessMsg(`Event "${eventTitle}" published successfully.`);
      setEventTitle('');
      setEventDateBadge('');
      setEventTime('');
      setEventLocation('');
      setEventDescription('');
      setEventTargetDeptIds(defaultDeptIds);
      setTimeout(() => {
        setEventModalOpen(false);
        setSuccessMsg(null);
      }, 1000);
    } else {
      setErrorMsg(result.error || 'Failed to publish event');
    }
  };

  const handleCreateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const targetDeptId = isSuper ? storyDeptId : currentUser.departmentId || '';
    const dept = getDepartmentById(targetDeptId);

    const result = await addDepartmentStory({
      departmentId: targetDeptId,
      departmentName: dept?.name || currentUser.departmentName || '',
      title: storyTitle,
      category: storyCategory,
      authorName: storyAuthor,
      batch: storyBatch,
      designation: storyDesignation,
      quote: storyQuote,
      fullStory: storyFull,
    });

    if (result.success) {
      setSuccessMsg(`Story "${storyTitle}" published successfully.`);
      setStoryTitle('');
      setStoryAuthor('');
      setStoryBatch('');
      setStoryDesignation('');
      setStoryQuote('');
      setStoryFull('');
      setTimeout(() => {
        setStoryModalOpen(false);
        setSuccessMsg(null);
      }, 1000);
    } else {
      setErrorMsg(result.error || 'Failed to publish story');
    }
  };

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (noticeTargetDeptIds.length === 0) {
      setErrorMsg('Please select at least one target department.');
      return;
    }

    const result = await addDepartmentNotice({
      targetDepartmentIds: noticeTargetDeptIds,
      title: noticeTitle,
      content: noticeContent,
      isPinned: noticePinned,
    });

    if (result.success) {
      setSuccessMsg(`Notice "${noticeTitle}" published successfully.`);
      setNoticeTitle('');
      setNoticeContent('');
      setNoticePinned(false);
      setNoticeTargetDeptIds(defaultDeptIds);
      setTimeout(() => {
        setNoticeModalOpen(false);
        setSuccessMsg(null);
      }, 1000);
    } else {
      setErrorMsg(result.error || 'Failed to publish notice');
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (jobTargetDeptIds.length === 0) {
      setErrorMsg('Please select at least one target department.');
      return;
    }

    const result = await addDepartmentJob({
      targetDepartmentIds: jobTargetDeptIds,
      title: jobTitle,
      company: jobCompany,
      location: jobLocation,
      jobType,
      experienceLevel: jobExperience,
      description: jobDescription,
      requirements: jobRequirements,
      applyUrlOrEmail: jobApplyUrlOrEmail,
      contactName: jobContactName,
      contactEmail: jobContactEmail,
    });

    if (result.success) {
      setSuccessMsg(`Job opening "${jobTitle}" at ${jobCompany} published successfully.`);
      setJobTitle('');
      setJobCompany('');
      setJobLocation('');
      setJobDescription('');
      setJobRequirements('');
      setJobApplyUrlOrEmail('');
      setJobTargetDeptIds(
        currentUser.role === 'DEPT_ADMIN' && currentUser.departmentId
          ? [currentUser.departmentId]
          : ['ALL']
      );
      setTimeout(() => {
        setJobModalOpen(false);
        setSuccessMsg(null);
      }, 1000);
    } else {
      setErrorMsg(result.error || 'Failed to publish job opening');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmModal) return;
    const { type, id, title } = deleteConfirmModal;
    setActionFeedback(null);

    let result: { success: boolean; error?: string } = { success: true };
    if (type === 'event') {
      result = await deleteDepartmentEvent(id);
    } else if (type === 'story') {
      result = await deleteDepartmentStory(id);
    } else if (type === 'notice') {
      result = await deleteDepartmentNotice(id);
    } else if (type === 'job') {
      result = await deleteAlumniJob(id);
    }

    setDeleteConfirmModal(null);

    if (!result.success) {
      setActionFeedback({
        type: 'error',
        message: result.error || 'Unable to remove this item.',
      });
    } else {
      setActionFeedback({
        type: 'success',
        message: `Removed "${title}" successfully.`,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white mb-1">
            Department Content & Frontend Manager
          </h1>
          <p className="text-xs text-neutral-400">
            {isSuper
              ? 'Super Admin oversight: Author and manage frontend events, stories, notices, and job openings across multiple or all departments.'
              : `Publish and manage events, stories, notices, and job openings for ${currentUser.departmentName} or target multiple partner departments.`}
          </p>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-3">
          {activeSubTab === 'events' && (
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setSuccessMsg(null);
                setEventModalOpen(true);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 border-0 cursor-pointer transition-colors"
              style={{ borderRadius: 0 }}
            >
              + Add Department Event
            </button>
          )}

          {activeSubTab === 'stories' && (
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setSuccessMsg(null);
                setStoryModalOpen(true);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 border-0 cursor-pointer transition-colors"
              style={{ borderRadius: 0 }}
            >
              + Add Alumni Story
            </button>
          )}

          {activeSubTab === 'notices' && (
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setSuccessMsg(null);
                setNoticeModalOpen(true);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 border-0 cursor-pointer transition-colors"
              style={{ borderRadius: 0 }}
            >
              + Add Department Notice
            </button>
          )}

          {activeSubTab === 'jobs' && (
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setSuccessMsg(null);
                setJobContactName((prev) => prev || currentUser.name);
                setJobContactEmail((prev) => prev || currentUser.email);
                setJobModalOpen(true);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 border-0 cursor-pointer transition-colors"
              style={{ borderRadius: 0 }}
            >
              + Add Job Opening
            </button>
          )}
        </div>
      </div>

      {/* Sub Tabs Navigation & Super Admin Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab('events')}
            className={`px-4 py-2 text-xs font-semibold transition-colors cursor-pointer border-0 ${
              activeSubTab === 'events'
                ? 'bg-blue-600 text-white'
                : 'bg-[#0f1420] text-neutral-400 hover:text-white'
            }`}
            style={{ borderRadius: 0 }}
          >
            Events ({scopedEvents.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('stories')}
            className={`px-4 py-2 text-xs font-semibold transition-colors cursor-pointer border-0 ${
              activeSubTab === 'stories'
                ? 'bg-blue-600 text-white'
                : 'bg-[#0f1420] text-neutral-400 hover:text-white'
            }`}
            style={{ borderRadius: 0 }}
          >
            Alumni Stories & Posts ({scopedStories.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('notices')}
            className={`px-4 py-2 text-xs font-semibold transition-colors cursor-pointer border-0 ${
              activeSubTab === 'notices'
                ? 'bg-blue-600 text-white'
                : 'bg-[#0f1420] text-neutral-400 hover:text-white'
            }`}
            style={{ borderRadius: 0 }}
          >
            Noticeboard ({scopedNotices.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('jobs')}
            className={`px-4 py-2 text-xs font-semibold transition-colors cursor-pointer border-0 ${
              activeSubTab === 'jobs'
                ? 'bg-blue-600 text-white'
                : 'bg-[#0f1420] text-neutral-400 hover:text-white'
            }`}
            style={{ borderRadius: 0 }}
          >
            Alumni Jobs ({scopedJobs.length})
          </button>
        </div>

        {/* Super Admin Department Filter */}
        {isSuper && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-400">Department:</span>
            <select
              value={selectedDeptFilter}
              onChange={(e) => setSelectedDeptFilter(e.target.value)}
              className="bg-[#121824] border border-neutral-700 text-white text-xs px-3 py-1.5 focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            >
              <option value="ALL">All {TEZPUR_UNIVERSITY_DEPARTMENTS.length} Departments</option>
              {TEZPUR_UNIVERSITY_DEPARTMENTS.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {actionFeedback && (
        <div
          className={`px-4 py-3 border text-xs flex items-center justify-between gap-4 ${
            actionFeedback.type === 'error'
              ? 'bg-red-950/40 border-red-800 text-red-200'
              : 'bg-emerald-950/40 border-emerald-800 text-emerald-200'
          }`}
          style={{ borderRadius: 0 }}
        >
          <span>{actionFeedback.message}</span>
          <button
            type="button"
            onClick={() => setActionFeedback(null)}
            className="text-neutral-400 hover:text-white bg-transparent border-0 cursor-pointer text-xs font-bold"
          >
            &times;
          </button>
        </div>
      )}

      {/* SubTab 1: EVENTS */}
      {activeSubTab === 'events' && (
        <div className="space-y-4">
          {scopedEvents.length === 0 ? (
            <div className="bg-[#0c1017] border border-neutral-800 p-12 text-center text-xs text-neutral-400" style={{ borderRadius: 0 }}>
              No events found for this department scope. Click &ldquo;+ Add Department Event&rdquo; to publish one.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {scopedEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="bg-[#0c1017] border border-neutral-800 p-5 flex flex-col justify-between hover:border-neutral-700 transition-colors"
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

                    <div className="flex flex-wrap items-center gap-1 mb-2">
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

                    <p className="text-xs text-neutral-300 line-clamp-3 mb-3 leading-relaxed">
                      {evt.description}
                    </p>

                    <div className="text-[11px] text-neutral-400 space-y-0.5 mb-4 pt-2 border-t border-neutral-800/80">
                      <div>Time: {evt.time}</div>
                      <div>Venue: {evt.location}</div>
                      <div>Published by: {evt.createdBy}</div>
                      <div>
                        <button
                          type="button"
                          onClick={() => setInspectRsvpEvent(evt)}
                          className="text-emerald-400 hover:text-emerald-300 font-semibold bg-transparent border-0 p-0 cursor-pointer underline text-[11px]"
                        >
                          Student Registrations: {eventRsvps.filter((r) => r.eventId === evt.id).length}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-neutral-800">
                    <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold">
                      Live on Frontend
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteConfirmModal({
                          type: 'event',
                          id: evt.id,
                          title: evt.title,
                        })
                      }
                      className="bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/50 text-[11px] px-3 py-1 cursor-pointer transition-colors"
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
      )}

      {/* SubTab 2: STORIES */}
      {activeSubTab === 'stories' && (
        <div className="space-y-4">
          {scopedStories.length === 0 ? (
            <div className="bg-[#0c1017] border border-neutral-800 p-12 text-center text-xs text-neutral-400" style={{ borderRadius: 0 }}>
              No alumni stories found for this department scope. Click &ldquo;+ Add Alumni Story&rdquo; to publish one.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {scopedStories.map((story) => (
                <div
                  key={story.id}
                  className="bg-[#0c1017] border border-neutral-800 p-5 flex flex-col justify-between hover:border-neutral-700 transition-colors"
                  style={{ borderRadius: 0 }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-neutral-800 text-neutral-300 border border-neutral-700">
                        {story.category}
                      </span>
                      <span className="text-[11px] text-neutral-400 font-medium">
                        {story.batch}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white mb-1">
                      {story.title}
                    </h3>

                    <div className="text-xs font-semibold text-blue-400 mb-2">
                      {story.authorName} &middot; {story.designation}
                    </div>

                    <div className="text-[11px] text-neutral-400 mb-3">
                      Department: {story.departmentName}
                    </div>

                    <blockquote className="bg-[#070a10] border-l-2 border-blue-500 p-3 text-xs italic text-neutral-300 mb-3">
                      &ldquo;{story.quote}&rdquo;
                    </blockquote>

                    {story.fullStory && (
                      <p className="text-xs text-neutral-400 line-clamp-3 leading-relaxed mb-3">
                        {story.fullStory}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-neutral-800">
                    <span className="text-[10px] text-neutral-400">
                      Author: {story.createdBy}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteConfirmModal({
                          type: 'story',
                          id: story.id,
                          title: story.title,
                        })
                      }
                      className="bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/50 text-[11px] px-3 py-1 cursor-pointer transition-colors"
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
      )}

      {/* SubTab 3: NOTICES */}
      {activeSubTab === 'notices' && (
        <div className="space-y-4">
          {scopedNotices.length === 0 ? (
            <div className="bg-[#0c1017] border border-neutral-800 p-12 text-center text-xs text-neutral-400" style={{ borderRadius: 0 }}>
              No notices published for this department. Click &ldquo;+ Add Department Notice&rdquo; to publish one.
            </div>
          ) : (
            <div className="space-y-3">
              {scopedNotices.map((notice) => (
                <div
                  key={notice.id}
                  className="bg-[#0c1017] border border-neutral-800 p-4 flex items-start justify-between gap-4"
                  style={{ borderRadius: 0 }}
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {notice.isPinned && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          Pinned Notice
                        </span>
                      )}
                      {getTargetedDepartmentDetails(notice).map((dept) => (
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
                            : getTargetedDepartmentDetails(notice).length > 1
                              ? dept.code
                              : dept.name}
                        </span>
                      ))}
                      <span className="text-xs text-neutral-500">&middot;</span>
                      <span className="text-xs text-neutral-400">{notice.date}</span>
                    </div>

                    <h4 className="text-sm font-bold text-white">
                      {notice.title}
                    </h4>

                    <p className="text-xs text-neutral-300 leading-relaxed">
                      {notice.content}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setDeleteConfirmModal({
                        type: 'notice',
                        id: notice.id,
                        title: notice.title,
                      })
                    }
                    className="bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/50 text-[11px] px-3 py-1 cursor-pointer transition-colors"
                    style={{ borderRadius: 0 }}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SubTab 4: JOBS MANAGEMENT */}
      {activeSubTab === 'jobs' && (
        <div className="space-y-4">
          {scopedJobs.length === 0 ? (
            <div className="bg-[#0c1017] border border-neutral-800 p-12 text-center text-xs text-neutral-400" style={{ borderRadius: 0 }}>
              No job postings found in this department scope. Click &ldquo;+ Add Job Opening&rdquo; to publish one.
            </div>
          ) : (
            <div className="space-y-3">
              {scopedJobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-[#0c1017] border border-neutral-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  style={{ borderRadius: 0 }}
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-white">{job.title}</span>
                      <span className="text-xs font-semibold text-blue-400">{job.company}</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-neutral-800 text-neutral-300 border border-neutral-700">
                        {job.jobType}
                      </span>
                      <span className="text-[10px] font-semibold text-neutral-400 border border-neutral-800 bg-[#080c14] px-2 py-0.5">
                        {job.experienceLevel}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                        Targets:
                      </span>
                      {getTargetedDepartmentDetails(job).map((dept) => (
                        <span
                          key={dept.id}
                          title={dept.name}
                          className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 border ${
                            dept.id === 'ALL'
                              ? 'bg-emerald-950/30 text-emerald-300 border-emerald-800/60'
                              : 'bg-blue-950/30 text-blue-300 border-blue-900/50'
                          }`}
                        >
                          {dept.id === 'ALL' ? 'All Departments' : `${dept.code} · ${dept.name}`}
                        </span>
                      ))}
                    </div>
                    <div className="text-[11px] text-neutral-400">
                      Posted by {job.alumniName} ({job.alumniEmail}) &middot; {job.location} &middot; Apply: {job.applyUrlOrEmail}
                    </div>
                    <p className="text-xs text-neutral-300 m-0">{job.description}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setDeleteConfirmModal({
                        type: 'job',
                        id: job.id,
                        title: `${job.title} at ${job.company}`,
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
      )}

      {/* MODAL: INSPECT EVENT REGISTRATIONS */}
      {inspectRsvpEvent && (
        <Modal
          isOpen={!!inspectRsvpEvent}
          onClose={() => setInspectRsvpEvent(null)}
          title={`Registered Students: ${inspectRsvpEvent.title}`}
          maxWidth="max-w-xl"
        >
          {(() => {
            const regs = eventRsvps.filter((r) => r.eventId === inspectRsvpEvent.id);
            return (
              <div className="space-y-3 text-xs">
                {regs.length === 0 ? (
                  <div className="p-6 text-center text-neutral-400 bg-[#080b11] border border-neutral-800">
                    No students have registered for this event yet.
                  </div>
                ) : (
                  regs.map((r) => (
                    <div
                      key={r.id}
                      className="p-3 bg-[#121824] border border-neutral-800 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{r.studentName}</span>
                        <span className="font-mono text-blue-400">{r.studentRoll}</span>
                      </div>
                      <div className="text-[11px] text-neutral-400">
                        {[r.departmentName, r.attendanceMode, r.studentEmail, r.studentPhone]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                      {r.focusArea && (
                        <div className="text-[11px] text-blue-300">Focus: {r.focusArea}</div>
                      )}
                      {r.portfolioOrResumeUrl && (
                        <div className="text-[11px]">
                          <a
                            href={r.portfolioOrResumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-400 hover:underline"
                          >
                            Resume / Portfolio Link &rarr;
                          </a>
                        </div>
                      )}
                      {r.questionsOrNotes && (
                        <div className="text-[11px] text-neutral-300 italic bg-[#080b11] p-2 border border-neutral-800 mt-1">
                          &ldquo;{r.questionsOrNotes}&rdquo;
                        </div>
                      )}
                    </div>
                  ))
                )}
                <div className="pt-2 border-t border-neutral-800 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setInspectRsvpEvent(null)}
                    className="bg-neutral-800 hover:bg-neutral-700 text-white text-xs px-4 py-2 border-0 cursor-pointer"
                    style={{ borderRadius: 0 }}
                  >
                    Close
                  </button>
                </div>
              </div>
            );
          })()}
        </Modal>
      )}

      {/* MODAL: ADD EVENT */}
      <Modal
        isOpen={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        title="Publish Department Event"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateEvent} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-950/40 border border-red-800 text-red-200 text-xs">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs">
              {successMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Event Title
            </label>
            <input
              type="text"
              required
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Category
            </label>
            <select
              value={eventCategory}
              onChange={(e) =>
                setEventCategory(e.target.value as 'reunion' | 'webinar' | 'mentoring' | 'meetup')
              }
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            >
              <option value="webinar">Department Webinar</option>
              <option value="reunion">Batch Reunion</option>
              <option value="mentoring">Career Mentoring Session</option>
              <option value="meetup">Alumni Chapter Meetup</option>
            </select>
          </div>

          <DepartmentMultiSelect
            label="Target Department Visibility *"
            selectedIds={eventTargetDeptIds}
            onChange={setEventTargetDeptIds}
            defaultDeptId={currentUser.departmentId}
            helperText="Target one department, select multiple departments across schools, or target All University Departments."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Date Badge Text
              </label>
              <input
                type="text"
                required
                value={eventDateBadge}
                onChange={(e) => setEventDateBadge(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Time
              </label>
              <input
                type="text"
                required
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Location or Platform
              </label>
              <input
                type="text"
                required
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Action Button Label
              </label>
              <input
                type="text"
                required
                value={eventButtonLabel}
                onChange={(e) => setEventButtonLabel(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Description
            </label>
            <textarea
              required
              rows={3}
              value={eventDescription}
              onChange={(e) => setEventDescription(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={() => setEventModalOpen(false)}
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
              Publish Event to Frontend
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: ADD STORY */}
      <Modal
        isOpen={storyModalOpen}
        onClose={() => setStoryModalOpen(false)}
        title="Publish Alumni Story or Spotlight"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateStory} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-950/40 border border-red-800 text-red-200 text-xs">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs">
              {successMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Story Headline / Title
            </label>
            <input
              type="text"
              required
              value={storyTitle}
              onChange={(e) => setStoryTitle(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Department
              </label>
              {isSuper ? (
                <select
                  value={storyDeptId}
                  onChange={(e) => setStoryDeptId(e.target.value)}
                  className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                  style={{ borderRadius: 0 }}
                >
                  {TEZPUR_UNIVERSITY_DEPARTMENTS.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  disabled
                  value={currentUser.departmentName}
                  className="w-full bg-[#0a0e16] border border-neutral-800 text-neutral-400 px-3 py-2 text-xs cursor-not-allowed"
                  style={{ borderRadius: 0 }}
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Category
              </label>
              <input
                type="text"
                required
                value={storyCategory}
                onChange={(e) => setStoryCategory(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Alumni Full Name
              </label>
              <input
                type="text"
                required
                value={storyAuthor}
                onChange={(e) => setStoryAuthor(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Batch / Programme
              </label>
              <input
                type="text"
                required
                value={storyBatch}
                onChange={(e) => setStoryBatch(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Designation & Organization
              </label>
              <input
                type="text"
                required
                value={storyDesignation}
                onChange={(e) => setStoryDesignation(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Key Quote / Highlight
            </label>
            <input
              type="text"
              required
              value={storyQuote}
              onChange={(e) => setStoryQuote(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Story Summary / Details
            </label>
            <textarea
              rows={4}
              value={storyFull}
              onChange={(e) => setStoryFull(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={() => setStoryModalOpen(false)}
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
              Publish Story to Frontend
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: ADD NOTICE */}
      <Modal
        isOpen={noticeModalOpen}
        onClose={() => setNoticeModalOpen(false)}
        title="Publish Department Notice"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreateNotice} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-950/40 border border-red-800 text-red-200 text-xs">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs">
              {successMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Notice Title
            </label>
            <input
              type="text"
              required
              value={noticeTitle}
              onChange={(e) => setNoticeTitle(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <DepartmentMultiSelect
            label="Target Department Visibility *"
            selectedIds={noticeTargetDeptIds}
            onChange={setNoticeTargetDeptIds}
            defaultDeptId={currentUser.departmentId}
            helperText="Publish to your department, select multiple departments, or target All University Departments."
          />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Notice Content
            </label>
            <textarea
              required
              rows={4}
              value={noticeContent}
              onChange={(e) => setNoticeContent(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="pinNotice"
              checked={noticePinned}
              onChange={(e) => setNoticePinned(e.target.checked)}
              className="cursor-pointer"
            />
            <label htmlFor="pinNotice" className="text-xs text-neutral-300 cursor-pointer">
              Pin this notice to the top of the announcement board
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={() => setNoticeModalOpen(false)}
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
              Publish Notice
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: ADD JOB OPENING */}
      <Modal
        isOpen={jobModalOpen}
        onClose={() => setJobModalOpen(false)}
        title="Post Job Opening or Internship Opportunity"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateJob} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-950/40 border border-red-800 text-red-200 text-xs">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs">
              {successMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Role / Job Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Software Engineer / Data Analyst"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Company / Organization *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Infosys, Microsoft, ONGC"
                value={jobCompany}
                onChange={(e) => setJobCompany(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Location *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Bengaluru / Remote"
                value={jobLocation}
                onChange={(e) => setJobLocation(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Job Type
              </label>
              <select
                value={jobType}
                onChange={(e) =>
                  setJobType(e.target.value as 'Full-time' | 'Internship' | 'Contract' | 'Remote')
                }
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              >
                <option value="Full-time">Full-time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
                <option value="Remote">Remote</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Experience Level
              </label>
              <input
                type="text"
                value={jobExperience}
                onChange={(e) => setJobExperience(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <DepartmentMultiSelect
            label="Target Department Visibility *"
            selectedIds={jobTargetDeptIds}
            onChange={setJobTargetDeptIds}
            defaultDeptId={currentUser.departmentId}
            helperText="Target one department, select multiple departments across schools, or target All University Departments."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Contact / Coordinator Name
              </label>
              <input
                type="text"
                value={jobContactName}
                onChange={(e) => setJobContactName(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
                Contact Email
              </label>
              <input
                type="email"
                value={jobContactEmail}
                onChange={(e) => setJobContactEmail(e.target.value)}
                className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Role Description &amp; Scope *
            </label>
            <textarea
              required
              rows={3}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              Requirements &amp; Preferred Skills *
            </label>
            <textarea
              required
              rows={2}
              value={jobRequirements}
              onChange={(e) => setJobRequirements(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1">
              How Students / Alumni Should Apply *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., https://careers.company.com or placement@tezu.ernet.in"
              value={jobApplyUrlOrEmail}
              onChange={(e) => setJobApplyUrlOrEmail(e.target.value)}
              className="w-full bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              style={{ borderRadius: 0 }}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={() => setJobModalOpen(false)}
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
              Publish Job Opening &rarr;
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: DELETE CONFIRMATION */}
      <Modal
        isOpen={!!deleteConfirmModal}
        onClose={() => setDeleteConfirmModal(null)}
        title="Confirm Removal"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-xs text-neutral-300 leading-relaxed">
            Are you sure you want to remove &ldquo;
            <span className="font-semibold text-white">{deleteConfirmModal?.title}</span>&rdquo;?
            This will immediately remove it from the portal and frontend.
          </p>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={() => setDeleteConfirmModal(null)}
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

export default DepartmentContentManager;

