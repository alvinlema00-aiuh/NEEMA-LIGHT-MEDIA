import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, BOOTSTRAPPED_SUPER_ADMIN_EMAIL, db } from '../lib/firebase';
import type { Administrator, AdminRole } from '../types/media';

interface AuthContextValue {
  user: User | null;
  adminProfile: Administrator | null;
  role: AdminRole | null;
  isStaff: boolean;
  loading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<Administrator | null>(null);
  const [role, setRole] = useState<AdminRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthError(null);

      if (!currentUser) {
        setAdminProfile(null);
        setRole(null);
        setLoading(false);
        return;
      }

      try {
        // Check administrator registry doc
        const adminSnap = await getDoc(doc(db, 'administrators', currentUser.uid));
        if (adminSnap.exists()) {
          const data = adminSnap.data() as Administrator;
          if (data.active) {
            setAdminProfile(data);
            setRole(data.role);
            setLoading(false);
            return;
          }
        }

        // Check bootstrapped Super Admin identity
        if (
          currentUser.emailVerified &&
          currentUser.email?.toLowerCase() === BOOTSTRAPPED_SUPER_ADMIN_EMAIL.toLowerCase()
        ) {
          const bootstrapAdmin: Administrator = {
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName || 'Super Admin',
            role: 'super_admin',
            active: true,
          };
          setAdminProfile(bootstrapAdmin);
          setRole('super_admin');
        } else {
          setAdminProfile(null);
          setRole(null);
        }
      } catch (err) {
        console.warn('Role verification notice:', err);
        if (
          currentUser.emailVerified &&
          currentUser.email?.toLowerCase() === BOOTSTRAPPED_SUPER_ADMIN_EMAIL.toLowerCase()
        ) {
          setAdminProfile({
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName || 'Super Admin',
            role: 'super_admin',
            active: true,
          });
          setRole('super_admin');
        } else {
          setAdminProfile(null);
          setRole(null);
        }
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Authentication failed';
      setAuthError(message);
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        adminProfile,
        role,
        isStaff: Boolean(role),
        loading,
        authError,
        signInWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
