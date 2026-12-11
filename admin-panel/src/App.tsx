import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminArticles from './pages/AdminArticles';   // ✅ NEW
import AdminBlogs from './pages/AdminBlogs';         // ✅ NEW
import AdminKnowledge from './pages/AdminKnowledge'; // ✅ NEW
import AdminWhitePapers from './pages/AdminWhitePapers'; // ✅ NEW
import AdminRegulatory from './pages/AdminRegulatory'; // ✅ NEW
import AdminRegWatch from './pages/AdminRegWatch';
import AdminPodcasts from './pages/AdminPodcasts';
import AdminNotifications from './pages/AdminNotifications';
import AdminExcellencia from './pages/AdminExcellencia'; // ✅ NEW
import AdminNewsletters from './pages/AdminNewsletters'; // ✅ NEW
import AdminContacts from './pages/AdminContacts';   // ✅ NEW
import AdminAlumni from './pages/AdminAlumni';       // ✅ NEW
import AdminFeedback from './pages/AdminFeedback';   // ✅ FEEDBACK
import AdminCareers from './pages/AdminCareers';
import AdminProposals from './pages/AdminProposals';
import AdminEmailCheck from './pages/AdminEmailCheck';
import AdminAppointments from './pages/AdminAppointments';
import AdminUsers from './pages/AdminUsers';         // ✅ SITE ACCOUNT
import AdminLeadership from './pages/AdminLeadership'; // ✅ LEADERSHIP
import AdminCatalog from './pages/AdminCatalog';       // ✅ SERVICES & SECTORS
import AdminCookies from './pages/AdminCookies';       // ✅ COOKIE CONSENT
import AdminConsentRecords from './pages/AdminConsentRecords';
import AdminRightsRequests from './pages/AdminRightsRequests';
import AdminRetention from './pages/AdminRetention';
import AdminEvents from './pages/AdminEvents';         // ✅ EVENTS

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    background: {
      default: '#f5f5f5',
    },
  },
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/articles" element={<AdminArticles />} />  {/* ✅ NEW */}
              <Route path="/blogs" element={<AdminBlogs />} />        {/* ✅ NEW */}
              <Route path="/knowledge" element={<AdminKnowledge />} /> {/* ✅ NEW */}
              <Route path="/white-papers" element={<AdminWhitePapers />} /> {/* ✅ NEW */}
              <Route path="/regulatory" element={<AdminRegulatory />} /> {/* ✅ NEW */}
              <Route path="/reg-watch" element={<AdminRegWatch />} />
              <Route path="/podcasts" element={<AdminPodcasts />} />
              <Route path="/notifications" element={<AdminNotifications />} />
              <Route path="/excellencia" element={<AdminExcellencia />} /> {/* ✅ NEW */}
              <Route path="/newsletters" element={<AdminNewsletters />} /> {/* ✅ NEW */}
              <Route path="/leadership" element={<AdminLeadership />} /> {/* ✅ LEADERSHIP */}
              <Route path="/services-sectors" element={<AdminCatalog />} /> {/* ✅ SERVICES & SECTORS */}
              <Route path="/cookie-consent" element={<AdminCookies />} /> {/* ✅ COOKIE CONSENT */}
              <Route path="/consent-records" element={<AdminConsentRecords />} />
              <Route path="/rights-requests" element={<AdminRightsRequests />} />
              <Route path="/data-retention" element={<AdminRetention />} />
              <Route path="/events" element={<AdminEvents />} /> {/* ✅ EVENTS */}
              <Route path="/contacts" element={<AdminContacts />} />   {/* ✅ NEW */}
              <Route path="/alumni" element={<AdminAlumni />} />       {/* ✅ NEW */}
              <Route path="/feedback" element={<AdminFeedback />} />   {/* ✅ FEEDBACK */}
              <Route path="/careers" element={<AdminCareers />} />
              <Route path="/appointments" element={<AdminAppointments />} />
              <Route path="/proposals" element={<AdminProposals />} />
              <Route path="/email-check" element={<AdminEmailCheck />} />
              <Route path="/users" element={<AdminUsers />} /> {/* ✅ SITE ACCOUNT */}
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}
