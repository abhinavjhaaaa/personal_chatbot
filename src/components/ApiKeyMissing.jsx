import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ExternalLink } from 'lucide-react';

const ApiKeyMissing = () => (
  <div className="flex h-full w-full items-center justify-center px-4">
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md rounded-xl p-6"
      style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
      <div className="flex items-center gap-3 mb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid var(--border)' }}>
          <AlertTriangle size={16} className="text-amber-500" />
        </div>
        <h2 className="text-base font-semibold" style={{ color: 'var(--text)' }}>API Key Required</h2>
      </div>
      <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>To use Lumina, add a Gemini API key.</p>
      <div className="space-y-2">
        {[
          { n: '1', t: 'Get a free key from Google AI Studio', link: 'https://aistudio.google.com/app/apikey' },
          { n: '2', t: 'Create a .env file in project root' },
          { n: '3', t: 'Add: VITE_GEMINI_API_KEY=your_key' },
          { n: '4', t: 'Restart the dev server' },
        ].map(s => (
          <div key={s.n} className="flex items-start gap-2.5 rounded-lg px-3 py-2" style={{ background: 'var(--bg-base)' }}>
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-[11px] font-semibold text-white" style={{ background: 'var(--accent)' }}>{s.n}</span>
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              {s.t}
              {s.link && <a href={s.link} target="_blank" rel="noopener noreferrer" className="ml-1 inline-flex items-center gap-0.5" style={{ color: 'var(--accent)' }}><ExternalLink size={11} /></a>}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  </div>
);

export default ApiKeyMissing;
