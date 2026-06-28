import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('isDarkMode');
    return saved !== 'false'; // Default to true (dark mode)
  });

  // Apply theme class and dark/light mode class to document element
  const applyTheme = useCallback((themeName, darkState) => {
    const validThemes = ['theme-violet', 'theme-emerald', 'theme-amber', 'theme-cyan'];
    const activeTheme = themeName ? `theme-${themeName}` : 'theme-violet';
    
    // Remove other color theme classes
    validThemes.forEach(t => {
      document.documentElement.classList.remove(t);
    });
    
    // Add current color theme class
    document.documentElement.classList.add(activeTheme);

    // Handle light/dark mode override class
    if (darkState) {
      document.documentElement.classList.remove('theme-light');
    } else {
      document.documentElement.classList.add('theme-light');
    }
  }, []);

  // Update theme when user or dark mode state changes
  useEffect(() => {
    if (user) {
      applyTheme(user.themeColor, isDarkMode);
    } else {
      applyTheme('violet', isDarkMode);
    }
  }, [user, isDarkMode, applyTheme]);

  // Restore session on load
  useEffect(() => {
    const checkLoggedIn = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          api.setToken(token);
          const profile = await api.getProfile();
          setUser(profile);
        } catch (error) {
          console.error('Session expired or invalid token:', error);
          localStorage.removeItem('token');
          api.setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkLoggedIn();
  }, []);

  // Login handler
  const login = async (email, password) => {
    const userData = await api.login({ email, password });
    localStorage.setItem('token', userData.token);
    api.setToken(userData.token);
    
    const { token, ...profileInfo } = userData;
    setUser(profileInfo);
    return profileInfo;
  };

  // Register handler
  const register = async (name, email, password) => {
    const userData = await api.register({ name, email, password });
    localStorage.setItem('token', userData.token);
    api.setToken(userData.token);
    
    const { token, ...profileInfo } = userData;
    setUser(profileInfo);
    return profileInfo;
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('token');
    api.setToken(null);
    setUser(null);
  };

  // Update profile handler
  const updateProfile = async (profileData) => {
    const updatedUserData = await api.updateProfile(profileData);
    
    if (updatedUserData.token) {
      localStorage.setItem('token', updatedUserData.token);
      api.setToken(updatedUserData.token);
    }

    const { token, ...profileInfo } = updatedUserData;
    setUser(profileInfo);
    return profileInfo;
  };

  // Toggle color mode handler
  const toggleColorMode = () => {
    setIsDarkMode(prev => {
      const newVal = !prev;
      localStorage.setItem('isDarkMode', String(newVal));
      return newVal;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDarkMode,
        login,
        register,
        logout,
        updateProfile,
        toggleColorMode
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
