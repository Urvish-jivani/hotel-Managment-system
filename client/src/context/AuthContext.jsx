import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize from localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem('hotel_auth_token');
    const savedUser = localStorage.getItem('hotel_auth_user');

    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('hotel_auth_token');
        localStorage.removeItem('hotel_auth_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        const { token, user } = res.data;
        setToken(token);
        setUser(user);
        localStorage.setItem('hotel_auth_token', token);
        localStorage.setItem('hotel_auth_user', JSON.stringify(user));
        return { success: true, user };
      }
      return { success: false, message: res.data.message };
    } catch (error) {
      const msg = error.response?.data?.message || error.message || 'Login failed';
      return { success: false, message: msg };
    }
  };

  const register = async (userData) => {
    try {
      const res = await api.post('/auth/register', userData);
      if (res.data.success) {
        const { token, user } = res.data;
        setToken(token);
        setUser(user);
        localStorage.setItem('hotel_auth_token', token);
        localStorage.setItem('hotel_auth_user', JSON.stringify(user));
        return { success: true, user };
      }
      return { success: false, message: res.data.message };
    } catch (error) {
      const msg = error.response?.data?.message || error.message || 'Registration failed';
      return { success: false, message: msg };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('hotel_auth_token');
    localStorage.removeItem('hotel_auth_user');
  };

  // Quick 1-click demo login presets using registered accounts
  const quickDemoLogin = async (roleOrEmail) => {
    // If an email address is provided directly
    if (roleOrEmail && roleOrEmail.includes('@')) {
      return await login(roleOrEmail, 'admin123');
    }

    try {
      const res = await api.get('/auth/demo-accounts');
      if (res.data.success && res.data.data?.[roleOrEmail]) {
        const targetEmail = res.data.data[roleOrEmail].email;
        return await login(targetEmail, 'admin123');
      }
    } catch (e) {
      console.warn('Could not fetch registered demo accounts:', e);
    }

    // Dynamic fallbacks
    const fallbackPresets = {
      superadmin: 'superadmin@hotel.com',
      admin: 'meetpatel@gmail.com',
      staff: 'pritshah@gmail.com',
      customer: 'urvish@gmail.com'
    };
    const email = fallbackPresets[roleOrEmail] || `${roleOrEmail}@hotel.com`;
    return await login(email, 'admin123');
  };

  const updateUserProfile = (updatedData) => {
    setUser(prev => {
      const updated = { ...prev, ...updatedData };
      localStorage.setItem('hotel_auth_user', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        quickDemoLogin,
        updateUserProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
