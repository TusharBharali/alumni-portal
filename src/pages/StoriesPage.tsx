import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Quote } from 'lucide-react';
import { TopRibbon } from '../components/Ribbons';
import PageHero from '../components/PageHero';
import { AlumniRecord, DepartmentStory } from '../admin/types';
import { TEZPUR_UNIVERSITY_DEPARTMENTS } from '../admin/departmentsData';
import {
  PORTAL_STORAGE_KEYS,
  SEED_DEFAULTS,
  readCollection,
  subscribePortalStorage,
} from '../shared/portalStorage';

interface StoriesPageProps {
  onOpenJoin: () => void;
}

const CURATED_ARCHIVE_STORIES: DepartmentStory[] = [
  {
    id: 'curated-pragyan',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science and Engineering',
    title: 'Building Cloud Infrastructure From Assam',
    category: 'STARTUP & FOUNDING',
    authorName: 'Pragyan Jyoti Borah',
    batch: 'Batch of 2015',
    designation: 'Co-Founder, Cloud Infrastructure Services',
    quote:
      'Building a software technology startup right here in Assam was an ambitious dream. The technical training, systems intuition, and unwavering encouragement from our professors in Napaam made it achievable.',
    createdAt: '2026-08-15T10:00:00Z',
    createdBy: 'Tezpur University Editorial',
  },
  {
    id: 'curated-debashree',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science and Engineering',
    title: 'Lifelong Bonds & Senior Mentorship',
    category: 'AI & RESEARCH',
    authorName: 'Debashree Goswami',
    batch: 'Batch of 2018',
    designation: 'Senior Applied AI Scientist',
    quote:
      'The friendships and collaborative culture formed in the department laboratories stay with you throughout your life. Every major career transition I made was supported by advice and referrals from university seniors.',
    createdAt: '2026-08-20T10:00:00Z',
    createdBy: 'Tezpur University Editorial',
  },
  {
    id: 'curated-bikash',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science and Engineering',
    title: 'Placement Confidence Through Alumni Mock Interviews',
    category: 'MENTORSHIP IMPACT',
    authorName: 'Bikash Pratim Phukan',
    batch: 'Batch of 2021',
    designation: 'Senior Software Engineer, Platform Infrastructure',
    quote:
      'Connecting with alumni through one-on-one resume reviews and mock technical interviews gave me the clarity and confidence to secure multiple placement offers before our graduation semester concluded.',
    createdAt: '2026-08-25T10:00:00Z',
    createdBy: 'Tezpur University Editorial',
  },
];

export const StoriesPage: React.FC<StoriesPageProps> = ({ onOpenJoin }) => {
  const [liveStories, setLiveStories] = useState<DepartmentStory[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.STORIES, SEED_DEFAULTS.stories)
  );
  const [alumniList, setAlumniList] = useState<AlumniRecord[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.ALUMNI, SEED_DEFAULTS.alumni)
  );
  const [selectedDeptId, setSelectedDeptId] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    return subscribePortalStorage([PORTAL_STORAGE_KEYS.STORIES, PORTAL_STORAGE_KEYS.ALUMNI], () => {
      setLiveStories(readCollection(PORTAL_STORAGE_KEYS.STORIES, SEED_DEFAULTS.stories));
      setAlumniList(readCollection(PORTAL_STORAGE_KEYS.ALUMNI, SEED_DEFAULTS.alumni));
    });
  }, []);

  const combinedStories = useMemo(() => {
    const liveKeys = new Set(
      liveStories.map((s) => `${s.authorName.trim().toLowerCase()}::${s.title.trim().toLowerCase()}`)
    );
    const liveAuthors = new Set(liveStories.map((s) => s.authorName.trim().toLowerCase()));
    const extras = CURATED_ARCHIVE_STORIES.filter(
      (c) =>
        !liveKeys.has(`${c.authorName.trim().toLowerCase()}::${c.title.trim().toLowerCase()}`) &&
        !liveAuthors.has(c.authorName.trim().toLowerCase())
    );
    return [...liveStories, ...extras];
  }, [liveStories]);

  const filteredStories = useMemo(() => {
    return combinedStories.filter((s) => {
      if (selectedDeptId !== 'ALL' && s.departmentId !== selectedDeptId) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          s.title.toLowerCase().includes(q) ||
          s.authorName.toLowerCase().includes(q) ||
          s.quote.toLowerCase().includes(q) ||
          s.designation.toLowerCase().includes(q) ||
          s.departmentName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [combinedStories, selectedDeptId, searchQuery]);

  const activeMentors = useMemo(
    () => alumniList.filter((a) => a.status === 'APPROVED' && a.mentoringAvailable),
    [alumniList]
  );

  return (
    <>
      <TopRibbon />

      <main>
        {/* Hero Section */}
        <PageHero
          eyebrow="TEZPUR UNIVERSITY · ALUMNI NETWORK"
          title="Alumni Stories & Journeys"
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
              title: 'ACADEMIC RESEARCH',
              description: 'Pioneering breakthroughs across all 4 schools and 32 departments.',
              to: '/about',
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

        {/* Featured Journey */}
        <section className="about-section">
          <div className="about-copy">
            <h2 className="serif">From Late-Night Labs in Napaam to Cloud Systems at Scale</h2>
            <p>
              "When I joined Tezpur University, building distributed computing infrastructure felt like something only
              distant tech giants did. Our late-night debug sessions in the department labs changed that completely. We
              learned to reason about systems from first principles."
            </p>
            <p>
              Today, graduates like Ankur Sarma are leading engineering teams that power high-scale cloud platforms used
              by developers globally. His journey reflects what makes our university special: deep foundational
              understanding, supportive faculty, and peers who push you to solve hard problems.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/student/mentorship"
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider no-underline transition-colors"
                style={{ borderRadius: 0 }}
              >
                Request Mentorship (Students) &rarr;
              </Link>
              <button
                type="button"
                onClick={onOpenJoin}
                className="px-4 py-2.5 bg-[#121824] hover:bg-[#1a2333] border border-neutral-700 text-neutral-200 hover:text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
                style={{ borderRadius: 0 }}
              >
                Join Alumni Network &rarr;
              </button>
            </div>
          </div>
          <img
            className="about-photo"
            src="/ALUMINI.jpg"
            alt="Tezpur University graduates celebrating together"
            loading="lazy"
          />
        </section>

        {/* Perspectives Across Generations */}
        <section className="dark-section">
          <div className="container-inner">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-8 mb-8 border-b border-white/10">
              <div>
                <div className="section-eyebrow">ALUMNI VOICES ACROSS GENERATIONS</div>
                <h2 className="serif section-title m-0">Perspectives Across Generations.</h2>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search alumni, role, or story..."
                    aria-label="Search alumni stories"
                    className="w-full sm:w-56 bg-[#0d131f] border border-neutral-700/80 text-white text-xs pl-9 pr-3 py-2.5 focus:outline-none focus:border-blue-500 transition-colors"
                    style={{ borderRadius: 0 }}
                  />
                </div>

                <select
                  value={selectedDeptId}
                  onChange={(e) => setSelectedDeptId(e.target.value)}
                  aria-label="Filter stories by department"
                  className="bg-[#0d131f] border border-neutral-700/80 text-neutral-100 text-xs px-3.5 py-2.5 focus:outline-none focus:border-blue-500 cursor-pointer min-w-[220px]"
                  style={{ borderRadius: 0 }}
                >
                  <option value="ALL">All Departments ({combinedStories.length})</option>
                  {TEZPUR_UNIVERSITY_DEPARTMENTS.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredStories.length === 0 ? (
              <div className="p-12 text-center bg-[#0a0f18] border border-white/10 text-xs text-neutral-400 space-y-3">
                <div className="text-sm font-semibold text-white">No alumni stories match this selection</div>
                <p className="max-w-md mx-auto m-0 leading-relaxed">
                  Try clearing your search filter or switching back to all Tezpur University departments.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDeptId('ALL');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider border-0 cursor-pointer"
                  style={{ borderRadius: 0 }}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid-2">
                {filteredStories.map((s) => {
                  const initials = s.authorName
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase();

                  const matchingMentor = activeMentors.find(
                    (m) =>
                      m.id === s.authorAlumniId ||
                      m.fullName.trim().toLowerCase() === s.authorName.trim().toLowerCase()
                  );

                  return (
                    <article key={s.id} className="alumni-voice-card">
                      <div>
                        {/* Card Top Metadata Row */}
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                          <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest bg-blue-500/10 text-blue-300 border border-blue-500/25">
                            {s.departmentName}
                          </span>
                          <span className="px-2 py-1 text-[10px] font-semibold uppercase tracking-widest bg-white/[0.04] text-neutral-300 border border-white/10">
                            {s.category}
                          </span>
                        </div>

                        {/* Story Headline */}
                        <h3 className="serif text-[25px] leading-snug text-white font-normal mb-4">
                          {s.title}
                        </h3>

                        {/* Quote Callout */}
                        <div className="relative pl-4 border-l-2 border-blue-500/70 py-1 mb-4">
                          <Quote className="w-4 h-4 text-blue-400/70 mb-1.5" aria-hidden="true" />
                          <blockquote className="m-0 text-[14px] leading-relaxed text-neutral-200 italic font-normal">
                            &ldquo;{s.quote}&rdquo;
                          </blockquote>
                        </div>

                        {s.fullStory && (
                          <p className="text-[13px] text-neutral-400 leading-relaxed m-0 mt-3 whitespace-pre-line">
                            {s.fullStory}
                          </p>
                        )}
                      </div>

                      {/* Author Footer */}
                      <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 bg-blue-600/20 border border-blue-500/40 text-blue-300 font-bold text-xs flex items-center justify-center flex-shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-white truncate">
                              {s.authorName}
                            </div>
                            <div className="text-xs text-neutral-400 truncate">
                              {s.batch} &middot; {s.designation}
                            </div>
                          </div>
                        </div>

                        {matchingMentor && (
                          <Link
                            to={`/student/mentorship?alumniId=${encodeURIComponent(matchingMentor.id)}`}
                            className="px-3 py-1.5 bg-blue-600/15 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/35 text-[11px] font-semibold uppercase tracking-wider transition-colors no-underline whitespace-nowrap"
                          >
                            Seek Mentorship &rarr;
                          </Link>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Call to action */}
        <section className="cta-section">
          <div className="container-inner">
            <div className="callout-box">
              <div>
                <h3>Have a Story to Share?</h3>
                <p>
                  Every graduate took a unique path from university grounds into the world. Share your reflections,
                  career milestones, or advice to inspire current students and celebrate our community.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenJoin}
                className="callout-btn cursor-pointer border-0"
                style={{ borderRadius: 0 }}
              >
                JOIN NETWORK &rarr;
              </button>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};

export default StoriesPage;
