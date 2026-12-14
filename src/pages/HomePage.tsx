import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TopRibbon } from '../components/Ribbons';
import PageHero from '../components/PageHero';
import { TEZPUR_UNIVERSITY_DEPARTMENTS } from '../admin/departmentsData';
import {
  PORTAL_STORAGE_KEYS,
  SEED_DEFAULTS,
  readCollection,
  subscribePortalStorage,
} from '../shared/portalStorage';

interface HomePageProps {
  onOpenJoin: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onOpenJoin }) => {
  const [stats, setStats] = useState(() => {
    const alumni = readCollection(PORTAL_STORAGE_KEYS.ALUMNI, SEED_DEFAULTS.alumni);
    const stories = readCollection(PORTAL_STORAGE_KEYS.STORIES, SEED_DEFAULTS.stories);
    const jobs = readCollection(PORTAL_STORAGE_KEYS.JOBS, SEED_DEFAULTS.jobs);
    const events = readCollection(PORTAL_STORAGE_KEYS.EVENTS, SEED_DEFAULTS.events);
    const approved = alumni.filter((a) => a.status === 'APPROVED');
    return {
      verifiedAlumni: approved.length,
      activeMentors: approved.filter((a) => a.mentoringAvailable).length,
      storiesCount: stories.length,
      jobsCount: jobs.length,
      eventsCount: events.length,
    };
  });

  useEffect(() => {
    const refresh = () => {
      const alumni = readCollection(PORTAL_STORAGE_KEYS.ALUMNI, SEED_DEFAULTS.alumni);
      const stories = readCollection(PORTAL_STORAGE_KEYS.STORIES, SEED_DEFAULTS.stories);
      const jobs = readCollection(PORTAL_STORAGE_KEYS.JOBS, SEED_DEFAULTS.jobs);
      const events = readCollection(PORTAL_STORAGE_KEYS.EVENTS, SEED_DEFAULTS.events);
      const approved = alumni.filter((a) => a.status === 'APPROVED');
      setStats({
        verifiedAlumni: approved.length,
        activeMentors: approved.filter((a) => a.mentoringAvailable).length,
        storiesCount: stories.length,
        jobsCount: jobs.length,
        eventsCount: events.length,
      });
    };

    return subscribePortalStorage(
      [
        PORTAL_STORAGE_KEYS.ALUMNI,
        PORTAL_STORAGE_KEYS.STORIES,
        PORTAL_STORAGE_KEYS.JOBS,
        PORTAL_STORAGE_KEYS.EVENTS,
      ],
      refresh
    );
  }, []);

  return (
    <>
      <TopRibbon />

      <main>
        {/* Hero Section */}
        <PageHero
          id="home"
          eyebrow="TEZPUR UNIVERSITY · ALUMNI NETWORK"
          title="Tezpur University Alumni Network"
          subtitle="One department. Many journeys. One community."
          features={[
            {
              title: 'RECONNECT',
              description: 'Find old classmates, meet new peers and keep every batch connected.',
              to: '/stories',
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
              title: 'MENTOR & SHARE',
              description: 'Pass on experience, open doors and support the next generation.',
              onClick: onOpenJoin,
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
              title: 'STUDENT GATEWAY',
              description: 'Access exclusive department events, workshops, and alumni job openings.',
              to: '/student',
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
              Our time at Tezpur University gave us more than a degree. It gave us ideas
              to chase, people to learn from and a community to carry forward.
            </p>
            <p>
              The Tezpur University Alumni Network brings graduates, students and faculty closer creating space to
              reconnect, exchange knowledge, celebrate milestones and help one another move ahead.
            </p>
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-neutral-800">
              <div>
                <div className="text-xl font-bold text-white">{TEZPUR_UNIVERSITY_DEPARTMENTS.length}</div>
                <div className="text-[11px] uppercase tracking-wider text-neutral-400">Departments</div>
              </div>
              <div>
                <div className="text-xl font-bold text-blue-400">{stats.verifiedAlumni}+</div>
                <div className="text-[11px] uppercase tracking-wider text-neutral-400">Verified Alumni</div>
              </div>
              <div>
                <div className="text-xl font-bold text-emerald-400">{stats.activeMentors}</div>
                <div className="text-[11px] uppercase tracking-wider text-neutral-400">Active Mentors</div>
              </div>
              <div>
                <div className="text-xl font-bold text-amber-400">{stats.jobsCount + stats.eventsCount}</div>
                <div className="text-[11px] uppercase tracking-wider text-neutral-400">Live Jobs &amp; Events</div>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/about"
                className="px-4 py-2 bg-[#121824] hover:bg-[#1a2333] border border-neutral-700 text-xs font-semibold uppercase tracking-wider text-white no-underline"
                style={{ borderRadius: 0 }}
              >
                Explore Schools &amp; Network &rarr;
              </Link>
              <Link
                to="/stories"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-xs font-semibold uppercase tracking-wider text-white no-underline"
                style={{ borderRadius: 0 }}
              >
                Read {stats.storiesCount} Alumni Stories &rarr;
              </Link>
            </div>
          </div>
          <img
            className="about-photo"
            src="/ALUMINI.jpg"
            alt="Graduates celebrating together"
            loading="lazy"
          />
        </section>

        {/* Stories / News & Engage Section */}
        <section id="stories" className="news-section">
          <div className="news-wrap">
            <div className="news-heading">
              <h2>Network News.</h2>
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
                  <p>Read reflections from graduates or publish your own journey via the Alumni Portal.</p>
                  <div className="flex flex-wrap items-center gap-4">
                    <Link className="story-btn" to="/stories">
                      READ STORIES <span>›</span>
                    </Link>
                    <Link className="story-btn" to="/alumni/stories">
                      SHARE YOUR STORY <span>›</span>
                    </Link>
                  </div>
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
                  <Link className="story-btn" to="/about">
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
                  <h3>Your next connection could change everything.</h3>
                  <div className="flex flex-wrap items-center gap-4">
                    <Link className="story-btn" to="/student/mentorship">
                      FIND A MENTOR <span>›</span>
                    </Link>
                    <Link className="story-btn" to="/student/jobs">
                      ALUMNI JOBS <span>›</span>
                    </Link>
                  </div>
                </div>
              </article>

              <aside className="news-side">
                <div className="join-card bg-[#0a1220] border border-blue-900/40">
                  <div>
                    <div className="mini text-blue-400">STUDENT NETWORK GATEWAY</div>
                    <h3>Student Portal Access</h3>
                    <p>
                      Exclusive department events, workshops, and alumni job postings are accessible to enrolled Tezpur University students after department verification.
                    </p>
                  </div>
                  <Link
                    to="/student"
                    className="text-left font-bold text-blue-400 hover:text-blue-300 no-underline block mt-3"
                  >
                    ACCESS STUDENT GATEWAY ↗
                  </Link>
                </div>

                <div className="join-card">
                  <div>
                    <div className="mini">TEZPUR UNIVERSITY ALUMNI NETWORK</div>
                    <h3>Still part of the story.</h3>
                    <p>Reconnect with your department and help the next generation find its way.</p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenJoin}
                    className="text-left font-semibold text-white bg-transparent border-0 cursor-pointer block p-0"
                  >
                    JOIN THE NETWORK&nbsp; ↗
                  </button>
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
                  Tezpur University Alumni Network<br />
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

export default HomePage;
