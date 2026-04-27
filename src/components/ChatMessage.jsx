import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { User, Copy, Check, Sparkles } from 'lucide-react';
import { useChat } from '../context/ChatContext.jsx';

const renderMarkdown = (text) => {
  if (!text) return null;
  const parts = text.split(/(```[\s\S]*?```)/g);
  return parts.map((part, i) => {
    if (part.startsWith('```') && part.endsWith('```')) {
      const lines = part.slice(3, -3).split('\n');
      const lang = lines[0]?.trim() || '';
      const code = (lang ? lines.slice(1) : lines).join('\n').trim();
      return (
        <pre key={i} className="my-2 overflow-x-auto rounded-lg p-3 text-[13px] font-mono"
          style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
          {lang && <div className="mb-2 text-[10px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{lang}</div>}
          <code style={{ color: 'var(--text-secondary)' }}>{code}</code>
        </pre>
      );
    }
    return <span key={i}>{part.split('\n').map((line, j) => (
      <React.Fragment key={`${i}-${j}`}>{j > 0 && <br />}{processLine(line)}</React.Fragment>
    ))}</span>;
  });
};

const processLine = (line) => {
  if (line.startsWith('### ')) return <strong className="block text-sm mt-3 mb-1 font-semibold" style={{ color: 'var(--text)' }}>{line.slice(4)}</strong>;
  if (line.startsWith('## ')) return <strong className="block text-base mt-4 mb-1 font-semibold" style={{ color: 'var(--text)' }}>{line.slice(3)}</strong>;
  if (line.startsWith('# ')) return <strong className="block text-lg mt-4 mb-2 font-semibold" style={{ color: 'var(--text)' }}>{line.slice(2)}</strong>;
  if (line.startsWith('> ')) return <span className="block border-l-2 pl-3 my-2" style={{ borderColor: 'var(--border-light)', color: 'var(--text-secondary)' }}>{processInline(line.slice(2))}</span>;
  if (line.match(/^[\-\*] /)) return <span className="block ml-4 mb-0.5 relative before:content-['•'] before:absolute before:-left-3" style={{ color: 'var(--text-secondary)' }}>{processInline(line.slice(2))}</span>;
  return <span>{processInline(line)}</span>;
};

const processInline = (text) => {
  if (!text) return text;
  const parts = [];
  let remaining = text;
  let key = 0;
  while (remaining.length > 0) {
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
    const codeMatch = remaining.match(/`([^`]+)`/);
    const matches = [
      boldMatch && { type: 'bold', match: boldMatch },
      codeMatch && { type: 'code', match: codeMatch },
    ].filter(Boolean).sort((a, b) => a.match.index - b.match.index);
    if (matches.length === 0) { parts.push(remaining); break; }
    const first = matches[0];
    const idx = first.match.index;
    if (idx > 0) parts.push(remaining.slice(0, idx));
    if (first.type === 'bold') {
      parts.push(<strong key={key++} className="font-semibold" style={{ color: 'var(--text)' }}>{first.match[1]}</strong>);
    } else {
      parts.push(<code key={key++} className="rounded px-1 py-0.5 text-[13px] font-mono" style={{ background: 'var(--bg-elevated)', color: 'var(--accent)', border: '1px solid var(--border)' }}>{first.match[1]}</code>);
    }
    remaining = remaining.slice(idx + first.match[0].length);
  }
  return parts;
};

const ChatMessage = ({ message }) => {
  const isUser = message.role === 'user';
  const isError = message.isError;
  const [copied, setCopied] = React.useState(false);
  const { settings } = useChat();

  const textPart = message.parts.find(p => p.text)?.text || '';
  const imagePart = message.parts.find(p => p.inlineData)?.inlineData;
  const timestamp = useMemo(() => {
    if (!message.timestamp) return '';
    return new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit' }).format(new Date(message.timestamp));
  }, [message.timestamp]);

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(textPart); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };

  return (
    <motion.div initial={settings?.animations === false ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}
      className="group py-5" style={{ borderBottom: '1px solid var(--border)' }}>
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg mt-0.5"
          style={{ background: isUser ? 'var(--bg-elevated)' : 'var(--accent-dim)', border: '1px solid var(--border)' }}>
          {isUser ? <User size={13} style={{ color: 'var(--text-muted)' }} /> : <Sparkles size={13} style={{ color: 'var(--accent)' }} />}
        </div>

        <div className="flex-1 min-w-0">
          {/* Role label */}
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[13px] font-semibold" style={{ color: 'var(--text)' }}>{isUser ? 'You' : 'Lumina'}</span>
            {settings?.showTimestamps && timestamp && (
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{timestamp}</span>
            )}
          </div>

          {/* Image */}
          {imagePart && (
            <div className="mb-2">
              <img src={`data:${imagePart.mimeType};base64,${imagePart.data}`} alt="Upload" className="max-h-56 rounded-lg object-contain" style={{ border: '1px solid var(--border)' }} />
            </div>
          )}

          {/* Text */}
          <div className="md-content message-content leading-relaxed whitespace-pre-wrap break-words"
            style={{ color: isError ? '#FCA5A5' : 'var(--text-secondary)' }}>
            {isUser ? textPart : renderMarkdown(textPart)}
          </div>

          {/* Actions */}
          {!isUser && textPart && (
            <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={handleCopy} className="flex items-center gap-1.5 text-[11px] font-medium rounded-md px-2 py-1 transition-colors"
                style={{ color: 'var(--text-muted)', background: 'transparent' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-elevated)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; }}>
                {copied ? <><Check size={11} />Copied</> : <><Copy size={11} />Copy</>}
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ChatMessage;
