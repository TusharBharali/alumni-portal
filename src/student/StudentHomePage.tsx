import React from 'react';
import { Link } from 'react-router-dom';
import { TopRibbon } from '../components/Ribbons';
import PageHero from '../components/PageHero';
import CalendarCard from '../components/CalendarCard';
import { useStudentStore } from './studentStore';
import { matchesDepartmentScope } from '../shared/portalStorage';

export const StudentHomePage: React.FC = () => {
  const { currentStudent, notices, events, jobs, alumniMentors } = useStudentStore();

  const relevantNotices = notices.filter(
    (n) =>
      n.isPinned ||
      matchesDepartmentScope(n, currentStudent?.departmentId || '')
  );
  const activeMentorsCount = alumniMentors.filter((m) => m.mentoringAvailable).length;

  return (
    <>
      <TopRibbon />

      <main>
        {/* Hero Section */}
        <PageHero
          id="home"
          eyebrow={`STUDENT GATEWAY · ${currentStudent?.departmentName || 'TEZPUR UNIVERSITY'}`}
          title="Tezpur University Alumni Network"
          subtitle="Mentorship, department events, and verified alumni job openings."
          features={[
            {
              title: `ALUMNI MENTORS (${activeMentorsCount})`,
              description: 'Book 1-on-1 mock interviews, resume reviews, and career guidance.',
              to: '/student/mentorship',
              icon: (
                <svg className="feature-icon" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                  <path
                    d="M6 29c2-7 7-11 14-11s12 4 14 11M20 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path d="M5 31h30M11 34h18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  <path d="m8 7 3-3m21 3-3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              ),
            },
            {
              title: `ALUMNI JOBS (${jobs.length})`,
              description: 'Explore opportunities and internal job referrals shared directly by alumni.',
              to: '/student/jobs',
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
              title: `DEPARTMENT EVENTS (${events.length})`,
              description: 'Attend webinars, mock interviews, and technical workshops.',
              to: '/student/events',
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
          ]}
        />

        {/* About / Heritage Section */}
        <section id="about" className="about-section">
          <div className="about-copy">
            <h2 className="serif">Tezpur University</h2>
            <p>
              Our time at Tezpur University gives us more than a degree. It gives us ideas
              to chase, mentors to learn from, and a supportive community to carry forward.
            </p>
            <p>
              The Student Gateway allows enrolled students like you ({currentStudent?.rollNumber}) to stay directly plugged into departmental updates, alumni job postings, and technical workshops.
            </p>
          </div>
          <img
            className="about-photo"
            src="/ALUMINI.jpg"
            alt="Graduates celebrating together"
            loading="lazy"
          />
        </section>

        {/* Stories / News & Engage Section with Student Exclusive Sidebar */}
        <section id="stories" className="news-section">
          <div className="news-wrap">
            <div className="news-heading">
              <h2>Network Highlights.</h2>
              <div className="sub">People, ideas and moments from our community</div>
              <p>
                Stories from the alumni who began their journeys here, and the connections that keep bringing us together.
              </p>
            </div>

            <div className="news-grid">
              <article className="story-card story-main">
                <img
                  src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1100&q=85"
                  alt="Professionals sharing ideas around a table"
                  loading="lazy"
                />
                <div className="story-content">
                  <div className="story-meta">COMMUNITY ALUMNI VOICES</div>
                  <h3>Every journey has a story. Let us bring them together.</h3>
                  <p>Read about career breakthroughs, startup launches, and graduate study journeys.</p>
                  <Link to="/student/stories" className="story-btn">
                    EXPLORE STORIES <span>›</span>
                  </Link>
                </div>
              </article>

              <article className="story-card story-tall">
                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=85"
                  alt="University students working together"
                  loading="lazy"
                />
                <div className="story-content">
                  <div className="story-meta">CAMPUS CONNECTIONS</div>
                  <h3>One community, across generations.</h3>
                  <p>Keep the conversation going between alumni, students and faculty.</p>
                  <Link className="story-btn" to="/student/about">
                    OUR COMMUNITY <span>›</span>
                  </Link>
                </div>
              </article>

              <article className="story-card story-campus">
                <img
                  src="https://www.tezu.ernet.in/horticulture/new/admin/uploads/1294P_20180130_104518_p.jpg"
                  alt="A landscaped walkway at Tezpur University"
                  loading="lazy"
                />
                <div className="story-content">
                  <div className="story-meta">THE PLACE WE SHARE</div>
                  <h3>Some places stay with you, wherever you go.</h3>
                  <p>Revisit the campus memories that connect every batch.</p>
                  <a
                    className="story-btn"
                    href="https://www.tezu.ernet.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    EXPLORE TEZPUR <span>›</span>
                  </a>
                </div>
              </article>

              <article className="story-card story-quote">
                <img
                  src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=85"
                  alt="A laptop and notes on a desk"
                  loading="lazy"
                />
                <div className="story-content">
                  <div className="story-meta">CAREER OPPORTUNITIES</div>
                  <h3>Alumni Job Postings & Mentorship</h3>
                  <p>Discover internships and full-time vacancies shared by TU graduates.</p>
                  <Link to="/student/jobs" className="story-btn">
                    VIEW JOBS <span>›</span>
                  </Link>
                </div>
              </article>

              {/* STUDENT EXCLUSIVE SIDEBAR */}
              <aside className="news-side" id="events">
                <div className="notice-card">
                  <div className="notice-icon" aria-hidden="true">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9 4v6l-2 4v2h10v-2l-2-4V4" />
                      <path d="M12 16v5" />
                      <path d="M8 4h8" />
                    </svg>
                  </div>
                  <div className="w-full">
                    <strong>Live Noticeboard · {currentStudent?.departmentName}</strong>
                    {relevantNotices.length === 0 ? (
                      <p>Exclusive announcements, mock interview schedules, and technical webinars.</p>
                    ) : (
                      <div className="mt-2 space-y-2">
                        {relevantNotices.slice(0, 2).map((notice) => (
                          <div key={notice.id} className="pt-2 border-t border-neutral-200/20">
                            <div className="text-[11px] font-bold text-blue-300">
                              {notice.title}
                            </div>
                            <div className="text-[11px] text-neutral-300 leading-snug mt-0.5">
                              {notice.content}
                            </div>
                            <div className="text-[10px] text-neutral-400 mt-0.5">
                              {notice.departmentName} · {notice.date}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Interactive Calendar Card (Connected to Live Events!) */}
                <CalendarCard events={events} />

                <div className="join-card">
                  <div>
                    <div className="mini">STUDENT EXCLUSIVE EVENTS</div>
                    <h3>Department Events</h3>
                    <p>
                      Check out upcoming webinars and workshops for {currentStudent?.departmentName}.
                    </p>
                  </div>
                  <Link
                    to="/student/events"
                    className="text-left font-semibold text-white no-underline block"
                  >
                    VIEW ALL EVENTS ↗
                  </Link>
                </div>

                <div className="join-card bg-[#0a1220] border border-blue-900/40">
                  <div>
                    <div className="mini text-blue-400">1-ON-1 GUIDANCE</div>
                    <h3>Alumni Mentors</h3>
                    <p>
                      {activeMentorsCount} verified alumni mentors available for mock interviews and resume reviews.
                    </p>
                  </div>
                  <Link
                    to="/student/mentorship"
                    className="text-left font-semibold text-blue-400 no-underline block"
                  >
                    BOOK MENTORSHIP ↗
                  </Link>
                </div>

                <div className="join-card bg-[#111827]">
                  <div>
                    <div className="mini">CAREERS AND REFERRALS</div>
                    <h3>Alumni Job Openings</h3>
                    <p>
                      Apply for verified roles and internships shared by alumni in leading organizations.
                    </p>
                  </div>
                  <Link
                    to="/student/jobs"
                    className="text-left font-semibold text-blue-400 no-underline block"
                  >
                    EXPLORE ALUMNI JOBS ↗
                  </Link>
                </div>

                <div className="social-mini" aria-label="Social links">
                  <a
                    href="https://www.linkedin.com/school/tezpur-university/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-neutral-400 hover:text-white no-underline"
                  >
                    in
                  </a>
                  <a
                    href="https://www.facebook.com/TezpurUniversity/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-neutral-400 hover:text-white no-underline"
                  >
                    f
                  </a>
                  <a
                    href="https://www.tezu.ernet.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-neutral-400 hover:text-white no-underline"
                  >
                    ↗
                  </a>
                </div>
                <div className="side-caption">
                  Tezpur University Alumni & Student Network<br />
                  Napaam, Assam
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};

export default StudentHomePage;

