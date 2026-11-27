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

  // Quick 1-click demo login presets for seamless evaluation
  const quickDemoLogin = async (role) => {
    const presets = {
      superadmin: { email: 'superadmin@hotel.com', password: 'admin123' },
      admin: { email: 'admin@hotel.com', password: 'admin123' },
      staff: { email: 'staff@hotel.com', password: 'admin123' },
      customer: { email: 'customer@hotel.com', password: 'admin123' }
    };

    const target = presets[role];
    if (target) {
      return await login(target.email, target.password);
    }
    return { success: false, message: 'Invalid role' };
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
