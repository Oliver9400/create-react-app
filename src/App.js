import React, { useEffect } from 'react';
import './App.css';
import { AppProvider, useApp } from './context/AppContext';
import { useGmail } from './hooks/useGmail';
import { useClaude } from './hooks/useClaude';
import SetupScreen from './components/SetupScreen';
import Sidebar from './components/Sidebar';
import EmailList from './components/EmailList';
import EmailDetail from './components/EmailDetail';
import TodoPanel from './components/TodoPanel';
import InsightsPanel from './components/InsightsPanel';
import SettingsModal from './components/SettingsModal';
import { getCachedEmails, getSettings } from './utils/storage';

function AppShell() {
  const { state, dispatch } = useApp();
  const { initAuth, loadEmails } = useGmail();
  const { scoreEmailsBatch } = useClaude();
  const { auth, view, selectedEmailId, showSettings, loading } = state;

  useEffect(() => {
    if (!auth.accessToken) {
      initAuth().catch(() => {});
    }
  }, [auth.accessToken, initAuth]);

  useEffect(() => {
    if (auth.accessToken && state.emails.length === 0) {
      const cached = getCachedEmails();
      if (cached?.length > 0) {
        dispatch({ type: 'SET_EMAILS', payload: cached });
        const unscored = cached.filter((e) => !e.priority);
        if (unscored.length > 0) scoreEmailsBatch(unscored);
      } else {
        handleRefresh();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.accessToken]);

  const handleRefresh = async () => {
    const settings = getSettings();
    const emails = await loadEmails(settings.maxEmails || 30);
    if (emails?.length > 0) {
      scoreEmailsBatch(emails);
    }
  };

  if (!auth.accessToken) {
    return <SetupScreen />;
  }

  return (
    <div className="app-layout">
      <Sidebar onRefresh={handleRefresh} />
      <main className="main-content">
        {view === 'inbox' && <EmailList loading={loading.emails} />}
        {view === 'todos' && <TodoPanel />}
        {view === 'insights' && <InsightsPanel />}
      </main>
      {selectedEmailId && <EmailDetail />}
      {showSettings && <SettingsModal />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
