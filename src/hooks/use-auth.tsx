'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { UserProfile } from '@/lib/types';
import { useToast } from './use-toast';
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
  
  const { toast } = useToast();
  const router = useRouter();
  
  const isLocalMode = !supabase;

  useEffect(() => {
    if (isLocalMode) {
      setUser({ id: 'local-superadmin-id' } as User);
      setUserProfile({
        id: 'local-superadmin-id',
        email: 'superadmin@example.com',
        role: 'superadmin',
        created_at: new Date().toISOString(),
      });
      setLoading(false);
      return;
    }
    
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      if (session?.user) {
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();
        setUserProfile(profile);
      }
      setLoading(false);
    };

    getInitialSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        if (event === 'SIGNED_IN') {
           const { data: profile } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .single();
          setUserProfile(profile);
        }
      } else {
        setUserProfile(null);
      }
       setLoading(false);
    });

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, [isLocalMode]);

  const login = async (email: string, pass: string) => {
    if (isLocalMode) {
      toast({ title: 'Login Lokal', description: 'Anda sudah login sebagai superadmin.' });
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    if (error) throw error;
  };

  const logout = async () => {
    if (isLocalMode) {
      setUser(null);
      setUserProfile(null);
      router.push('/login');
      return;
    }
    await supabase.auth.signOut();
    router.push('/login');
  };

  const createUserWithRole = async (email: string, pass: string, role: 'admin' | 'superadmin') => {
      if (isLocalMode) {
        toast({ variant: 'destructive', title: 'Mode Lokal', description: 'Tidak dapat membuat pengguna dalam mode lokal.' });
        return;
      }
      try {
          const { data, error: signUpError } = await supabase.auth.signUp({
              email: email,
              password: pass,
          });

          if (signUpError) throw signUpError;
          if (!data.user) throw new Error("User not created in auth.");

          const { error: insertError } = await supabase.from('users').insert({
              id: data.user.id,
              email: email,
              role: role,
          });

          if (insertError) throw insertError;
          
          toast({ title: "Pengguna Dibuat", description: "Akun admin baru berhasil dibuat." });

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
