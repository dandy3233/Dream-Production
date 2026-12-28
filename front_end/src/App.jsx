import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ScrollToTop from './components/layout/ScrollToTop';
import MainLayout from './components/layout/MainLayout';
import PortalLayout from './components/layout/PortalLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Portfolio from './pages/Portfolio';
import PortfolioDetail from './pages/PortfolioDetail';
import News from './pages/News';
import NewsDetail from './pages/NewsDetail';
import Announcements from './pages/Announcements';
import Certificate from './pages/Certificate';
import About from './pages/About';
import Team from './pages/Team';
import Contact from './pages/Contact';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Terms from './pages/Terms';
import Register from './pages/Register';
import RegisterForm from './pages/RegisterForm';
import RegisterSuccess from './pages/RegisterSuccess';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import NotFound from './pages/NotFound';

// Portal
import PortalDashboard from './pages/portal/PortalDashboard';
import MyRegistration from './pages/portal/MyRegistration';
import PaymentStatus from './pages/portal/PaymentStatus';
import MyCertificate from './pages/portal/MyCertificate';
import Profile from './pages/portal/Profile';

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <ScrollToTop />
          <Routes>
            {/* Public routes */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/portfolio/:slug" element={<PortfolioDetail />} />
              <Route path="/news" element={<News />} />
              <Route path="/news/:slug" element={<NewsDetail />} />
              <Route path="/announcements" element={<Announcements />} />
              <Route path="/certificate" element={<Certificate />} />
              <Route path="/about" element={<About />} />
              <Route path="/team" element={<Team />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/register" element={<Register />} />
              <Route path="/register/form" element={<RegisterForm />} />
              <Route path="/register/success" element={<RegisterSuccess />} />
            </Route>

            {/* Auth */}
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Student Portal */}
            <Route
              path="/portal"
              element={
                <ProtectedRoute>
                  <PortalLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<PortalDashboard />} />
              <Route path="registration" element={<MyRegistration />} />
              <Route path="payments" element={<PaymentStatus />} />
              <Route path="certificate" element={<MyCertificate />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </LanguageProvider>
    </AuthProvider>
  );
}
