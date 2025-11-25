import {
    getUserData,
    loginUser,
    onAuthChange,
    registerUser,
    signOut,
    subscribeToUser,
    unsubscribeFromUser
} from '@/services/firebase-service';
import { UserData } from '@/types';
import { User } from 'firebase/auth';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

interface AuthContextType {
  user: User | null;
  userData: UserData | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  subscribe: (targetHash: string) => Promise<{ success: boolean; message: string }>;
  unsubscribe: (targetHash: string) => Promise<{ success: boolean; message: string }>;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        // Si hay usuario, buscamos sus datos extras (hash, suscripciones)
        const data = await getUserData(firebaseUser.uid);
        setUserData(data);
      } else {
        setUserData(null);
      }
      
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const data = await loginUser(email, password);
      setUserData(data);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const data = await registerUser(email, password);
      setUserData(data);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await signOut();
      setUser(null);
      setUserData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const subscribe = async (targetHash: string) => {
    if (!user) {
      return { success: false, message: 'No autenticado' };
    }
    const result = await subscribeToUser(user.uid, targetHash);
    if (result.success) {
      await refreshUserData();
    }
    return result;
  };

  const unsubscribe = async (targetHash: string) => {
    if (!user) {
      return { success: false, message: 'No autenticado' };
    }
    const result = await unsubscribeFromUser(user.uid, targetHash);
    if (result.success) {
      await refreshUserData();
    }
    return result;
  };

  const refreshUserData = async () => {
    if (user) {
      const data = await getUserData(user.uid);
      setUserData(data);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userData,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        subscribe,
        unsubscribe,
        refreshUserData
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}