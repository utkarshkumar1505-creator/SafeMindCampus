import React from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { UrgentHelpModal } from './components/UrgentHelpModal';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { JournalPage } from './pages/JournalPage';
import { MoodPage } from './pages/MoodPage';
import { ExercisesPage } from './pages/ExercisesPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { ChatHistoryPage } from './pages/ChatHistoryPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { AdminPage } from './pages/AdminPage';
import { FeedbackPage } from './pages/FeedbackPage';
import { GuidePage } from './pages/GuidePage';
import { NotFoundPage } from './pages/NotFoundPage';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <div key={location.pathname} className="page-transition" style={{ flex: 1 }}>
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/mood" element={<MoodPage />} />
        <Route path="/exercises" element={<ExercisesPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/chats" element={<ChatHistoryPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/feedback" element={<FeedbackPage />} />
        <Route path="/guides/:id" element={<GuidePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <div className="aurora-ambient" aria-hidden="true" />
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
          <Navbar />
          <AnimatedRoutes />
          <Footer />
          <AuthModal />
          <UrgentHelpModal />
        </div>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
