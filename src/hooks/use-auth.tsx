'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, signInWithEmailAndPassword, signOut, onAuthStateChanged, createUserWithEmailAndPassword as createUser } from 'firebase/auth';
import { doc, getDoc, collection, query, where, getDocs, serverTimestamp, setDoc } from 'firebase/firestore';
import { useAuth as useFirebaseAuth, useFirestore } from '@/firebase';
import { UserProfile } from '@/lib/types';
import { useToast } from './use-toast';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<any>;
  logout: () => Promise<any>;
  createUserWithRole: (email: string, pass: string, role: 'admin' | 'superadmin') => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  
  const auth = useFirebaseAuth();
  const firestore = useFirestore();
  const { toast } = useToast();

  useEffect(() => {
    if (!auth || !firestore) return;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        const userDocRef = doc(firestore, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setUserProfile({ id: userDoc.id, ...userDoc.data() } as UserProfile);
        } else {
            // This case might happen if user is created in Auth but not in Firestore
            // For now, we'll just not set a profile
            setUserProfile(null);
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth, firestore]);

  const login = (email: string, pass: string) => {
    if (!auth) return Promise.reject("Auth not initialized");
    return signInWithEmailAndPassword(auth, email, pass);
  };

  const logout = () => {
    if (!auth) return Promise.reject("Auth not initialized");
    return signOut(auth);
  };

  const createUserWithRole = async (email: string, pass: string, role: 'admin' | 'superadmin') => {
      if (!auth || !firestore) return Promise.reject("Firebase not initialized");

      // This part is tricky on the client side because you can't create a user
      // and immediately have them available for role assignment without elevated privileges
      // The current flow relies on a superadmin being logged in.
      // Firebase functions would be a more secure way to handle user creation.
      try {
          // This creates the user in Firebase Auth. We can't use the current admin's session for this.
          // This is a simplified, less secure approach for this tool.
          const userCredential = await createUser(auth, email, pass);
          const newUser = userCredential.user;

          // Now create the user profile in Firestore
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

  const value = { user, userProfile, loading, login, logout, createUserWithRole };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
