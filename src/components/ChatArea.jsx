import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, CalendarDays, Code2, PenLine, Sparkles } from 'lucide-react';
import { useChat } from '../context/ChatContext.jsx';
import { sendMessage } from '../services/gemini.js';
import ChatMessage from './ChatMessage.jsx';
import ChatInput from './ChatInput.jsx';

const STARTERS = [
  { text: 'Explain a hard concept simply', icon: Brain },
  { text: 'Polish this email', icon: PenLine },
  { text: 'Plan a focused week', icon: CalendarDays },
  { text: 'Debug a React component', icon: Code2 },
];

const ChatArea = () => {
  const { activeChat, activeChatId, addMessage, newChat, settings } = useChat();
  const [isLoading, setIsLoading] = useState(false);
  const [pendingDraft, setPendingDraft] = useState(null);
  const endRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    endRef.current?.scrollIntoView({ behavior: settings?.animations === false ? 'auto' : 'smooth' });
  }, [settings?.animations]);

  useEffect(() => {
    scrollToBottom();
  }, [activeChat?.messages?.length, isLoading, scrollToBottom]);

  const handleSend = useCallback(async (text, image) => {
    if ((!text.trim() && !image) || isLoading) return;

    if (!activeChatId) {
      setPendingDraft({ text, image });
      newChat();
      return;
    }

    const parts = [];
    if (text.trim()) parts.push({ text: text.trim() });
    if (image) parts.push({ inlineData: { data: image.data, mimeType: image.mimeType } });

    addMessage(activeChatId, { role: 'user', parts, timestamp: Date.now() });
    setIsLoading(true);

    try {
      const result = await sendMessage(text.trim(), activeChat?.messages || [], image, settings);
      if (result.success) {
        addMessage(activeChatId, { role: 'model', parts: [{ text: result.text }], timestamp: Date.now() });
      } else {
        addMessage(activeChatId, { role: 'model', parts: [{ text: `Warning: ${result.error}` }], timestamp: Date.now(), isError: true });
      }
    } catch (err) {
      addMessage(activeChatId, { role: 'model', parts: [{ text: `Warning: ${err.message}` }], timestamp: Date.now(), isError: true });
    } finally {
      setIsLoading(false);
    }
  }, [activeChatId, activeChat, addMessage, isLoading, newChat, settings]);

  useEffect(() => {
    if (pendingDraft && activeChatId && activeChat?.messages?.length === 0) {
      const draft = pendingDraft;
      setPendingDraft(null);
      handleSend(draft.text, draft.image);
    }
  }, [pendingDraft, activeChatId, activeChat?.messages?.length, handleSend]);

  if (!activeChat || activeChat.messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="relative flex flex-1 items-center justify-center px-5 py-8">
          <div className="hero-ambient" />

          <div className="relative z-10 flex w-full max-w-[860px] flex-col items-center text-center">
            <motion.div
              initial={settings?.animations === false ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl glass-panel">
                <Sparkles size={22} style={{ color: 'var(--accent)' }} />
              </div>
              <h1 className="hero-heading hero-heading-gradient mb-3 text-[34px] sm:text-[44px]">
                What should Lumina help you shape?
              </h1>
              <p className="mx-auto mb-7 max-w-[500px] text-[15px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Ask anything from code to creative writing. Keep it quick, or go deep.
              </p>

              <div className="flex flex-wrap justify-center gap-2.5">
                {STARTERS.map((starter) => {
                  const Icon = starter.icon;
                  return (
                    <button
                      key={starter.text}
                      onClick={() => handleSend(starter.text, null)}
                      className="flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-medium transition-all duration-150"
                      style={{
                        background: 'var(--bg-glass)',
                        border: '1px solid var(--glass-border)',
                        color: 'var(--text-secondary)',
                        backdropFilter: 'blur(16px)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--bg-hover)';
                        e.currentTarget.style.color = 'var(--text)';
                        e.currentTarget.style.borderColor = 'var(--border-light)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'var(--bg-glass)';
                        e.currentTarget.style.color = 'var(--text-secondary)';
                        e.currentTarget.style.borderColor = 'var(--glass-border)';
                      }}
                    >
                      <Icon size={15} />
                      {starter.text}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            <ChatInput onSend={handleSend} isLoading={isLoading} variant="hero" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto px-4 md:px-8" style={{ paddingBottom: '100px' }}>
        <div className="mx-auto" style={{ maxWidth: 'var(--chat-max-w)' }}>
          <AnimatePresence initial={false}>
            {activeChat.messages.map((msg, i) => (
              <ChatMessage key={`${msg.timestamp}-${i}`} message={msg} />
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div
              initial={settings?.animations === false ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-start gap-3 py-5"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: 'var(--accent-dim)', border: '1px solid var(--border)' }}>
                <Sparkles size={14} style={{ color: 'var(--accent)' }} />
              </div>
              <div className="flex items-center gap-1.5 pt-2">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </motion.div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      <ChatInput onSend={handleSend} isLoading={isLoading} />
    </div>
  );
};

export default ChatArea;
