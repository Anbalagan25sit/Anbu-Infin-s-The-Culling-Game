import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import useAuthStore from './store/authStore';
import { connectSocket, disconnectSocket } from './utils/socket';

// Layouts
import MainLayout from './components/layout/MainLayout';
import AuthLayout from './components/layout/AuthLayout';

// Pages
import Dashboard from './pages/Dashboard';
import Quests from './pages/Quests';
import Habits from './pages/Habits';
import Leaderboard from './pages/Leaderboard';
import Friends from './pages/Friends';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';

// Modals
import RankUpModal from './components/modals/RankUpModal';
import LevelUpModal from './components/modals/LevelUpModal';
import TitleUnlockModal from './components/modals/TitleUnlockModal';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Public Route Component (redirects to dashboard if authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

function App() {
  const { isAuthenticated, fetchUser } = useAuthStore();
  
  useEffect(() => {
    if (isAuthenticated) {
      fetchUser();
      connectSocket();
    }
    
    return () => {
      disconnectSocket();
    };
  }, [isAuthenticated, fetchUser]);
  
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#12121a',
            color: '#fff',
            border: '1px solid #1e1e2e',
          },
          success: {
            iconTheme: {
              primary: '#00d4ff',
              secondary: '#12121a',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#12121a',
            },
          },
        }}
      />
      
      {/* Global Modals */}
      <RankUpModal />
      <LevelUpModal />
      <TitleUnlockModal />
      
      <Routes>
        {/* Public Routes */}
        <Route element={<AuthLayout />}>
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />
        </Route>
        
        {/* Protected Routes */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/quests" element={<Quests />} />
          <Route path="/habits" element={<Habits />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/friends" element={<Friends />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
        
        {/* Default redirect */}
        <Route
          path="/"
          element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />}
        />
        
        {/* 404 */}
        <Route
          path="*"
          element={
            <div className="min-h-screen flex items-center justify-center bg-hunter-dark">
              <div className="text-center">
                <h1 className="text-6xl font-display text-neon-purple mb-4">404</h1>
                <p className="text-gray-400 mb-8">Quest not found, Hunter.</p>
                <a href="/dashboard" className="btn-primary">
                  Return to Base
                </a>
              </div>
            </div>
          }
        />
      </Routes>
    </>
  );
}

export default App;
