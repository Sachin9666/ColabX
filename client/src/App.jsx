import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { AnimatePresence } from 'framer-motion';
import { WifiOff, RefreshCw } from 'lucide-react';
import api from './utils/api';
import SplashScreen from './components/common/SplashScreen';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Project from './pages/Project';
import Chat from './pages/Chat';
import Meeting from './pages/Meeting';
import CodeCollab from './pages/CodeCollab';
import Settings from './pages/Settings';
import MyTasks from './pages/Tasks';
import Projects from './pages/Projects';
import JoinProject from './pages/JoinProject';
import MainLayout from './layout/MainLayout';

function App() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [isAppLoading, setIsAppLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    // Theme Initialization
    const savedTheme = localStorage.getItem('theme') || 'system';

    const applyTheme = (theme) => {
      if (theme === 'system') {
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
          document.documentElement.classList.add('dark');
          document.documentElement.style.colorScheme = 'dark';
        } else {
          document.documentElement.classList.remove('dark');
          document.documentElement.style.colorScheme = 'light';
        }
      } else if (theme === 'light') {
        document.documentElement.classList.remove('dark');
        document.documentElement.style.colorScheme = 'light';
      } else {
        document.documentElement.classList.add('dark');
        document.documentElement.style.colorScheme = 'dark';
      }
    };

    applyTheme(savedTheme);

    // Listen for system theme changes if 'system' is selected
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (localStorage.getItem('theme') === 'system') {
        applyTheme('system');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    // Session Integrity Check: If authenticated but no user data (e.g. from old session), logout
    if (isAuthenticated && !user) {
      import('./store/authSlice').then(({ logout }) => {
        dispatch(logout());
      });
    }
  }, [isAuthenticated, user, dispatch]);

  return (
    <Router>
      <div className="min-h-screen bg-slate-900 text-white font-sans">
        <AnimatePresence mode="wait">
          {isAppLoading && <SplashScreen finishLoading={() => setIsAppLoading(false)} />}
        </AnimatePresence>

        {!isAppLoading && (
          <Routes>
            <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
            <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" />} />

            {/* Protected Routes */}
            {isAuthenticated ? (
              <Route element={<MainLayout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/projects/:id" element={<Project />} />
                <Route path="/chat" element={<Chat />} />
                <Route path="/tasks" element={<MyTasks />} />
                <Route path="/meetings" element={<Meeting />} />
                <Route path="/meetings/:id" element={<Meeting />} />
                <Route path="/projects/join/:inviteCode" element={<JoinProject />} />
                <Route path="/code" element={<CodeCollab />} />
                <Route path="/settings" element={<Settings />} />
                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" />} />
              </Route>
            ) : (
              <Route path="*" element={<Navigate to="/login" />} />
            )}
          </Routes>
        )}
      </div>
    </Router>
  );
}

export default App;
