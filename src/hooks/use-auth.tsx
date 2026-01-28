'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, signInWithEmailAndPassword, signOut, onAuthStateChanged, createUserWithEmailAndPassword as createUser } from 'firebase/auth';
import { doc, getDoc, collection, query, where, getDocs, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';
import { useAuth as useFirebaseAuth, useFirestore } from '@/firebase';
import { UserProfile } from '@/lib/types';
import { useToast } from './use-toast';
import { firebaseConfig } from '@/firebase/config';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<any>;
  logout: () => Promise<any>;
  createUserWithRole: (email: string, pass: string, role: 'admin' | 'superadmin') => Promise<any>;
  isLocalMode: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  
  const auth = useFirebaseAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();

  const isLocalMode = firebaseConfig.apiKey.startsWith('AIzaSyB-a_');

  useEffect(() => {
    setLoading(true);
    if (isLocalMode) {
      // Mock user for local development without Firebase
      setUser({ uid: 'local_superadmin' } as User);
      setUserProfile({
        id: 'local_superadmin',
        uid: 'local_superadmin',
        email: 'superadmin@local.dev',
        role: 'superadmin',
        createdAt: Timestamp.now(),
      });
      setLoading(false);
      console.log("Running in local auth mode.");
      return;
    }
    
    if (!auth || !firestore) return;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        const userDocRef = doc(firestore, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setUserProfile({ id: userDoc.id, ...userDoc.data() } as UserProfile);
        } else {
            setUserProfile(null);
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth, firestore, isLocalMode]);

  const login = (email: string, pass: string) => {
    if (isLocalMode || !auth) {
      toast({ title: "Mode Lokal", description: "Login tidak diperlukan dalam mode lokal." });
      router.push('/admin/dashboard');
      return Promise.resolve();
    }
    return signInWithEmailAndPassword(auth, email, pass);
  };

  const logout = () => {
    if (isLocalMode || !auth) {
      toast({ title: "Mode Lokal", description: "Logout tidak tersedia dalam mode lokal." });
      return Promise.resolve();
    }
    return signOut(auth);
  };

  const createUserWithRole = async (email: string, pass: string, role: 'admin' | 'superadmin') => {
      if (isLocalMode || !auth || !firestore) {
        toast({ variant: "default", title: "Mode Lokal", description: "Manajemen user tidak tersedia di mode lokal." });
        return Promise.resolve();
      }

      try {
          const userCredential = await createUser(auth, email, pass);
          const newUser = userCredential.user;

          const userDocRef = doc(firestore, 'users', newUser.uid);
          await setDoc(userDocRef, {
              uid: newUser.uid,
              email: newUser.email,
              role: role,
              createdAt: serverTimestamp()
          });

          return userCredential;
      } catch (error: any) {
          console.error("Error creating user: ", error);
          toast({
              variant: "destructive",
              title: "Gagal Membuat Pengguna",
              description: error.message || "Terjadi kesalahan saat membuat pengguna baru."
          });
          throw error;
      }
  }

  const value = { user, userProfile, loading, login, logout, createUserWithRole, isLocalMode };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
