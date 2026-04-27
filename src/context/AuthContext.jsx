import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check both storages for persisted session
    const savedUser = localStorage.getItem('lumina_user') || sessionStorage.getItem('lumina_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error("Failed to parse user session", e);
        localStorage.removeItem('lumina_user');
        sessionStorage.removeItem('lumina_user');
      }
    }
    setLoading(false);
  }, []);

  const persistUser = (userData, remember = true) => {
    const json = JSON.stringify(userData);
    if (remember) {
      localStorage.setItem('lumina_user', json);
      sessionStorage.removeItem('lumina_user');
    } else {
      sessionStorage.setItem('lumina_user', json);
      localStorage.removeItem('lumina_user');
    }
  };

  const login = (email, password, remember = true) => {
    if (!email || !email.trim()) {
      return { success: false, error: 'Email is required.' };
    }
    if (!EMAIL_REGEX.test(email)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    if (!password || password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }

    const mockUser = {
      id: 'user_' + Date.now(),
      name: email.split('@')[0],
      email: email,
      avatar: null,
      provider: 'email',
      joinedAt: new Date().toISOString(),
    };
    setUser(mockUser);
    persistUser(mockUser, remember);
    return { success: true };
  };

  const signup = (name, email, password, confirmPassword) => {
    if (!name || !name.trim()) {
      return { success: false, error: 'Name is required.' };
    }
    if (name.trim().length < 2) {
      return { success: false, error: 'Name must be at least 2 characters.' };
    }
    if (!email || !email.trim()) {
      return { success: false, error: 'Email is required.' };
    }
    if (!EMAIL_REGEX.test(email)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    if (!password || password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }
    if (password !== confirmPassword) {
      return { success: false, error: 'Passwords do not match.' };
    }

    const mockUser = {
      id: 'user_' + Date.now(),
      name: name.trim(),
      email: email.trim(),
      avatar: null,
      provider: 'email',
      joinedAt: new Date().toISOString(),
    };
    setUser(mockUser);
    persistUser(mockUser, true);
    return { success: true };
  };

  const loginWithProvider = (providerName) => {
    const mockUser = {
      id: 'user_' + Date.now(),
      name: providerName + ' User',
      email: providerName.toLowerCase() + '_user@example.com',
      avatar: null,
      provider: providerName.toLowerCase(),
      joinedAt: new Date().toISOString(),
    };
    setUser(mockUser);
    persistUser(mockUser, true);
    return { success: true };
  };

  const forgotPassword = (email) => {
    if (!email || !EMAIL_REGEX.test(email)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    return { success: true, message: 'Password reset link sent to ' + email };
  };

  const loginAsGuest = () => {
    const mockUser = {
      id: 'guest_' + Date.now(),
      name: 'Guest User',
      email: 'guest@lumina.local',
      avatar: null,
      provider: 'guest',
      joinedAt: new Date().toISOString(),
    };
    setUser(mockUser);
    persistUser(mockUser, false); // Do not remember guest sessions across restarts unless in sessionStorage
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('lumina_user');
    sessionStorage.removeItem('lumina_user');
  };

  const updateProfile = (updates) => {
    const newUser = { ...user, ...updates };
    setUser(newUser);
    persistUser(newUser, true);
  };

  const updatePassword = (oldPassword, newPassword) => {
    if (!oldPassword || oldPassword.length < 6) {
      return { success: false, error: 'Current password is invalid.' };
    }
    if (!newPassword || newPassword.length < 6) {
      return { success: false, error: 'New password must be at least 6 characters.' };
    }
    return { success: true, message: 'Password updated successfully.' };
  };

  return (
    <AuthContext.Provider value={{ 
      user, login, signup, logout, updateProfile, loading,
      loginWithProvider, forgotPassword, updatePassword, loginAsGuest
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
