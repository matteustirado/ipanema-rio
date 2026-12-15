import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { AgeGateOverlay } from './components/gates/AgeGateOverlay';
import { useAuthStore } from './store/useAuthStore';
import { usePublicEvents } from './hooks/usePublicEvents';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState('inicio');
  const [navRequest, setNavRequest] = useState(null);

  usePublicEvents();

  useEffect(() => {
    useAuthStore.getState().hydrateSession();
  }, []);

  const handleSelectNav = useCallback(
    (targetId) => {
      if (targetId === 'novidades') {
        if (location.pathname !== '/novidades') {
          navigate('/novidades');
        }
      } else if (location.pathname !== '/') {
        navigate('/');
      }

      setNavRequest({ target: targetId, nonce: Date.now() });
    },
    [location.pathname, navigate]
  );

  const homeElement = (
    <HomePage navRequest={navRequest} onSectionChange={setActiveSection} />
  );

  return (
    <>
      <AgeGateOverlay />
      <Routes>
        <Route
          element={
            <MainLayout activeSection={activeSection} onSelectNav={handleSelectNav} />
          }
        >
          <Route path="/" element={homeElement} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/novidades" element={homeElement} />
          <Route path="/novidades/:slug" element={homeElement} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
