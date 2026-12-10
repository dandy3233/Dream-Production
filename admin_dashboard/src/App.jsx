import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminLayout from './components/layout/AdminLayout';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Registrations from './pages/Registrations';
import RegistrationDetail from './pages/RegistrationDetail';
import Payments from './pages/Payments';
import Certificates from './pages/Certificates';
import Messages from './pages/Messages';
import PortfolioManager from './pages/PortfolioManager';
import NewsManager from './pages/NewsManager';
import AnnouncementsManager from './pages/AnnouncementsManager';
import StaffUsers from './pages/StaffUsers';
import ActivityLogs from './pages/ActivityLogs';
import { Students, Courses, TeamManager, StatsManager, Testimonials, Settings, NotFound } from './pages/misc';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="registrations" element={<Registrations />} />
            <Route path="registrations/:id" element={<RegistrationDetail />} />
            <Route path="students" element={<Students />} />
            <Route path="payments" element={<Payments />} />
            <Route path="courses" element={<Courses />} />
            <Route path="portfolio" element={<PortfolioManager />} />
            <Route path="news" element={<NewsManager />} />
            <Route path="announcements" element={<AnnouncementsManager />} />
            <Route path="certificates" element={<Certificates />} />
            <Route path="messages" element={<Messages />} />
            <Route path="team" element={<TeamManager />} />
            <Route path="stats" element={<StatsManager />} />
            <Route path="testimonials" element={<Testimonials />} />
            <Route path="staff" element={<StaffUsers />} />
            <Route path="activity-logs" element={<ActivityLogs />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
