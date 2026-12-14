import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { TopRibbon } from '../components/Ribbons';
import PageHero from '../components/PageHero';
import { useStudentStore } from './studentStore';
import { TEZPUR_UNIVERSITY_DEPARTMENTS, getDepartmentById } from '../admin/departmentsData';

export const StudentStoriesPage: React.FC = () => {
  const { currentStudent, stories, alumniMentors } = useStudentStore();

  const defaultDeptId = currentStudent?.departmentId || 'dept-cse';
  const [selectedDeptId, setSelectedDeptId] = useState<string>('ALL');

  const isMyDepartmentSelected = selectedDeptId === currentStudent?.departmentId;
  const selectedDepartment = useMemo(() => {
    if (selectedDeptId === 'ALL') return null;
    return getDepartmentById(selectedDeptId);
  }, [selectedDeptId]);

  const filteredStories = useMemo(() => {
    if (selectedDeptId === 'ALL') return stories;
    return stories.filter((s) => s.departmentId === selectedDeptId);
  }, [stories, selectedDeptId]);

  return (
    <>
      <TopRibbon />

      <main className="min-h-screen bg-[#050505] text-white pb-16">
        {/* Hero Section */}
        <PageHero
          eyebrow="TEZPUR UNIVERSITY · ALUMNI VOICES"
          title="Alumni Career Stories"
          subtitle="Experiences, perspectives and milestones from across the batches."
          features={[
            {
              title: 'CAREER PATHS',
              description: 'Explore job openings and engineering careers shared by TU graduates.',
              to: '/student/jobs',
              icon: (
                <svg className="feature-icon" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                  <rect x="5" y="6" width="30" height="22" rx="2" stroke="currentColor" strokeWidth="1.7" />
                  <path
                    d="M11 33h18M20 28v5M12 13h16M12 18h10"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <path
                    d="m26 22 3-3 3 3"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ),
            },
            {
              title: 'DEPARTMENT EVENTS',
              description: 'Attend technical talks, webinars, and campus reunions.',
              to: '/student/events',
              icon: (
                <svg className="feature-icon" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                  <path
                    d="M5 15 20 6l15 9M8 15v18h24V15M15 33V21h10v12M13 18h2m5 0h2m5 0h2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path d="M17 10h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
              ),
            },
            {
              title: 'STUDENT MENTORING',
              description: 'Connect directly with verified alumni mentors for interview prep & reviews.',
              to: '/student/mentorship',
              icon: (
                <svg className="feature-icon" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                  <path
                    d="M14 16a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM4 34v-3a7 7 0 0 1 14 0v3"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M26 10a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM20 34v-2.5a5.5 5.5 0 0 1 11 0V34"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
              ),
            },
          ]}
        />

        {/* Department Focus Banner */}
        <section className="max-w-6xl mx-auto px-4 mt-8 mb-8">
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
                {selectedDeptId === 'ALL'
                  ? `Showing ${filteredStories.length} alumni career stories across Tezpur University.`
                  : `Showing stories from ${selectedDepartment?.name}.`}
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

        {/* Stories Grid */}
        <section className="max-w-6xl mx-auto px-4">
          {filteredStories.length === 0 ? (
            <div className="p-12 text-center bg-[#0c1017] border border-neutral-800" style={{ borderRadius: 0 }}>
              <h3 className="text-base font-bold text-white mb-2">No stories published for this department yet</h3>
              <p className="text-xs text-neutral-400 max-w-md mx-auto mb-5">
                Explore stories from all Tezpur University departments or browse active alumni mentors directly.
              </p>
              <button
                type="button"
                onClick={() => setSelectedDeptId('ALL')}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider cursor-pointer border-0"
                style={{ borderRadius: 0 }}
              >
                View All Stories &rarr;
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStories.map((story) => {
                const matchingMentor = alumniMentors.find(
                  (m) =>
                    m.mentoringAvailable &&
                    (m.id === story.authorAlumniId ||
                      m.fullName.trim().toLowerCase() === story.authorName.trim().toLowerCase())
                );

                return (
                  <article
                    key={story.id}
                    className="bg-[#0c1017] border border-neutral-800 hover:border-neutral-700 transition-colors flex flex-col justify-between"
                    style={{ borderRadius: 0 }}
                  >
                    {story.imageUrl && (
                      <div className="h-48 overflow-hidden bg-neutral-900 border-b border-neutral-800">
                        <img
                          src={story.imageUrl}
                          alt={story.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    )}

                    <div className="p-6">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-blue-400 mb-2">
                        {story.departmentName} · {story.category}
                      </div>
                      <h3 className="text-lg font-bold text-white mb-2 leading-snug">
                        {story.title}
                      </h3>
                      <p className="text-xs text-neutral-300 italic mb-4 leading-relaxed">
                        &ldquo;{story.quote}&rdquo;
                      </p>
                      {story.fullStory && (
                        <p className="text-xs text-neutral-400 leading-relaxed whitespace-pre-line">
                          {story.fullStory}
                        </p>
                      )}
                    </div>

                    <div className="p-6 pt-3 border-t border-neutral-800/40 mt-4 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-white">{story.authorName}</div>
                        <div className="text-[11px] text-neutral-400">
                          {story.designation} · {story.batch}
                        </div>
                      </div>
                      {matchingMentor && (
                        <Link
                          to={`/student/mentorship?alumniId=${encodeURIComponent(matchingMentor.id)}`}
                          className="text-[11px] font-semibold text-blue-400 hover:text-blue-300 no-underline whitespace-nowrap"
                        >
                          Request Mentorship &rarr;
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="mt-12 text-center p-8 bg-[#0c1017] border border-neutral-800" style={{ borderRadius: 0 }}>
            <h3 className="text-base font-bold text-white mb-2">
              Looking for direct mentorship from these alumni?
            </h3>
            <p className="text-xs text-neutral-400 max-w-lg mx-auto mb-4">
              Book 1-on-1 mentorship slots, explore upcoming department mentoring sessions, or review alumni-posted internships and job openings.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/student/mentorship"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider no-underline"
                style={{ borderRadius: 0 }}
              >
                Browse Alumni Mentors &rarr;
              </Link>
              <Link
                to="/student/events"
                className="px-5 py-2.5 bg-[#121824] hover:bg-[#1a2333] border border-neutral-700 text-white text-xs font-bold uppercase tracking-wider no-underline"
                style={{ borderRadius: 0 }}
              >
                Upcoming Mentoring Events &rarr;
              </Link>
              <Link
                to="/student/jobs"
                className="px-5 py-2.5 bg-[#121824] hover:bg-[#1a2333] border border-neutral-700 text-white text-xs font-bold uppercase tracking-wider no-underline"
                style={{ borderRadius: 0 }}
              >
                Browse Alumni Jobs &rarr;
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};

export default StudentStoriesPage;
