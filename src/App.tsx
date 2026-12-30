import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { DeuLigaProvider } from './data/DeuLigaContext';
import { LandingPage } from './landing/LandingPage';
import { AppShell } from './app/layout/AppShell';
import { OwnerLayout } from './app/owner/OwnerLayout';
import { ExplorePage } from './app/player/ExplorePage';
import { ArenaDetailPage } from './app/player/ArenaDetailPage';
import { MyBookingsPage } from './app/player/MyBookingsPage';
import { OwnerDashboardPage } from './app/owner/OwnerDashboardPage';
import { OwnerSchedulePage } from './app/owner/OwnerSchedulePage';
import { OwnerCourtsPage } from './app/owner/OwnerCourtsPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <DeuLigaProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<LandingPage />} />

            {/* Área do Jogador */}
            <Route
              path="/explorar"
              element={
                <AppShell>
                  <ExplorePage />
                </AppShell>
              }
            />
            <Route
              path="/arena/:id"
              element={
                <AppShell>
                  <ArenaDetailPage />
                </AppShell>
              }
            />
            <Route
              path="/minhas-reservas"
              element={
                <AppShell>
                  <MyBookingsPage />
                </AppShell>
              }
            />

            {/* Área do Dono de Quadra */}
            <Route
              path="/painel"
              element={
                <OwnerLayout>
                  <OwnerDashboardPage />
                </OwnerLayout>
              }
            />
            <Route
              path="/painel/agenda"
              element={
                <OwnerLayout>
                  <OwnerSchedulePage />
                </OwnerLayout>
              }
            />
            <Route
              path="/painel/quadras"
              element={
                <OwnerLayout>
                  <OwnerCourtsPage />
                </OwnerLayout>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </DeuLigaProvider>
    </MotionConfig>
  );
}
