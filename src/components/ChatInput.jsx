import React, { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, Paperclip, X } from 'lucide-react';
import { useChat } from '../context/ChatContext.jsx';

const MAX_FILE_SIZE = 4 * 1024 * 1024;

const ChatInput = ({ onSend, isLoading, variant = 'default' }) => {
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef(null);
  const fileRef = useRef(null);
  const { settings } = useChat();
  const motionEnabled = settings?.animations !== false;

  const processFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > MAX_FILE_SIZE) {
      alert('Image must be under 4MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(',')[1];
      setImage({ data: base64, mimeType: file.type, preview: reader.result, name: file.name });
    };
    reader.readAsDataURL(file);
  }, []);

  const handleSubmit = () => {
    if ((!text.trim() && !image) || isLoading) return;
    onSend(text, image);
    setText('');
    setImage(null);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInput = (e) => {
    setText(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
  };

  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        processFile(item.getAsFile());
        break;
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const hasContent = text.trim().length > 0 || image;
  const isHero = variant === 'hero';
  const inputMotion = motionEnabled
    ? {
        initial: { opacity: 0, y: isHero ? 14 : 8, scale: 0.985 },
        animate: { opacity: 1, y: 0, scale: 1 },
        transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
      }
    : {};

  return (
    <div className={`chat-input-wrap ${isHero ? 'chat-input-wrap--hero' : ''}`}>
      <div className="chat-input-width">
        <motion.div
          {...inputMotion}
          className="chat-input-shell relative transition-all duration-200"
          style={{
            borderColor: dragOver ? 'var(--accent)' : isFocused ? 'var(--accent)' : 'var(--glass-border)',
            boxShadow: isFocused
              ? '0 20px 54px rgba(0,0,0,0.34), 0 0 0 4px var(--accent-dim), inset 0 1px 0 rgba(255,255,255,0.08)'
              : '0 18px 48px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.06)',
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          {image && (
            <div className="px-5 pt-4">
              <div className="relative inline-block">
                <img
                  src={image.preview}
                  alt=""
                  className="h-16 w-16 rounded-xl object-cover"
                  style={{ border: '1px solid var(--glass-border)' }}
                />
                <button
                  onClick={() => setImage(null)}
                  className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full text-white"
                  style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
                  title="Remove image"
                  aria-label="Remove image"
                >
                  <X size={12} />
                </button>
              </div>
            </div>
          )}

          <div className="flex items-end gap-2 px-4 py-3">
            <button
              onClick={() => fileRef.current?.click()}
              className="mb-0.5 shrink-0 rounded-full p-2.5 transition-colors duration-150"
              style={{ color: 'var(--text-muted)' }}
              title="Attach image"
              aria-label="Attach image"
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--text)';
                e.currentTarget.style.background = 'var(--bg-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--text-muted)';
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <Paperclip size={18} />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                processFile(e.target.files[0]);
                e.target.value = '';
              }}
            />

            <textarea
              ref={textareaRef}
              data-chat-input
              aria-label="Message Lumina"
              value={text}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Message Lumina..."
              rows={1}
              className="max-h-40 flex-1 resize-none bg-transparent px-1 py-2.5 text-[15px] leading-relaxed outline-none placeholder:text-[var(--text-muted)]"
              style={{ color: 'var(--text)' }}
            />

            <button
              onClick={handleSubmit}
              disabled={!hasContent || isLoading}
              className="mb-0.5 shrink-0 rounded-full p-3 transition-all duration-150 disabled:opacity-30"
              style={{
                background: hasContent ? 'var(--accent-gradient)' : 'var(--bg-elevated)',
                color: hasContent ? '#fff' : 'var(--text-muted)',
                boxShadow: hasContent ? 'var(--shadow-accent)' : 'none',
              }}
              title="Send message"
              aria-label="Send message"
            >
              <ArrowUp size={18} strokeWidth={2.5} />
            </button>
          </div>
        </motion.div>

        <p className="mt-2.5 text-center text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
          Lumina can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
};

export default ChatInput;
