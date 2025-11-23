import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './pages/Login';
import { Layout } from './components/Layout';
import { authAPI } from './services/api';

import { Dashboard } from './pages/Dashboard';
import { DoctorList } from './components/DoctorList';
import { VideoRoom } from './components/VideoRoom';
import { Schedule } from './pages/Schedule';
import { Records } from './pages/Records';
import { Settings } from './pages/Settings';

const App: React.FC = () => {
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      await authAPI.init();
      setIsInitialized(true);
    };
    initAuth();
  }, []);

  if (!isInitialized) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Login />} /> {/* Reusing Login for now */}

        {/* Protected Routes */}
        <Route path="/" element={<Layout><Navigate to="/dashboard" replace /></Layout>} />
        <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
        <Route path="/doctors" element={<Layout><DoctorList /></Layout>} />
        <Route path="/schedule" element={<Layout><Schedule /></Layout>} />
        <Route path="/consultations" element={<Layout><VideoRoom /></Layout>} />
        <Route path="/records" element={<Layout><Records /></Layout>} />
        <Route path="/settings" element={<Layout><Settings /></Layout>} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
