import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { StudentStoreProvider, useStudentStore } from './studentStore';
import StudentNavbar from './StudentNavbar';
import StudentFooter from './StudentFooter';
import StudentHomePage from './StudentHomePage';
import StudentEventsPage from './StudentEventsPage';
import StudentJobsPage from './StudentJobsPage';
import StudentAboutPage from './StudentAboutPage';
import StudentStoriesPage from './StudentStoriesPage';
import StudentMentorshipPage from './StudentMentorshipPage';
import StudentLogin from './StudentLogin';

const StudentRouterContent: React.FC = () => {
  const { currentStudent } = useStudentStore();

  if (!currentStudent) {
    return <StudentLogin />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] text-white">
      {/* Student Site Header Navigation */}
      <StudentNavbar />

      {/* Main Student Site Routes */}
      <div className="flex-1">
        <Routes>
          {/* Full paths matching /student/... */}
          <Route path="/student" element={<StudentHomePage />} />
          <Route path="/student/events" element={<StudentEventsPage />} />
          <Route path="/student/jobs" element={<StudentJobsPage />} />
          <Route path="/student/mentorship" element={<StudentMentorshipPage />} />
          <Route path="/student/about" element={<StudentAboutPage />} />
          <Route path="/student/stories" element={<StudentStoriesPage />} />

          {/* Root-relative aliases */}
          <Route path="/events" element={<StudentEventsPage />} />
          <Route path="/jobs" element={<StudentJobsPage />} />
          <Route path="/mentorship" element={<StudentMentorshipPage />} />
          <Route path="/about" element={<StudentAboutPage />} />
          <Route path="/stories" element={<StudentStoriesPage />} />
          <Route path="/" element={<StudentHomePage />} />

          {/* Fallback to student home */}
          <Route path="*" element={<StudentHomePage />} />
        </Routes>
      </div>

      {/* Student Site Footer */}
      <StudentFooter />
    </div>
  );
};

export const StudentApp: React.FC = () => {
  return (
    <StudentStoreProvider>
      <StudentRouterContent />
    </StudentStoreProvider>
  );
};

export default StudentApp;
