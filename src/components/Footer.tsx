import React from 'react';
import { Link } from 'react-router-dom';

interface FooterProps {
  onOpenJoin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenJoin }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer" id="join">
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
              <div className="text-[10px] text-neutral-300 tracking-[.14em]">ALUMNI NETWORK</div>
            </div>
          </div>
          <p>
            Tezpur University.<br />
            Many journeys. One community.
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
          <h4>Explore</h4>
          <Link to="/">Home</Link>
          <Link to="/about">About the Network</Link>
          <Link to="/stories">Alumni Stories</Link>
          <Link to="/student">Student Access</Link>
          <Link to="/alumni">Alumni Dashboard</Link>
        </div>

        {/* Get Involved Links */}
        <div className="footer-col">
          <h4>Get Involved</h4>
          <button
            type="button"
            onClick={onOpenJoin}
            className="text-left bg-transparent border-0 p-0 text-inherit cursor-pointer block hover:text-white transition-colors"
          >
            Join the Network
          </button>
          <Link to="/alumni/mentorship">Become a Mentor</Link>
          <Link to="/alumni/jobs">Share an Opportunity</Link>
          <Link to="/alumni/stories">Share Your Story</Link>
        </div>

        {/* For Students Links */}
        <div className="footer-col">
          <h4>For Students</h4>
          <Link to="/student/mentorship">Find a Mentor</Link>
          <Link to="/student/events">Department Events</Link>
          <Link to="/student/jobs">Alumni Job Board</Link>
          <Link to="/student">Student Gateway</Link>
        </div>

        {/* Contact Info */}
        <div className="footer-col footer-contact">
          <h4>Contact</h4>
          <p>
            Tezpur University<br />
            Napaam, Sonitpur, Assam 784028<br /><br />
            Reconnect with the alumni community and help keep the network active.
          </p>
        </div>
      </div>

      <div className="copyright">
        A shared space for the Tezpur University community · <span id="yearText">{currentYear}</span>
      </div>
    </footer>
  );
};

export default Footer;

