import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Trash2, Plus, X, Search, Settings, Sparkles } from 'lucide-react';
import { useChat } from '../context/ChatContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const Sidebar = ({ isOpen, isDesktop = false, onClose, onSettingsOpen }) => {
  const { chats, activeChatId, setActiveChat, deleteChat, newChat } = useChat();
  const { user } = useAuth();
  const [search, setSearch] = useState('');

  const filtered = chats.filter(c => c.title.toLowerCase().includes(search.toLowerCase()));

  const content = (
    <div className="flex h-full flex-col" style={{ width: 'var(--sidebar-w)', background: 'var(--bg-glass-strong)', borderRight: '1px solid var(--border)', backdropFilter: 'blur(22px)' }}>
      {/* Header */}
      <div className="flex h-16 items-center justify-between px-4" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: 'var(--accent-dim)', border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-accent)' }}>
            <Sparkles size={18} style={{ color: 'var(--accent)' }} />
          </div>
          <span className="brand-wordmark" style={{ color: 'var(--text)' }}>Lumina</span>
        </div>
        {!isDesktop && (
          <button onClick={onClose} className="p-1 rounded-md transition-colors duration-150" style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
            <X size={16} />
          </button>
        )}
      </div>

      {/* New Chat + Search */}
      <div className="px-3 pt-3 pb-1 space-y-2">
        <button onClick={() => { newChat(); if (!isDesktop) onClose(); }}
          className="flex w-full items-center gap-2 rounded-lg h-9 px-3 text-[13px] font-medium transition-all duration-150"
          style={{ border: '1px solid var(--border)', color: 'var(--text-secondary)', background: 'transparent' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--text)'; e.currentTarget.style.borderColor = 'var(--border-light)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border)'; }}>
          <Plus size={14} />New chat
        </button>

        <div className="flex items-center gap-2 rounded-lg h-8 px-3" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
          <Search size={13} style={{ color: 'var(--text-muted)' }} />
          <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-xs outline-none placeholder:text-[var(--text-muted)]" style={{ color: 'var(--text)' }} />
        </div>
      </div>

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto px-2 pt-2 space-y-0.5">
        {filtered.length === 0 && (
          <p className="text-center text-xs py-8" style={{ color: 'var(--text-muted)' }}>
            {search ? 'No results' : 'No conversations yet'}
          </p>
        )}
        {filtered.map(chat => {
          const isActive = chat.id === activeChatId;
          return (
            <button key={chat.id}
              onClick={() => { setActiveChat(chat.id); if (!isDesktop) onClose(); }}
              className="group relative flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left transition-all duration-150"
              style={{ background: isActive ? '#1A1A1D' : 'transparent', color: isActive ? 'var(--text)' : 'var(--text-secondary)' }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--bg-elevated)'; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}>
              <MessageSquare size={14} className="shrink-0" style={{ opacity: 0.4 }} />
              <span className="flex-1 truncate text-[13px]">{chat.title}</span>
              <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 p-0.5 rounded"
                style={{ color: 'var(--text-muted)' }}
                onClick={(e) => { e.stopPropagation(); deleteChat(chat.id); }}
                onMouseEnter={e => e.currentTarget.style.color = '#EF4444'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
                <Trash2 size={13} />
              </span>
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-3 py-4" style={{ borderTop: '1px solid var(--border)' }}>
        <button onClick={onSettingsOpen}
          className="settings-launcher flex w-full items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-150"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--text)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = 'var(--text-secondary)'; }}>
          <div className="flex h-9 w-9 items-center justify-center rounded-full text-[13px] font-semibold" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text)' }}>
            {user?.name?.[0]?.toUpperCase() || 'G'}
          </div>
          <span className="flex-1 truncate text-left text-[14px] font-medium">{user?.name || 'Guest'}</span>
          <Settings size={18} style={{ opacity: 0.6 }} />
        </button>
      </div>
    </div>
  );

  if (isDesktop) return <aside className="hidden md:block">{content}</aside>;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={onClose} />
          <motion.aside initial={{ x: -240 }} animate={{ x: 0 }} exit={{ x: -240 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-y-0 left-0 z-40 md:hidden">
            {content}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default Sidebar;
