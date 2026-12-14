import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import App from './App.jsx';
import AuthPage from './AuthPage.jsx';
import Dashboard, { PublicChat } from './Dashboard.jsx';
import InfoPage from './InfoPage.jsx';
import './styles.css';
import { initializePreferences } from './services/preferences.jsx';
import { initializeLocalization } from './services/localization.js';

initializeLocalization();
initializePreferences();

function DashboardEntry() {
  const { pathname } = useLocation();
  return localStorage.getItem('dalo_token') && pathname !== '/dashboard' ? <Link to="/dashboard" className="dashboard-entry">My dashboard <span aria-hidden="true">↗</span></Link> : null;
}

function SiteChat() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const allowedPage = pathname !== '/dashboard' && pathname !== '/login' && pathname !== '/register';
  if (!localStorage.getItem('dalo_token') || !allowedPage) return null;
  return <>
    {open && <PublicChat close={() => setOpen(false)} />}
    <button className="floating-chat" onClick={() => setOpen(value => !value)} aria-label={open ? 'Close public chat' : 'Open public chat'} aria-expanded={open}><MessageCircle /></button>
  </>;
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <DashboardEntry />
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/about" element={<InfoPage page="about" />} />
        <Route path="/privacy" element={<InfoPage page="privacy" />} />
        <Route path="/terms" element={<InfoPage page="terms" />} />
        <Route path="/help" element={<InfoPage page="help" />} />
        <Route path="*" element={<App />} />
      </Routes>
      <SiteChat />
    </BrowserRouter>
  </React.StrictMode>
);
