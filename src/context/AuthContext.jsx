import React, { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, logout as apiLogout, getMe, register as apiRegister } from '../api/authApi';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('mentijee_user');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      const authHeader = localStorage.getItem('mentijee_auth_header');
      if (authHeader) {
        try {
          const userData = await getMe();
          if (userData && userData.email) {
            setUser(userData);
            localStorage.setItem('mentijee_user', JSON.stringify(userData));
          }
        } catch (err) {
          // If expired or invalid, clear credentials
          if (err.response?.status === 401) {
            localStorage.removeItem('mentijee_auth_header');
            localStorage.removeItem('mentijee_user');
            setUser(null);
          }
        }
      }
      setLoading(false);
    };

    verifyAuth();
  }, []);

  const login = async (email, password) => {
    const res = await apiLogin(email, password);
    if (res && res.status === 'success') {
      setUser(res);
      // Also sync student name and email in localStorage for contest practice
      if (res.name) localStorage.setItem('mentijee_student_name', res.name);
      if (res.email) localStorage.setItem('mentijee_student_email', res.email);
      return { success: true, user: res };
    }
    return { success: false, message: res?.message || 'Login failed' };
  };

  const register = async (userData) => {
    const res = await apiRegister(userData);
    return res;
  };

  const logout = async () => {
    await apiLogout();
    setUser(null);
  };

  const isAdmin = Boolean(
    user && (user.role === 'ADMIN' || user.role === 'ROLE_ADMIN')
  );

  const isStudent = Boolean(
    user && (user.role === 'STUDENT' || user.role === 'ROLE_STUDENT' || user.role === 'USER')
  );

  return (
    <AuthContext.Provider value={{ user, isAdmin, isStudent, loading, login, register, logout }}>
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
