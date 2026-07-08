/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import Feed from './pages/Feed';
import Candidates from './pages/Candidates';
import CandidateDetail from './pages/CandidateDetail';
import Profile from './pages/Profile';
import CreatePetition from './pages/CreatePetition';
import Moderation from './pages/Moderation';
import CreateCandidate from './pages/CreateCandidate';
import CabinetAvailable from './pages/CabinetAvailable';
import CabinetInProgress from './pages/CabinetInProgress';
import CabinetQuestions from './pages/CabinetQuestions';
import { CONFIG } from './config';
import { DebugSelector } from './components/DebugSelector';

function RoleRouter() {
  const { user } = useAuth();
  if (!user) return null;
  const isCoordinator = user.role === 'Координатор РО' || user.role === 'Сотрудник ЦА';
  const isCandidate = user.role === 'Кандидат';
  if (isCoordinator) return <Navigate to="/moderation" replace />;
  if (isCandidate) return <Navigate to="/cabinet/available" replace />;
  return <Feed />;
}

export default function App() {
  const [showDebug, setShowDebug] = useState(false);

  useEffect(() => {
    if (CONFIG.debug && !localStorage.getItem('debug_selected') && !new URLSearchParams(window.location.search).has('user_id')) {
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
