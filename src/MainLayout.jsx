import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import ChatArea from './components/ChatArea.jsx';
import ApiKeyMissing from './components/ApiKeyMissing.jsx';
import Auth from './components/Auth.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import { isApiKeyConfigured } from './services/gemini.js';
import { useChat } from './context/ChatContext.jsx';
import { useAuth } from './context/AuthContext.jsx';

const MainLayout = () => {
  const { theme, newChat } = useChat();
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    if (!user) return undefined;

    const handleKeyDown = (event) => {
      const target = event.target;
      const isEditable = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable;

      if (event.key === 'Escape') {
        setSettingsOpen(false);
        setSidebarOpen(false);
        return;
      }

      if (isEditable) return;

      const key = event.key.toLowerCase();
      const mod = event.ctrlKey || event.metaKey;

      if (mod && key === 'k') {
        event.preventDefault();
        newChat();
        return;
      }

      if (mod && key === ',') {
        event.preventDefault();
        setSettingsOpen(true);
        return;
      }

      if (mod && key === '/') {
        event.preventDefault();
        setSidebarOpen((value) => !value);
        return;
      }

      if (!mod && !event.altKey && !event.shiftKey && key === '/') {
        event.preventDefault();
        document.querySelector('[data-chat-input]')?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [newChat, user]);

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center" style={{ background: 'var(--bg-base)' }}>
        <div className="flex gap-1.5">
          <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
        </div>
      </div>
    );
  }

  if (!user) return <Auth />;

  if (!isApiKeyConfigured()) {
    return (
      <div className="h-full w-full" data-theme={theme} style={{ background: 'var(--bg-base)' }}>
        <ApiKeyMissing />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full" data-theme={theme} style={{ background: 'var(--bg-base)' }}>
      {/* Desktop sidebar */}
      <Sidebar isDesktop onClose={() => {}} onSettingsOpen={() => setSettingsOpen(true)} />

      {/* Mobile sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} onSettingsOpen={() => setSettingsOpen(true)} />

      {/* Main */}
      <div className="flex flex-1 flex-col min-w-0">
        <Header onMenuToggle={() => setSidebarOpen(v => !v)} />
        <ChatArea />
      </div>

      {/* Settings */}
      <AnimatePresence>
        {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
      </AnimatePresence>
    </div>
  );
};

export default MainLayout;
