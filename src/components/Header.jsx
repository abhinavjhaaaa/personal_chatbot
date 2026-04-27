import React from 'react';
import { Menu, Sun, Moon } from 'lucide-react';
import { useChat } from '../context/ChatContext.jsx';

const Header = ({ onMenuToggle }) => {
  const { theme, toggleTheme } = useChat();

  return (
    <header className="flex items-center justify-between h-12 px-4" style={{ borderBottom: '1px solid var(--border)' }}>
      <button onClick={onMenuToggle} className="p-1.5 rounded-md md:hidden transition-colors" style={{ color: 'var(--text-muted)' }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
        <Menu size={18} />
      </button>

      <div className="flex-1" />

      <button onClick={toggleTheme} className="p-1.5 rounded-md transition-colors" style={{ color: 'var(--text-muted)' }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>
    </header>
  );
};

export default Header;
