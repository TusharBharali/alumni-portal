import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import JoinModal from './components/JoinModal';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import StoriesPage from './pages/StoriesPage';
import AdminApp from './admin/AdminApp';
import AlumniApp from './alumni/AlumniApp';
import StudentApp from './student/StudentApp';
import { hydratePublicPortalFromSupabase } from './shared/supabasePortal';

// Automatically scrolls to top on route change
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

const AppContent: React.FC = () => {
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('join') === '1') {
      setIsJoinModalOpen(true);
    }
  }, [location.search]);

  const handleOpenJoin = () => setIsJoinModalOpen(true);
  const handleCloseJoin = () => setIsJoinModalOpen(false);

  // Dedicated Admin Portal (isolated under /admin)
  if (location.pathname.startsWith('/admin')) {
    return (
      <>
        <ScrollToTop />
        <AdminApp />
      </>
    );
  }

  // Dedicated Alumni Dashboard Portal (isolated under /alumni)
  if (location.pathname.startsWith('/alumni')) {
    return (
      <>
        <ScrollToTop />
        <AlumniApp />
      </>
    );
  }

  // Dedicated Student Portal (isolated under /student)
  if (location.pathname.startsWith('/student')) {
    return (
      <>
        <ScrollToTop />
        <StudentApp />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] text-white">
      <ScrollToTop />

      {/* Single Navbar Component across all pages */}
      <Navbar onOpenJoin={handleOpenJoin} />

      {/* Page Routing */}
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage onOpenJoin={handleOpenJoin} />} />
          <Route path="/about" element={<AboutPage onOpenJoin={handleOpenJoin} />} />
          <Route path="/stories" element={<StoriesPage onOpenJoin={handleOpenJoin} />} />
          {/* Events, Jobs & Mentorship are exclusive to verified students */}
          <Route path="/events" element={<Navigate to="/student/events" replace />} />
          <Route path="/jobs" element={<Navigate to="/student/jobs" replace />} />
          <Route path="/mentors" element={<Navigate to="/student/mentorship" replace />} />
          <Route path="/mentorship" element={<Navigate to="/student/mentorship" replace />} />
          {/* Fallback to Home */}
          <Route path="*" element={<HomePage onOpenJoin={handleOpenJoin} />} />
        </Routes>
      </div>

      {/* Single Footer Component across all pages */}
      <Footer onOpenJoin={handleOpenJoin} />

      {/* Global Interactive Join Modal */}
      <JoinModal isOpen={isJoinModalOpen} onClose={handleCloseJoin} />
    </div>
  );
};

export const App: React.FC = () => {
  useEffect(() => {
    void hydratePublicPortalFromSupabase();
  }, []);

  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
};

export default App;

