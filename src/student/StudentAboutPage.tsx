import React from 'react';
import { Link } from 'react-router-dom';
import { TopRibbon } from '../components/Ribbons';
import PageHero from '../components/PageHero';

export const StudentAboutPage: React.FC = () => {
  return (
    <>
      <TopRibbon />

      <main className="min-h-screen bg-[#050505] text-white">
        {/* Hero Section */}
        <PageHero
          eyebrow="TEZPUR UNIVERSITY · ALUMNI & STUDENT NETWORK"
          title="About the Community"
          subtitle="A lifelong network of graduates, researchers and students."
          features={[
            {
              title: 'FOUNDED 1994',
              description: 'Over 30 years of higher education, research and innovation in Assam.',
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
              title: 'GLOBAL ALUMNI',
              description: 'Thousands of graduates working across industry, research and academia worldwide.',
              icon: (
                <svg className="feature-icon" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                  <path
                    d="M14 16a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM4 34v-3a7 7 0 0 1 14 0v3"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M26 14a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 34v-2a5 5 0 0 1 8 0v2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
              ),
            },
            {
              title: 'STUDENT SUPPORT',
              description: 'Mock interviews, tech webinars, and direct alumni job referrals.',
              to: '/student/mentorship',
              icon: (
                <svg className="feature-icon" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                  <circle cx="20" cy="20" r="14" stroke="currentColor" strokeWidth="1.7" />
                  <path
                    d="M20 10v10l6 4"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
              ),
            },
          ]}
        />

        {/* Story Section */}
        <section className="about-section">
          <div className="about-copy">
            <h2 className="serif">Tezpur University Alumni Community</h2>
            <p>
              Since its founding in 1994, Tezpur University has produced thousands of engineers, scientists, researchers, managers, and educators who lead organizations around the globe.
            </p>
            <p>
              Through this portal, current students can bridge the gap to past graduates: gaining career insights, receiving resume feedback, and accessing exclusive job openings.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/student/mentorship"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider no-underline"
                style={{ borderRadius: 0 }}
              >
                Find an Alumni Mentor &rarr;
              </Link>
              <Link
                to="/student/events"
                className="px-5 py-2.5 bg-[#121824] hover:bg-[#1a2333] border border-neutral-700 text-white text-xs font-bold uppercase tracking-wider no-underline"
                style={{ borderRadius: 0 }}
              >
                Browse Student Events &rarr;
              </Link>
              <Link
                to="/student/jobs"
                className="px-5 py-2.5 bg-[#121824] hover:bg-[#1a2333] border border-neutral-700 text-white text-xs font-bold uppercase tracking-wider no-underline"
                style={{ borderRadius: 0 }}
              >
                View Alumni Job Referrals &rarr;
              </Link>
            </div>
          </div>
          <img
            className="about-photo"
            src="/ALUMINI.jpg"
            alt="Tezpur University campus graduates"
            loading="lazy"
          />
        </section>

        {/* Pillars Section */}
        <section className="dark-section">
          <div className="container-inner">
            <h2 className="serif section-title">Four Pillars of the Network.</h2>
            <div className="grid-4">
              <div className="info-card">
                <div className="card-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <h3>Reconnect Batches</h3>
                <p>Helping graduates rediscover classmates and keeping every graduating year connected across cities and countries.</p>
              </div>

              <div className="info-card">
                <div className="card-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                  </svg>
                </div>
                <h3>Student Mentorship</h3>
                <p>Guiding current students through career choices, internship applications, and one-on-one practice interview preparation.</p>
              </div>

              <div className="info-card">
                <div className="card-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="2" y1="12" x2="22" y2="12" />
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </svg>
                </div>
                <h3>Knowledge Exchange</h3>
                <p>Hosting technical webinars, research seminars, and industry insights led by experienced alumni working in software and research.</p>
              </div>

              <div className="info-card">
                <div className="card-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </div>
                <h3>Campus Initiatives</h3>
                <p>Supporting student innovation, sponsoring hackathons and academic workshops, and strengthening ties with university faculty.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Degree Programmes */}
        <section className="programs-section">
          <div className="container-inner">
            <h2 className="serif section-title">Academic Degree Programmes.</h2>
            <div className="grid-4">
              <div className="program-card">
                <span className="badge">Undergraduate</span>
                <h4>B.Tech in CSE</h4>
                <p>Rigorous four-year engineering foundation in algorithms, systems, software engineering, databases and machine intelligence.</p>
              </div>

              <div className="program-card">
                <span className="badge">Postgraduate</span>
                <h4>M.Tech in CSE &amp; IT</h4>
                <p>Advanced study focusing on distributed systems, information security, networks and modern computational models.</p>
              </div>

              <div className="program-card">
                <span className="badge">Postgraduate</span>
                <h4>Master of Computer Applications</h4>
                <p>Applied software architecture, enterprise systems, modern database engineering, web technologies and industry practice.</p>
              </div>

              <div className="program-card">
                <span className="badge">Doctoral</span>
                <h4>Ph.D. Programs</h4>
                <p>Original scientific research published in international journals, advancing frontiers in artificial intelligence and computing.</p>
              </div>
            </div>

            <div className="callout-box">
              <div>
                <h3>Student Career Hub</h3>
                <p>Explore department-exclusive events, 1-on-1 alumni mentorship, webinars, and direct job opportunities posted by alumni.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/student/mentorship"
                  className="callout-btn cursor-pointer border-0 no-underline"
                >
                  BOOK MENTORSHIP &rarr;
                </Link>
                <Link
                  to="/student/jobs"
                  className="callout-btn cursor-pointer border border-neutral-700 bg-[#121824] no-underline"
                >
                  EXPLORE JOBS &rarr;
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};

export default StudentAboutPage;

