import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('sms_token');
    const storedUser = localStorage.getItem('sms_user');
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const res = await authAPI.login({ username, password });
    if (res?.success) {
      localStorage.setItem('sms_token', res.token);
      localStorage.setItem('sms_user', JSON.stringify(res.user));
      setUser(res.user);
    }
    return res;
  };

  const register = async (data) => {
    const res = await authAPI.register(data);
    if (res?.success) {
      localStorage.setItem('sms_token', res.token);
      localStorage.setItem('sms_user', JSON.stringify(res.user));
      setUser(res.user);
    }
    return res;
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
