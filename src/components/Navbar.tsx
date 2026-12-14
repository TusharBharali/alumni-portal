import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

interface NavbarProps {
  onOpenJoin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenJoin }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'About Us', path: '/about' },
    { label: 'Alumni Stories', path: '/stories' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="site-header">
      <div className="header-inner h-full flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center no-underline text-white"
          aria-label="Tezpur University Alumni Network home"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="brand-seal" aria-hidden="true">
            <img src="/tulogo.png" alt="Tezpur University Logo" className="w-full h-full object-contain" />
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          id="mainNav"
          className="desktop-nav hidden md:flex items-center gap-9 text-[14px] text-neutral-200"
          aria-label="Main navigation"
        >
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`transition-colors font-medium ${
                isActive(link.path)
                  ? 'text-tuBlue font-semibold'
                  : 'text-neutral-200 hover:text-tuBlue'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={onOpenJoin}
            className="nav-cta-btn ml-1"
          >
            Join Network
          </button>
        </nav>

        {/* Mobile Menu Toggle Button */}
        <button
          className="menu-toggle md:hidden"
          id="menuToggle"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobileNav"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          {mobileMenuOpen ? 'CLOSE [X]' : 'MENU'}
        </button>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div
          id="mobileNav"
          className="md:hidden bg-[#0c0c0c] border-b border-neutral-800 px-6 py-4 flex flex-col gap-4 text-[15px] relative z-40"
        >
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`py-1 ${
                isActive(link.path)
                  ? 'text-tuBlue font-semibold'
                  : 'text-neutral-200 hover:text-white'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenJoin();
            }}
            className="nav-cta-btn w-full mt-2"
          >
            Join Network
          </button>
        </div>
      )}
    </header>
  );
};

export default Navbar;

