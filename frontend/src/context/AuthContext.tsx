import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserResponse, UserRole } from '../types/auth';
import { authApi } from '../api/auth';

interface AuthContextType {
  user: UserResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  role: UserRole | null;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
  quickLoginDemo: (role: UserRole) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const DEMO_CREDENTIALS = {
  ADMIN: { email: 'admin@firelens.org', pass: 'adminpassword123', label: 'Chief Disaster Officer (Admin)' },
  NGO: { email: 'ngo@firelens.org', pass: 'ngopassword123', label: 'Wildfire Response Volunteer (NGO)' },
  COMMUNITY: { email: 'community@firelens.org', pass: 'communitypass123', label: 'Village Warden (Community)' },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('firelens_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchCurrentUser = useCallback(async () => {
    const savedToken = localStorage.getItem('firelens_token');
    if (!savedToken) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const userData = await authApi.getMe();
      setUser(userData);
    } catch (err) {
      console.warn('Failed to restore user session', err);
      localStorage.removeItem('firelens_token');
      setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const login = async (email: string, pass: string) => {
    setIsLoading(true);
    try {
      const res = await authApi.login(email, pass);
      localStorage.setItem('firelens_token', res.access_token);
      setToken(res.access_token);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('firelens_token');
    setToken(null);
    setUser(null);
  };

  const quickLoginDemo = async (targetRole: UserRole) => {
    const creds = DEMO_CREDENTIALS[targetRole];
    if (creds) {
      try {
        await login(creds.email, creds.pass);
      } catch {
        // If users not seeded yet, try seeding then login
        try {
          await authApi.seedUsers();
          await login(creds.email, creds.pass);
        } catch (seedErr) {
          console.error('Failed demo login and seeding', seedErr);
          throw seedErr;
        }
      }
    }
  };

  const refreshUser = async () => {
    await fetchCurrentUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        role: (user?.role as UserRole) || null,
        login,
        logout,
        quickLoginDemo,
        refreshUser,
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
