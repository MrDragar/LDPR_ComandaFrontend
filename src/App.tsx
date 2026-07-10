/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import Feed from './pages/Feed';
import Home from './pages/Home';
import Candidates from './pages/Candidates';
import CandidateDetail from './pages/CandidateDetail';
import Profile from './pages/Profile';
import CreatePetition from './pages/CreatePetition';
import Moderation from './pages/Moderation';
import CreateCandidate from './pages/CreateCandidate';
import CabinetAvailable from './pages/CabinetAvailable';
import CabinetInProgress from './pages/CabinetInProgress';
import CabinetQuestions from './pages/CabinetQuestions';
import Battle from './pages/Battle';
import { CONFIG } from './config';
import { DebugSelector } from './components/DebugSelector';
import { hasRealPlatform } from './utils/authData';

function RoleRouter() {
  const { user } = useAuth();
  if (!user) return null;
  return <Home />;
}

export default function App() {
  const [showDebug, setShowDebug] = useState(false);

  useEffect(() => {
    // Only show debug selector if debug is enabled, user hasn't selected yet,
    // and we aren't explicitly testing a user_id via URL
    const urlParams = new URLSearchParams(window.location.search);
    const hasExplicitUserId = urlParams.has('user_id');
    const hasSelectedDebug = !!localStorage.getItem('debug_selected');
    
    if (CONFIG.debug && !hasSelectedDebug && !hasExplicitUserId) {
      setShowDebug(true);
    }
  }, []);

  const handleDebugSelect = (source: string, userId: string) => {
    localStorage.setItem('debug_selected', '1');
    localStorage.setItem('debug_source', source);
    localStorage.setItem('debug_user_id', userId);
    setShowDebug(false);
    window.location.reload();
  };

  if (showDebug) {
    return <DebugSelector onSelect={handleDebugSelect} />;
  }

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<RoleRouter />} />
            <Route path="feed" element={<Feed />} />
            <Route path="battle" element={<Battle />} />
            <Route path="candidates" element={<Candidates />} />
            <Route path="candidates/:id" element={<CandidateDetail />} />
            <Route path="candidates/create" element={<CreateCandidate />} />
            <Route path="create" element={<CreatePetition />} />
            <Route path="profile" element={<Profile />} />
            <Route path="moderation" element={<Moderation />} />
            <Route path="cabinet/available" element={<CabinetAvailable />} />
            <Route path="cabinet/in_progress" element={<CabinetInProgress />} />
            <Route path="cabinet/questions" element={<CabinetQuestions />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
