import React from 'react';
import { Link } from 'react-router-dom';

export const StudentFooter: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-ribbon" aria-hidden="true"></div>
      <div className="footer-inner">
        {/* Brand Column */}
        <div className="footer-brand">
          <div className="brand-lockup">
            <div className="brand-seal" aria-hidden="true">
              <img src="/tulogo.png" alt="Tezpur University Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="text-[14px] tracking-[.18em] font-bold text-white">TEZPUR UNIVERSITY</div>
              <div className="text-[10px] text-blue-400 tracking-[.14em] font-semibold">STUDENT PORTAL</div>
            </div>
          </div>
          <p>
            Tezpur University.<br />
            Exclusive student portal for events, mentorship and alumni jobs.
          </p>
          <div className="footer-social">
            <a
              href="https://www.linkedin.com/school/tezpur-university/"
              aria-label="Tezpur University on LinkedIn"
              target="_blank"
              rel="noopener noreferrer"
            >
              in
            </a>
            <a
              href="https://www.facebook.com/TezpurUniversity/"
              aria-label="Tezpur University on Facebook"
              target="_blank"
              rel="noopener noreferrer"
            >
              f
            </a>
            <a
              href="https://www.tezu.ernet.in/"
              aria-label="Tezpur University website"
              target="_blank"
              rel="noopener noreferrer"
            >
              ↗
            </a>
          </div>
        </div>

        {/* Explore Links */}
        <div className="footer-col">
          <h4>Portal Navigation</h4>
          <Link to="/student">Home</Link>
          <Link to="/student/about">About Network</Link>
          <Link to="/student/stories">Alumni Stories</Link>
          <Link to="/student/events">Department Events</Link>
          <Link to="/student/jobs">Alumni Jobs &amp; Internships</Link>
          <Link to="/student/mentorship">Alumni Mentors</Link>
        </div>

        {/* Student Resources */}
        <div className="footer-col">
          <h4>Student Resources</h4>
          <Link to="/student/events">Upcoming Workshops</Link>
          <Link to="/student/jobs">Active Job Openings</Link>
          <Link to="/student/mentorship">Book a Mentorship Session</Link>
          <Link to="/student/stories">Alumni Career Guidance</Link>
          <Link to="/">Public Network Site</Link>
        </div>

        {/* Student Support */}
        <div className="footer-col">
          <h4>Community &amp; Support</h4>
          <Link to="/student/about">About the Network</Link>
          <Link to="/student/mentorship">Mentorship Directory</Link>
          <Link to="/">Public Website</Link>
        </div>

        {/* Contact Info */}
        <div className="footer-col footer-contact">
          <h4>Contact</h4>
          <p>
            Tezpur University<br />
            Napaam, Sonitpur, Assam 784028<br /><br />
            Connect with your department sub-admin for enrollment verification and event coordination.
          </p>
        </div>
      </div>

      <div className="copyright">
        A shared space for the Tezpur University community · <span id="yearText">{currentYear}</span>
      </div>
    </footer>
  );
};

export default StudentFooter;

