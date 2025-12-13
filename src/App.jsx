import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { FirebaseProvider, useFirebase } from './context/FirebaseContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardLayout from './components/Dashboard/DashboardLayout';
import { FullScreenLoader, FullScreenError } from './components/UI/Loaders';

// Protected Route Component
function ProtectedRoute({ children }) {
  const { isAuthenticated, isAuthReady } = useFirebase();

  if (!isAuthReady) {
    return <FullScreenLoader message="Loading..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Main App Component
function AppContent() {
  const { isAuthReady, error, appId } = useFirebase();

  if (!isAuthReady || !appId) {
    return <FullScreenLoader message="Connecting to project..." />;
  }

  if (error) {
    return <FullScreenError message={error} />;
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

// Root App Component
export default function App() {
  return (
    <FirebaseProvider>
      <AppContent />
    </FirebaseProvider>
  );
}
