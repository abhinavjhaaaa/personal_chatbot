import React from 'react';
import { motion } from 'framer-motion';
import {
  X,
  User,
  Palette,
  Shield,
  Info,
  LogOut,
  Download,
  Trash2,
  Keyboard,
  Bot,
  SlidersHorizontal,
  Sparkles,
  Check,
  Clock3,
  WandSparkles,
  Type,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useChat } from '../context/ChatContext.jsx';

const ACCENTS = [
  { id: 'green', label: 'Green', value: '#22c55e' },
  { id: 'blue', label: 'Blue', value: '#3b82f6' },
  { id: 'violet', label: 'Violet', value: '#8b5cf6' },
  { id: 'rose', label: 'Rose', value: '#f43f5e' },
  { id: 'amber', label: 'Amber', value: '#f59e0b' },
];

const SHORTCUTS = [
  { action: 'New chat', keys: ['Ctrl', 'K'] },
  { action: 'Focus message box', keys: ['/'] },
  { action: 'Open settings', keys: ['Ctrl', ','] },
  { action: 'Toggle sidebar', keys: ['Ctrl', '/'] },
  { action: 'Close panels', keys: ['Esc'] },
];

const Toggle = ({ value, onChange }) => (
  <button
    type="button"
    aria-pressed={value}
    onClick={() => onChange(!value)}
    className="premium-toggle"
    style={{
      background: value ? 'var(--accent-gradient)' : 'var(--bg-elevated)',
      borderColor: value ? 'transparent' : 'var(--border)',
      boxShadow: value ? 'var(--shadow-accent)' : 'none',
    }}
  >
    <span className="premium-toggle-knob" style={{ left: value ? 27 : 3 }} />
  </button>
);

const SettingToggle = ({ icon: Icon, title, description, value, onChange }) => (
  <div className="setting-row">
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <p className="text-[14px] font-semibold" style={{ color: 'var(--text)' }}>{title}</p>
        <p className="mt-0.5 text-[12px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>{description}</p>
      </div>
    </div>
    <Toggle value={value} onChange={onChange} />
  </div>
);

const Segmented = ({ value, options, onChange }) => (
  <div className="grid gap-2 sm:grid-cols-3">
    {options.map((option) => {
      const active = value === option.value;
      return (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className="rounded-xl px-3 py-2.5 text-[13px] font-semibold capitalize transition-all duration-150"
          style={{
            background: active ? 'var(--accent-dim)' : 'rgba(255,255,255,0.035)',
            border: `1px solid ${active ? 'var(--accent)' : 'var(--glass-border)'}`,
            color: active ? 'var(--accent)' : 'var(--text-secondary)',
          }}
        >
          {option.label}
        </button>
      );
    })}
  </div>
);

const SettingsModal = ({ onClose }) => {
  const [tab, setTab] = React.useState('general');
  const { user, logout, updateProfile } = useAuth();
  const { theme, toggleTheme, settings, updateSettings, clearAllChats, chats } = useChat();
  const [profileName, setProfileName] = React.useState(user?.name || '');
  const [saved, setSaved] = React.useState(false);
  const [confirmClear, setConfirmClear] = React.useState(false);

  const tabs = [
    { id: 'general', label: 'General', icon: User },
    { id: 'appearance', label: 'Look', icon: Palette },
    { id: 'ai', label: 'AI', icon: Bot },
    { id: 'data', label: 'Data', icon: Shield },
    { id: 'shortcuts', label: 'Keys', icon: Keyboard },
    { id: 'about', label: 'About', icon: Info },
  ];

  const handleSave = () => {
    updateProfile({ name: profileName });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ chats, settings, user }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lumina-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-5">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60"
        style={{ backdropFilter: 'blur(10px)' }}
      />
      <motion.div
        initial={settings?.animations === false ? false : { opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="glass-panel relative z-10 flex w-full max-w-[760px] flex-col overflow-hidden rounded-[24px]"
        style={{ maxHeight: '88vh' }}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5" style={{ borderBottom: '1px solid var(--border)' }}>
          <div>
            <h2 className="text-[22px] font-semibold tracking-tight" style={{ color: 'var(--text)' }}>Settings</h2>
            <p className="mt-1 text-[13px]" style={{ color: 'var(--text-muted)' }}>
              Tune Lumina for your workspace.
            </p>
          </div>
          <button
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-xl transition-colors duration-150"
            style={{ color: 'var(--text-muted)', border: '1px solid var(--glass-border)' }}
            title="Close settings"
            aria-label="Close settings"
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--text)';
              e.currentTarget.style.background = 'var(--bg-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--text-muted)';
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto px-6 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className="flex min-h-10 items-center gap-2 rounded-xl px-3.5 text-[13px] font-semibold transition-all duration-150"
                style={{
                  background: active ? 'var(--accent-dim)' : 'transparent',
                  border: `1px solid ${active ? 'var(--accent)' : 'var(--glass-border)'}`,
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === 'general' && (
            <div className="space-y-4 fade-in">
              <div className="setting-row-soft p-4">
                <label className="mb-2 block text-[13px] font-semibold" style={{ color: 'var(--text-secondary)' }}>Display name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="h-[46px] w-full rounded-xl px-3 text-sm outline-none input-focus"
                  style={{ background: 'var(--bg-base)', border: '1px solid var(--border)', color: 'var(--text)' }}
                />
              </div>
              <div className="setting-row-soft p-4">
                <label className="mb-2 block text-[13px] font-semibold" style={{ color: 'var(--text-secondary)' }}>Email</label>
                <input
                  type="text"
                  value={user?.email || ''}
                  readOnly
                  className="h-[46px] w-full cursor-not-allowed rounded-xl px-3 text-sm opacity-60 outline-none"
                  style={{ background: 'var(--bg-base)', border: '1px solid var(--border)', color: 'var(--text)' }}
                />
              </div>
              <button
                onClick={handleSave}
                className="inline-flex h-11 items-center gap-2 rounded-xl px-4 text-[13px] font-semibold text-white transition-all duration-150"
                style={{ background: 'var(--accent-gradient)', boxShadow: 'var(--shadow-accent)' }}
              >
                {saved ? <Check size={16} /> : <Sparkles size={16} />}
                {saved ? 'Saved' : 'Save changes'}
              </button>
            </div>
          )}

          {tab === 'appearance' && (
            <div className="space-y-4 fade-in">
              <SettingToggle
                icon={theme === 'dark' ? Sparkles : Palette}
                title="Dark mode"
                description="Switch between deep focus and light workspace themes."
                value={theme === 'dark'}
                onChange={toggleTheme}
              />
              <SettingToggle
                icon={SlidersHorizontal}
                title="Interface motion"
                description="Use smooth transitions for panels, messages and the composer."
                value={settings.animations}
                onChange={(value) => updateSettings({ animations: value })}
              />
              <div className="setting-row-soft p-4">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>
                    <Type size={18} />
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold" style={{ color: 'var(--text)' }}>Message text size</p>
                    <p className="text-[12px]" style={{ color: 'var(--text-muted)' }}>Choose the reading scale for chat responses.</p>
                  </div>
                </div>
                <Segmented
                  value={settings.fontSize}
                  onChange={(value) => updateSettings({ fontSize: value })}
                  options={[
                    { value: 'small', label: 'Small' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'large', label: 'Large' },
                  ]}
                />
              </div>
              <div className="setting-row-soft p-4">
                <p className="mb-3 text-[14px] font-semibold" style={{ color: 'var(--text)' }}>Accent color</p>
                <div className="grid grid-cols-5 gap-2">
                  {ACCENTS.map((accent) => {
                    const active = settings.accentColor === accent.id || (settings.accentColor === 'gold' && accent.id === 'amber') || (settings.accentColor === 'purple' && accent.id === 'violet');
                    return (
                      <button
                        key={accent.id}
                        type="button"
                        onClick={() => updateSettings({ accentColor: accent.id })}
                        className="flex h-12 items-center justify-center rounded-xl transition-transform duration-150"
                        style={{
                          background: accent.value,
                          border: active ? '2px solid var(--text)' : '1px solid var(--glass-border)',
                          boxShadow: active ? `0 0 0 4px ${accent.value}30` : 'none',
                        }}
                        title={accent.label}
                        aria-label={`${accent.label} accent`}
                      >
                        {active && <Check size={18} color="#fff" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'ai' && (
            <div className="space-y-4 fade-in">
              <div className="setting-row-soft p-4">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>
                    <WandSparkles size={18} />
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold" style={{ color: 'var(--text)' }}>Response style</p>
                    <p className="text-[12px]" style={{ color: 'var(--text-muted)' }}>Set the default depth for new replies.</p>
                  </div>
                </div>
                <Segmented
                  value={settings.replyMode || 'balanced'}
                  onChange={(value) => updateSettings({ replyMode: value })}
                  options={[
                    { value: 'concise', label: 'Concise' },
                    { value: 'balanced', label: 'Balanced' },
                    { value: 'deep', label: 'Deep' },
                  ]}
                />
              </div>

              <div className="setting-row-soft p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[14px] font-semibold" style={{ color: 'var(--text)' }}>Creativity</p>
                    <p className="text-[12px]" style={{ color: 'var(--text-muted)' }}>Higher values make replies more exploratory.</p>
                  </div>
                  <span className="rounded-lg px-2 py-1 text-[12px] font-semibold" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>
                    {Number(settings.temperature ?? 0.8).toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="1.2"
                  step="0.1"
                  value={settings.temperature ?? 0.8}
                  onChange={(e) => updateSettings({ temperature: Number(e.target.value) })}
                  className="w-full"
                  style={{ accentColor: 'var(--accent)' }}
                />
              </div>

              <div className="setting-row-soft p-4">
                <p className="mb-3 text-[14px] font-semibold" style={{ color: 'var(--text)' }}>Answer length</p>
                <Segmented
                  value={settings.maxTokens}
                  onChange={(value) => updateSettings({ maxTokens: value })}
                  options={[
                    { value: 2048, label: 'Tight' },
                    { value: 4096, label: 'Standard' },
                    { value: 8192, label: 'Extended' },
                  ]}
                />
              </div>

              <SettingToggle
                icon={Sparkles}
                title="Auto-title chats"
                description="Name each chat from your first message."
                value={settings.autoTitle}
                onChange={(value) => updateSettings({ autoTitle: value })}
              />
              <SettingToggle
                icon={Clock3}
                title="Message timestamps"
                description="Show compact time labels in the conversation."
                value={settings.showTimestamps}
                onChange={(value) => updateSettings({ showTimestamps: value })}
              />

              <div className="setting-row-soft p-4">
                <label className="mb-2 block text-[14px] font-semibold" style={{ color: 'var(--text)' }}>Custom instructions</label>
                <textarea
                  value={settings.systemPrompt || ''}
                  onChange={(e) => updateSettings({ systemPrompt: e.target.value })}
                  placeholder="Example: prefer crisp answers with concrete next steps."
                  rows={4}
                  className="w-full resize-none rounded-xl px-3 py-3 text-sm outline-none input-focus"
                  style={{ background: 'var(--bg-base)', border: '1px solid var(--border)', color: 'var(--text)' }}
                />
              </div>
            </div>
          )}

          {tab === 'data' && (
            <div className="space-y-4 fade-in">
              <SettingToggle
                icon={Shield}
                title="Save history"
                description="Keep chats in this browser between sessions."
                value={settings.saveHistory}
                onChange={(value) => updateSettings({ saveHistory: value })}
              />
              <div className="setting-row-soft p-4">
                <p className="text-[14px] font-semibold" style={{ color: 'var(--text)' }}>Export data</p>
                <p className="mt-1 text-[12px]" style={{ color: 'var(--text-muted)' }}>Download chats, preferences and profile metadata as JSON.</p>
                <button
                  onClick={handleExport}
                  className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl px-3 text-[13px] font-semibold transition-all duration-150"
                  style={{ border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--bg-hover)';
                    e.currentTarget.style.color = 'var(--text)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }}
                >
                  <Download size={15} />
                  Export
                </button>
              </div>
              <div className="rounded-2xl p-4" style={{ background: 'var(--danger-dim)', border: '1px solid rgba(239,68,68,0.16)' }}>
                <p className="text-[14px] font-semibold" style={{ color: '#FCA5A5' }}>Delete all conversations</p>
                <p className="mt-1 text-[12px]" style={{ color: 'rgba(252,165,165,0.68)' }}>This clears every chat in the current workspace.</p>
                {!confirmClear ? (
                  <button
                    onClick={() => setConfirmClear(true)}
                    className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl px-3 text-[13px] font-semibold transition-all duration-150"
                    style={{ border: '1px solid rgba(239,68,68,0.24)', color: '#FCA5A5' }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                  >
                    <Trash2 size={15} />
                    Clear all
                  </button>
                ) : (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        clearAllChats();
                        setConfirmClear(false);
                      }}
                      className="h-10 rounded-xl bg-red-500 px-3 text-[13px] font-semibold text-white transition-all duration-150 hover:bg-red-600"
                    >
                      Confirm delete
                    </button>
                    <button
                      onClick={() => setConfirmClear(false)}
                      className="h-10 rounded-xl px-3 text-[13px] font-semibold transition-all duration-150"
                      style={{ border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'shortcuts' && (
            <div className="space-y-3 fade-in">
              {SHORTCUTS.map((shortcut) => (
                <div key={shortcut.action} className="setting-row">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>
                      <Keyboard size={18} />
                    </div>
                    <p className="text-[14px] font-semibold" style={{ color: 'var(--text)' }}>{shortcut.action}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {shortcut.keys.map((key) => (
                      <span key={key} className="shortcut-key">{key}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'about' && (
            <div className="fade-in py-8 text-center">
              <div className="glass-panel mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl">
                <Info size={22} style={{ color: 'var(--accent)' }} />
              </div>
              <h3 className="text-[18px] font-semibold" style={{ color: 'var(--text)' }}>Lumina v1.0</h3>
              <p className="mt-2 text-[13px]" style={{ color: 'var(--text-muted)' }}>Powered by Google Gemini, React, Vite and Framer Motion.</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 px-6 py-4" style={{ borderTop: '1px solid var(--border)' }}>
          <button
            onClick={() => {
              logout();
              onClose();
            }}
            className="flex h-10 items-center gap-2 rounded-xl px-3 text-[13px] font-semibold transition-colors duration-150"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#FCA5A5';
              e.currentTarget.style.background = 'var(--danger-dim)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--text-muted)';
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <LogOut size={15} />
            Log out
          </button>
          <button
            onClick={onClose}
            className="h-10 rounded-xl px-4 text-[13px] font-semibold transition-all duration-150"
            style={{ border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--bg-hover)';
              e.currentTarget.style.color = 'var(--text)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }}
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default SettingsModal;
