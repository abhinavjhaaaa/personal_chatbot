/**
 * ChatContext.jsx — Global state management with settings persistence
 */
import React, { createContext, useContext, useReducer, useEffect } from 'react';

// ---------- Helpers ----------
const generateId = () => crypto.randomUUID();

const DEFAULT_SETTINGS = {
  theme: 'dark',
  fontSize: 'medium',    // small, medium, large
  accentColor: 'green',  // green, blue, violet, rose, amber
  bubbleStyle: 'modern', // modern, classic, minimal
  animations: true,
  showTimestamps: true,
  saveHistory: true,
  streamResponses: true,
  temperature: 0.8,
  maxTokens: 4096,
  autoTitle: true,
  replyMode: 'balanced',
  systemPrompt: '',
};

/** Load state from localStorage, or return defaults. */
const loadState = () => {
  try {
    const saved = localStorage.getItem('antigravity-state');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        chats: parsed.chats || [],
        activeChatId: parsed.activeChatId || null,
        theme: parsed.theme || 'dark',
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}), theme: parsed.theme || parsed.settings?.theme || 'dark' },
      };
    }
  } catch {
    // Corrupted data — start fresh
  }
  return { chats: [], activeChatId: null, theme: 'dark', settings: { ...DEFAULT_SETTINGS } };
};

/** Persist state to localStorage. */
const saveState = (state) => {
  try {
    const shouldSaveHistory = state.settings?.saveHistory !== false;
    localStorage.setItem(
      'antigravity-state',
      JSON.stringify({
        chats: shouldSaveHistory ? state.chats : [],
        activeChatId: shouldSaveHistory ? state.activeChatId : null,
        theme: state.theme,
        settings: state.settings,
      })
    );
  } catch {
    // Storage full or unavailable — fail silently
  }
};

// ---------- Reducer ----------
const chatReducer = (state, action) => {
  switch (action.type) {
    case 'NEW_CHAT': {
      const newChat = {
        id: generateId(),
        title: 'New Chat',
        messages: [],
        createdAt: Date.now(),
      };
      return {
        ...state,
        chats: [newChat, ...state.chats],
        activeChatId: newChat.id,
      };
    }

    case 'DELETE_CHAT': {
      const remaining = state.chats.filter((c) => c.id !== action.payload);
      const newActive =
        state.activeChatId === action.payload
          ? remaining.length > 0
            ? remaining[0].id
            : null
          : state.activeChatId;
      return { ...state, chats: remaining, activeChatId: newActive };
    }

    case 'CLEAR_ALL_CHATS':
      return { ...state, chats: [], activeChatId: null };

    case 'SET_ACTIVE_CHAT':
      return { ...state, activeChatId: action.payload };

    case 'ADD_MESSAGE': {
      const { chatId, message } = action.payload;
      return {
        ...state,
        chats: state.chats.map((chat) => {
          if (chat.id !== chatId) return chat;
          const updatedMessages = [...chat.messages, message];
          // Auto-title from first user message (safely handle image-only)
          let title = chat.title;
          if (state.settings?.autoTitle !== false && chat.title === 'New Chat' && message.role === 'user') {
            const textPart = message.parts?.find(p => p.text);
            if (textPart?.text) {
              title = textPart.text.slice(0, 40) + (textPart.text.length > 40 ? '…' : '');
            } else {
              title = '📷 Image conversation';
            }
          }
          return { ...chat, messages: updatedMessages, title };
        }),
      };
    }

    case 'TOGGLE_THEME': {
      const newTheme = state.theme === 'dark' ? 'light' : 'dark';
      return {
        ...state,
        theme: newTheme,
        settings: { ...state.settings, theme: newTheme },
      };
    }

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
        theme: action.payload.theme || state.theme,
      };

    default:
      return state;
  }
};

// ---------- Context ----------
const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const [state, dispatch] = useReducer(chatReducer, null, loadState);

  // Persist to localStorage on every state change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Apply theme to <html> element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  // Apply accent color CSS variable
  useEffect(() => {
    const accentMap = {
      amber: { main: '#f59e0b', hover: '#fbbf24', dim: 'rgba(245, 158, 11, 0.12)', gradient: 'linear-gradient(135deg, #f59e0b, #d97706)' },
      gold: { main: '#f59e0b', hover: '#fbbf24', dim: 'rgba(245, 158, 11, 0.12)', gradient: 'linear-gradient(135deg, #f59e0b, #d97706)' },
      blue: { main: '#3b82f6', hover: '#60a5fa', dim: 'rgba(59, 130, 246, 0.12)', gradient: 'linear-gradient(135deg, #3b82f6, #2563eb)' },
      violet: { main: '#8b5cf6', hover: '#a78bfa', dim: 'rgba(139, 92, 246, 0.12)', gradient: 'linear-gradient(135deg, #8b5cf6, #7c3aed)' },
      purple: { main: '#8b5cf6', hover: '#a78bfa', dim: 'rgba(139, 92, 246, 0.12)', gradient: 'linear-gradient(135deg, #8b5cf6, #7c3aed)' },
      green: { main: '#22c55e', hover: '#4ade80', dim: 'rgba(34, 197, 94, 0.12)', gradient: 'linear-gradient(135deg, #22c55e, #16a34a)' },
      rose: { main: '#f43f5e', hover: '#fb7185', dim: 'rgba(244, 63, 94, 0.12)', gradient: 'linear-gradient(135deg, #f43f5e, #e11d48)' },
    };
    const accent = accentMap[state.settings?.accentColor] || accentMap.green;
    const root = document.documentElement;
    root.style.setProperty('--accent', accent.main);
    root.style.setProperty('--accent-hover', accent.hover);
    root.style.setProperty('--accent-dim', accent.dim);
    root.style.setProperty('--accent-gradient', accent.gradient);
    root.style.setProperty('--shadow-accent', `0 18px 60px ${accent.dim}`);
  }, [state.settings?.accentColor]);

  // Apply font size
  useEffect(() => {
    const sizeMap = { small: '13px', medium: '14px', large: '16px' };
    document.documentElement.style.setProperty('--chat-font-size', sizeMap[state.settings?.fontSize] || '14px');
  }, [state.settings?.fontSize]);

  useEffect(() => {
    document.documentElement.setAttribute('data-motion', state.settings?.animations === false ? 'off' : 'on');
  }, [state.settings?.animations]);

  // Derived: the currently active chat object
  const activeChat = state.chats.find((c) => c.id === state.activeChatId) || null;

  const value = {
    ...state,
    activeChat,
    dispatch,
    // Convenience action creators
    newChat: () => dispatch({ type: 'NEW_CHAT' }),
    deleteChat: (id) => dispatch({ type: 'DELETE_CHAT', payload: id }),
    clearAllChats: () => dispatch({ type: 'CLEAR_ALL_CHATS' }),
    setActiveChat: (id) => dispatch({ type: 'SET_ACTIVE_CHAT', payload: id }),
    addMessage: (chatId, message) =>
      dispatch({ type: 'ADD_MESSAGE', payload: { chatId, message } }),
    toggleTheme: () => dispatch({ type: 'TOGGLE_THEME' }),
    updateSettings: (settings) => dispatch({ type: 'UPDATE_SETTINGS', payload: settings }),
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

/** Custom hook for accessing chat context. */
export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
};
