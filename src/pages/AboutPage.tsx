import React from 'react';
import { Link } from 'react-router-dom';
import { TopRibbon } from '../components/Ribbons';
import PageHero from '../components/PageHero';
import { TEZPUR_UNIVERSITY_DEPARTMENTS, TEZPUR_UNIVERSITY_SCHOOLS } from '../admin/departmentsData';
import { PORTAL_STORAGE_KEYS, SEED_DEFAULTS, readCollection } from '../shared/portalStorage';

interface AboutPageProps {
  onOpenJoin: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onOpenJoin }) => {
  const alumniList = readCollection(PORTAL_STORAGE_KEYS.ALUMNI, SEED_DEFAULTS.alumni);
  const approvedAlumni = alumniList.filter((a) => a.status === 'APPROVED');

  return (
    <>
      <TopRibbon />

      <main>
        {/* Hero Section */}
        <PageHero
          eyebrow="TEZPUR UNIVERSITY · ALUMNI NETWORK"
          title="About the Community"
          subtitle="A lifelong network of graduates, researchers and students."
          features={[
            {
              title: 'FOUNDED 1994',
              description: 'Over 30 years of computing education, research and innovation in Assam.',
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
              title: '3,500+ ALUMNI',
              description: 'Graduates building technology, founding companies and leading teams globally.',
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
            {
              title: '4 PROGRAMMES',
              description: 'Comprehensive training across B.Tech, M.Tech, MCA and Ph.D. degrees.',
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

        {/* Heritage Section */}
        <section className="about-section">
          <div className="about-copy">
            <h2 className="serif">Rooted in Napaam, Growing Globally</h2>
            <p>
              Our time at Tezpur University gave us more than a degree. It gave us ideas
              to chase, people to learn from and a community to carry forward.
            </p>
            <p>
              Computing programs at Tezpur University began in 1994 with a clear
              purpose: to offer world-class education in the North East of India. Over three decades, our alumni
              have gone on to lead software engineering teams, build impactful technology companies, establish research
              labs, and teach at premier institutions globally.
            </p>
            <p>
              The Tezpur University Alumni Network brings graduates, students and faculty closer together. Whether you
              walked the Napaam corridors during the university founding years or celebrated your graduation last summer,
              you are an essential part of this lifelong family.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/stories"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider no-underline"
                style={{ borderRadius: 0 }}
              >
                Explore Alumni Stories &rarr;
              </Link>
              <Link
                to="/student/mentorship"
                className="px-4 py-2 bg-[#121824] hover:bg-[#1a2333] border border-neutral-700 text-white text-xs font-bold uppercase tracking-wider no-underline"
                style={{ borderRadius: 0 }}
              >
                Student Mentorship Hub &rarr;
              </Link>
              <Link
                to="/alumni"
                className="px-4 py-2 bg-[#121824] hover:bg-[#1a2333] border border-neutral-700 text-neutral-300 hover:text-white text-xs font-bold uppercase tracking-wider no-underline"
                style={{ borderRadius: 0 }}
              >
                Alumni Portal &rarr;
              </Link>
            </div>
          </div>
          <img
            className="about-photo"
            src="/ALUMINI.jpg"
            alt="Tezpur University CSE graduates celebrating together"
            loading="lazy"
          />
        </section>

        {/* University Schools & Departments Live Directory */}
        <section className="dark-section border-t border-neutral-900">
          <div className="container-inner">
            <h2 className="serif section-title">4 Schools · {TEZPUR_UNIVERSITY_DEPARTMENTS.length} Departments Connected.</h2>
            <div className="grid-4">
              {TEZPUR_UNIVERSITY_SCHOOLS.map((school) => {
                const depts = TEZPUR_UNIVERSITY_DEPARTMENTS.filter((d) => d.schoolId === school.id);
                const schoolAlumniCount = approvedAlumni.filter((a) =>
                  depts.some((d) => d.id === a.departmentId)
                ).length;

                return (
                  <div key={school.id} className="info-card">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-blue-400 mb-2">
                      {school.code} · {depts.length} Departments
                    </div>
                    <h3>{school.name}</h3>
                    <p className="mb-3">
                      {depts.slice(0, 3).map((d) => d.name).join(', ')}
                      {depts.length > 3 ? `, +${depts.length - 3} more` : ''}.
                    </p>
                    <div className="text-[11px] text-emerald-400 font-semibold">
                      {schoolAlumniCount} Verified Alumni Active
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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
                <p>Helping old classmates rediscover each other and keeping every graduating year connected across cities and countries.</p>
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
                <h4>M.Tech in CSE & IT</h4>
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
                <h3>Be Part of the Network</h3>
                <p>Whether you graduated decades ago or completed your final semester this summer, your story matters. Register your alumni profile and help guide the next generation.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/student"
                  className="callout-btn no-underline bg-[#121824] border border-neutral-700 text-neutral-200 hover:text-white"
                  style={{ borderRadius: 0 }}
                >
                  STUDENT GATEWAY &rarr;
                </Link>
                <button
                  type="button"
                  onClick={onOpenJoin}
                  className="callout-btn cursor-pointer border-0"
                >
                  JOIN THE COMMUNITY ↗
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};

export default AboutPage;

