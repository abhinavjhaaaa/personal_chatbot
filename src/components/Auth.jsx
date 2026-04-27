import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, ArrowRight, Eye, EyeOff, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, signup, loginAsGuest } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    const result = isLogin
      ? login(email, password, true)
      : signup(name, email, password, confirmPassword);
    if (!result.success) setError(result.error);
    setIsSubmitting(false);
  };

  const handleGuest = async () => {
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 400));
    loginAsGuest();
    setIsSubmitting(false);
  };

  const switchMode = () => {
    setIsLogin((value) => !value);
    setError('');
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="auth-screen flex h-full w-full items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="auth-shell w-full max-w-[460px]"
      >
        <div className="mb-7 text-center">
          <div className="auth-brand-mark mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl">
            <Sparkles size={25} style={{ color: 'var(--accent)' }} />
          </div>
          <h1 className="text-[30px] font-semibold tracking-tight sm:text-[34px]" style={{ color: 'var(--text)' }}>
            {isLogin ? 'Sign in to Lumina' : 'Create your Lumina account'}
          </h1>
          <p className="mx-auto mt-2 max-w-[320px] text-[14px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {isLogin ? 'Your polished AI workspace is ready.' : 'Start with a workspace that feels fast, focused and personal.'}
          </p>
        </div>

        <div className="auth-panel rounded-[24px] p-6 sm:p-7">
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -4 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -4 }}
                className="mb-5 flex items-center gap-2.5 rounded-xl px-3.5 py-3 text-[13px] font-medium"
                style={{ background: 'var(--danger-dim)', border: '1px solid rgba(239,68,68,0.16)', color: '#FCA5A5' }}
              >
                <AlertCircle size={16} className="shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  key="name-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className="mb-2 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Name
                  </label>
                  <div className="auth-field">
                    <User className="auth-field-icon" size={17} />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="auth-input input-focus text-sm"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="mb-2 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                Email
              </label>
              <div className="auth-field">
                <Mail className="auth-field-icon" size={17} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="auth-input input-focus text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                Password
              </label>
              <div className="auth-field">
                <Lock className="auth-field-icon" size={17} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="auth-input auth-input--action input-focus text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="auth-field-eye"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  key="confirm-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className="mb-2 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Confirm password
                  </label>
                  <div className="auth-field">
                    <Lock className="auth-field-icon" size={17} />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm your password"
                      className="auth-input input-focus text-sm"
                    />
                  </div>
                  {confirmPassword && password !== confirmPassword && (
                    <p className="mt-1.5 text-[12px] font-medium" style={{ color: 'var(--danger)' }}>
                      Passwords do not match
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-3 flex h-[52px] w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white shadow-lg transition-all duration-200 disabled:opacity-50"
              style={{ background: 'var(--accent-gradient)', boxShadow: 'var(--shadow-accent)' }}
            >
              {isSubmitting ? (
                <motion.div
                  className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}
                />
              ) : (
                <>
                  {isLogin ? 'Sign in' : 'Create account'}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1" style={{ background: 'var(--border)' }} />
            <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
              or
            </span>
            <div className="h-px flex-1" style={{ background: 'var(--border)' }} />
          </div>

          <button
            onClick={handleGuest}
            disabled={isSubmitting}
            className="flex h-[46px] w-full items-center justify-center rounded-xl text-sm font-medium transition-all duration-200 disabled:opacity-50"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--bg-hover)';
              e.currentTarget.style.color = 'var(--text)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }}
          >
            Continue as guest
          </button>
        </div>

        <p className="mt-5 text-center text-[13px]" style={{ color: 'var(--text-muted)' }}>
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button
            onClick={switchMode}
            className="font-semibold transition-colors duration-150"
            style={{ color: 'var(--accent)' }}
          >
            {isLogin ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </motion.div>
    </div>
  );
};

export default Auth;
