import React from 'react';
import { HashRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Dialog, ToastContainer } from './components/Feedback';
import { DemoPanel } from './components/DemoPanel';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { HomeScreen } from './screens/HomeScreen';
import { SignUpScreen } from './screens/SignUpScreen';
import { CommunitiesScreen } from './screens/CommunitiesScreen';
import { CommunityProfileScreen } from './screens/CommunityProfileScreen';
import { SearchScreen } from './screens/SearchScreen';
import { EventsScreen } from './screens/EventsScreen';
import { EventDetailsScreen } from './screens/EventDetailsScreen';
import { RegisterDetailsScreen } from './screens/RegisterDetailsScreen';
import { RegisterReviewScreen } from './screens/RegisterReviewScreen';
import { TicketScreen } from './screens/TicketScreen';
import { MyActivityScreen } from './screens/MyActivityScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { OrganizerToolsScreen } from './screens/OrganizerToolsScreen';
import { CreateEventScreen } from './screens/CreateEventScreen';
import { EventPublishedScreen } from './screens/EventPublishedScreen';
import { HelpScreen } from './screens/HelpScreen';

const GlobalOverlays: React.FC = () => {
  const navigate = useNavigate();
  const {
    demoSettings,
    updateDemoSettings,
    notificationsDeniedOpen,
    setNotificationsDeniedOpen,
    currentUser,
    updateProfile,
    showToast,
  } = useApp();

  return (
    <>
      <ToastContainer />
      <DemoPanel />

      <Dialog
        open={demoSettings.sessionExpired}
        title="Your session expired"
        body="For your safety, please log in again. Your typed details are kept."
        primaryLabel="Log in"
        secondaryLabel="Not now"
        onPrimary={() => {
          updateDemoSettings({ sessionExpired: false });
          navigate('/signup?mode=login');
        }}
        onSecondary={() => updateDemoSettings({ sessionExpired: false })}
        onClose={() => updateDemoSettings({ sessionExpired: false })}
      />

      <Dialog
        open={notificationsDeniedOpen}
        title="Notifications are off"
        body="Turn them on in Settings to get event reminders and ticket updates."
        primaryLabel="Open Settings"
        secondaryLabel="Not now"
        onPrimary={() => {
          setNotificationsDeniedOpen(false);
          if (currentUser) {
            updateProfile({ notificationsEnabled: true });
            showToast('success', 'Notifications turned on');
          } else {
            navigate('/profile');
          }
        }}
        onSecondary={() => setNotificationsDeniedOpen(false)}
        onClose={() => setNotificationsDeniedOpen(false)}
      />
    </>
  );
};

const AppRoutes: React.FC = () => {
  const { hasCompletedOnboarding } = useApp();

  return (
    <div className="app-viewport">
      <div className="phone-frame">
        <Routes>
          <Route
            path="/"
            element={hasCompletedOnboarding ? <HomeScreen /> : <WelcomeScreen />}
          />
          <Route path="/welcome" element={<WelcomeScreen />} />
          <Route path="/signup" element={<SignUpScreen />} />
          <Route path="/communities" element={<CommunitiesScreen />} />
          <Route path="/communities/:id" element={<CommunityProfileScreen />} />
          <Route path="/search" element={<SearchScreen />} />
          <Route path="/events" element={<EventsScreen />} />
          <Route path="/events/:id" element={<EventDetailsScreen />} />
          <Route path="/events/:id/register" element={<RegisterDetailsScreen />} />
          <Route path="/events/:id/review" element={<RegisterReviewScreen />} />
          <Route path="/ticket/:code" element={<TicketScreen />} />
          <Route path="/activity" element={<MyActivityScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
          <Route path="/organizer" element={<OrganizerToolsScreen />} />
          <Route path="/organizer/create" element={<CreateEventScreen />} />
          <Route path="/organizer/published" element={<EventPublishedScreen />} />
          <Route path="/help" element={<HelpScreen />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <GlobalOverlays />
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AppProvider>
  );
};

export default App;
