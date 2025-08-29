import React, { createContext, useContext, useState, ReactNode } from 'react';
import { AuthUser, LoginRequest, RegisterRequest, Role } from '../types';

interface AuthContextType {
  user: AuthUser | null;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (userData: RegisterRequest) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(false);

  // Mock login - immediately log in with a mock user
  const login = async (credentials: LoginRequest) => {
    // Simulate a brief loading state
    setLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Create a mock user based on email (for demo purposes)
    const mockUser: AuthUser = {
      id: '1',
      email: credentials.email,
      firstName: 'Demo',
      lastName: 'User',
      role: Role.SUPERVISOR,
      token: 'mock-jwt-token-' + Date.now(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    setUser(mockUser);
    setLoading(false);
  };

  // Mock register - same as login for demo
  const register = async (userData: RegisterRequest) => {
    // Simulate a brief loading state
    setLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Create a mock user
    const mockUser: AuthUser = {
      id: '1',
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      role: Role.SUPERVISOR,
      token: 'mock-jwt-token-' + Date.now(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    setUser(mockUser);
    setLoading(false);
  };

  const logout = () => {
    setUser(null);
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};