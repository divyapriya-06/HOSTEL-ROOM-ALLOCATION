import React, { createContext, useState, useEffect, useContext } from 'react';
import api from './api';

type UserData = {
  uid: string | null;
  name: string | null;
  email: string | null;
  role: string | null;
  hostelName?: string | null;
  roomNumber?: string | null;
  floor?: string | null;
  rollNo?: string | null;
};

type AuthContextType = {
  user: UserData;
  setUser: (userData: UserData) => void;
  login: (email: string, pass: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
};

const defaultUser: UserData = {
  uid: null,
  name: null,
  email: null,
  role: null,
  hostelName: null,
  roomNumber: null,
  floor: null,
  rollNo: null,
};

const AuthContext = createContext<AuthContextType>({
  user: defaultUser,
  setUser: () => {},
  login: async () => {},
  register: async () => {},
  logout: () => {},
  isAuthenticated: false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUserState] = useState<UserData>(defaultUser);

  const setUser = (userData: UserData) => {
    setUserState(userData);
  };

  const login = async (email: string, pass: string) => {
    try {
      const res = await api.post('/auth/login', { email, password: pass });
      setUserState(res.data.user);
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Login failed');
    }
  };

  const register = async (data: any) => {
    try {
      await api.post('/auth/register', data);
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Registration failed');
    }
  };

  const logout = () => {
    setUserState(defaultUser);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, logout, isAuthenticated: user.uid !== null }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
