import React, { useMemo, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import "./App.css";

import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import ToastHost from "./components/ToastHost";

import DashboardPage from "./pages/DashboardPage";
import SkillsPage from "./pages/SkillsPage";
import SessionsPage from "./pages/SessionsPage";
import FeedbackPage from "./pages/FeedbackPage";
import GoalsPage from "./pages/GoalsPage";
import ProgressPage from "./pages/ProgressPage";
import NotFoundPage from "./pages/NotFoundPage";

import { getApiBase } from "./api/client";
import { useToasts } from "./hooks/useToasts";

function usePageMeta() {
  const loc = useLocation();
  return useMemo(() => {
    const path = loc.pathname;
    if (path === "/") return { title: "Dashboard", subtitle: "Overview of skills, practice, and goals." };
    if (path.startsWith("/skills")) return { title: "Skills", subtitle: "Track skill levels and targets." };
    if (path.startsWith("/sessions")) return { title: "Practice Sessions", subtitle: "Log focused practice and mock interviews." };
    if (path.startsWith("/feedback")) return { title: "Feedback", subtitle: "Capture strengths and improvements per session." };
    if (path.startsWith("/goals")) return { title: "Goals", subtitle: "Plan your next improvements." };
    if (path.startsWith("/progress")) return { title: "Progress", subtitle: "Charts for skill levels and practice volume." };
    return { title: "Interview Skills Tracker", subtitle: "Track skills, sessions, and progress." };
  }, [loc.pathname]);
}

function AppInner() {
  const [navOpen, setNavOpen] = useState(false);
  const { title, subtitle } = usePageMeta();
  const toast = useToasts();

  const apiBase = getApiBase();

  return (
    <div className="AppShell">
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />

      <div className="LayoutMain">
        <TopBar
          title={title}
          subtitle={subtitle}
          onOpenNav={() => setNavOpen(true)}
          actions={
            <>
              {apiBase ? (
                <span className="Badge BadgeAccent" title={apiBase}>
                  API: connected
                </span>
              ) : (
                <span className="Badge" title="Using local storage mode">
                  Offline mode
                </span>
              )}
            </>
          }
        />

        <main className="MainContent">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/skills" element={<SkillsPage toast={toast} />} />
            <Route path="/sessions" element={<SessionsPage toast={toast} />} />
            <Route path="/feedback" element={<FeedbackPage toast={toast} />} />
            <Route path="/goals" element={<GoalsPage toast={toast} />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>

      <ToastHost toasts={toast.toasts} onDismiss={toast.remove} />
    </div>
  );
}

// PUBLIC_INTERFACE
function App() {
  /** App entry with React Router and the application shell layout. */
  return (
    <BrowserRouter>
      <AppInner />
    </BrowserRouter>
  );
}

export default App;
