import React, { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface User {
  id: string;
  email: string;
  user_metadata?: any;
}

interface AuthContextType {
  user: User | null;
  profile: any | null;
  loading: boolean;
  isAdmin: boolean;
  isStudent: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<{error: any}>;
  signUpWithEmail: (email: string, password: string, name: string) => Promise<{error: any}>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  isAdmin: false,
  isStudent: false,
  signInWithGoogle: async () => {},
  signInWithEmail: async () => ({ error: null }),
  signUpWithEmail: async () => ({ error: null }),
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local storage for mock session
    const savedSession = localStorage.getItem('mock_session');
    if (savedSession) {
      const sessionData = JSON.parse(savedSession);
      setUser(sessionData.user);
      setProfile(sessionData.profile);
    }
    setLoading(false);
  }, []);

  const saveMockSession = (newUser: User, newProfile: any) => {
    setUser(newUser);
    setProfile(newProfile);
    localStorage.setItem('mock_session', JSON.stringify({ user: newUser, profile: newProfile }));
  };

  const clearMockSession = () => {
    setUser(null);
    setProfile(null);
    localStorage.removeItem('mock_session');
  };

  const signInWithGoogle = async () => {
    // Mock Admin Login
    const adminUser = { id: 'admin-1', email: 'paulinosantos.angola@gmail.com', user_metadata: { full_name: 'Paulino Santos' } };
    const adminProfile = { id: 'admin-1', email: 'paulinosantos.angola@gmail.com', role: 'admin', status: 'Ativo' };
    saveMockSession(adminUser, adminProfile);
    toast.success("Login com sucesso (Mock Admin Mode)");
  };

  const signInWithEmail = async (email: string, password: string) => {
    // Mock login logic
    if (email === 'paulinosantos.angola@gmail.com') {
      const adminUser = { id: 'admin-1', email, user_metadata: { full_name: 'Paulino Santos' } };
      const adminProfile = { id: 'admin-1', email, role: 'admin', status: 'Ativo' };
      saveMockSession(adminUser, adminProfile);
    } else {
      const studentUser = { id: 'student-1', email, user_metadata: { full_name: email.split('@')[0] } };
      const studentProfile = { id: 'student-1', email, role: 'student', status: 'Ativo', plan: 'Basic' };
      saveMockSession(studentUser, studentProfile);
    }
    return { error: null };
  };

  const signUpWithEmail = async (email: string, password: string, name: string) => {
    const studentUser = { id: 'student-1', email, user_metadata: { full_name: name } };
    const studentProfile = { id: 'student-1', email, role: 'student', status: 'Pendente', plan: 'Basic' };
    saveMockSession(studentUser, studentProfile);
    return { error: null };
  };

  const signOut = async () => {
    clearMockSession();
  };

  const value = {
    user,
    profile,
    loading,
    isAdmin: profile?.role === 'admin' || user?.email?.toLowerCase() === 'paulinosantos.angola@gmail.com',
    isStudent: profile?.role === 'student' && user?.email?.toLowerCase() !== 'paulinosantos.angola@gmail.com',
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
