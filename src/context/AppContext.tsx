'use client';

import React, { createContext, useContext, ReactNode, useEffect, useState, useCallback } from 'react';
import { Kampus, Santri, UserProfile, ActivityLog } from '@/lib/types';
import { runPlacementAlgorithm } from '@/lib/placement';
import { useToast } from "@/hooks/use-toast";
import { supabase, isSupabaseConnected } from '@/lib/supabase';
import { initialKampus, initialSantri, initialUsers } from '@/lib/data';

interface AppContextType {
  kampusList: Kampus[];
  santri: Santri[];
  users: UserProfile[];
  logs: ActivityLog[];
  addKampus: (kampus: Omit<Kampus, 'id'>, user: UserProfile) => Promise<void>;
  updateKampus: (kampus: Kampus, user: UserProfile) => Promise<void>;
  deleteKampus: (kampusId: string, user: UserProfile) => Promise<void>;
  addSantri: (santri: Omit<Santri, 'id' | 'campusId' | 'registrationNumber' | 'score'> & { score: number }, user: UserProfile) => Promise<void>;
  bulkAddSantri: (newSantriList: Omit<Santri, 'id'>[], user: UserProfile) => Promise<void>;
  updateSantri: (santri: Santri, user: UserProfile) => Promise<void>;
  deleteSantri: (santriId: string, user: UserProfile) => Promise<void>;
  findSantriByRegNum: (regNum: string) => Santri | undefined;
  runPlacement: (user: UserProfile) => Promise<void>;
  resetPlacement: (user: UserProfile) => Promise<void>;
  loading: boolean;
  isLocalMode: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const [kampusList, setKampusList] = useState<Kampus[]>([]);
  const [santri, setSantri] = useState<Santri[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLocalMode, setIsLocalMode] = useState(!isSupabaseConnected);

  const fetchData = useCallback(async () => {
    setLoading(true);
    if (!isSupabaseConnected) {
      setKampusList(initialKampus);
      setSantri(initialSantri);
      setUsers(initialUsers);
      setLogs([]);
      setLoading(false);
      return;
    }

    try {
      const [kampusRes, santriRes, usersRes, logsRes] = await Promise.all([
        supabase!.from('kampus').select('*').order('name', { ascending: true }),
        supabase!.from('santri').select('*').order('registrationNumber', { ascending: true }),
        supabase!.from('users').select('*').order('created_at', { ascending: false }),
        supabase!.from('activity_logs').select('*').order('timestamp', { ascending: false })
      ]);

      if (kampusRes.error) throw kampusRes.error;
      if (santriRes.error) throw santriRes.error;
      if (usersRes.error) throw usersRes.error;
      if (logsRes.error) throw logsRes.error;

      setKampusList(kampusRes.data || []);
      setSantri(santriRes.data.map(s => ({ ...s, campusId: s.campus_id })) || []);
      setUsers(usersRes.data || []);
      setLogs(logsRes.data || []);

    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Gagal Memuat Data', description: error.message });
      console.error('Data fetching error:', error);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);


  const logActivity = async (action: ActivityLog['action'], entity: ActivityLog['entity'], user: UserProfile, details: Record<string, any> = {}) => {
      if (!isSupabaseConnected) return;
      try {
        const { error } = await supabase!.from('activity_logs').insert({
            action,
            entity,
            admin_email: user.email,
            entity_id: details.entityId,
            details: details.details,
        });
        if (error) throw error;
        // Refetch logs to get the latest
        fetchData();
      } catch (e: any) {
          console.error("Error logging activity: ", e.message);
      }
  };
  
  const addKampus = async (kampusData: Omit<Kampus, 'id'>, user: UserProfile) => {
    if (!isSupabaseConnected) {
      const newKampus = { ...kampusData, id: `local-${Date.now()}`};
      setKampusList(prev => [...prev, newKampus]);
      toast({ title: "Sukses (Lokal)", description: "Kampus berhasil ditambahkan." });
      return;
    }
    try {
        const { data, error } = await supabase!.from('kampus').insert(kampusData).select().single();
        if (error) throw error;
        setKampusList(prev => [...prev, data]);
        await logActivity('create', 'kampus', user, { entityId: data.id, details: { name: data.name } });
        toast({ title: "Sukses", description: "Kampus berhasil ditambahkan." });
    } catch (e: any) {
        console.error("Error adding campus: ", e);
        toast({ variant: "destructive", title: "Error", description: e.message || "Gagal menambahkan kampus." });
    }
  };

  const updateKampus = async (updatedKampus: Kampus, user: UserProfile) => {
    if (!isSupabaseConnected) {
      setKampusList(prev => prev.map(k => k.id === updatedKampus.id ? updatedKampus : k));
      toast({ title: "Sukses (Lokal)", description: "Kampus berhasil diperbarui." });
      return;
    }
    try {
        const { id, ...data } = updatedKampus;
        const { error } = await supabase!.from('kampus').update(data).eq('id', id);
        if (error) throw error;
        setKampusList(prev => prev.map(k => k.id === id ? updatedKampus : k));
        await logActivity('update', 'kampus', user, { entityId: id, details: { name: data.name } });
        toast({ title: "Sukses", description: "Kampus berhasil diperbarui." });
    } catch (e: any) {
        console.error("Error updating campus: ", e);
        toast({ variant: "destructive", title: "Error", description: e.message || "Gagal memperbarui kampus." });
    }
  };

  const deleteKampus = async (kampusId: string, user: UserProfile) => {
    if (!isSupabaseConnected) {
      setKampusList(prev => prev.filter(k => k.id !== kampusId));
      toast({ title: "Sukses (Lokal)", description: "Kampus berhasil dihapus.", variant: 'destructive' });
      return;
    }
    const kampusToDelete = kampusList.find(k => k.id === kampusId);
    try {
        const { error } = await supabase!.from('kampus').delete().eq('id', kampusId);
        if (error) throw error;
        setKampusList(prev => prev.filter(k => k.id !== kampusId));
        await logActivity('delete', 'kampus', user, { entityId: kampusId, details: { name: kampusToDelete?.name } });
        toast({ title: "Sukses", description: "Kampus berhasil dihapus.", variant: 'destructive' });
    } catch (e: any) {
        console.error("Error deleting campus: ", e);
        toast({ variant: "destructive", title: "Error", description: e.message || "Gagal menghapus kampus." });
    }
  };

  const addSantri = async (newSantriData: Omit<Santri, 'id'|'campusId'|'registrationNumber'>, user: UserProfile) => {
    const latestRegNumber = santri.reduce((max, s) => {
        try {
            const num = parseInt(s.registrationNumber.substring(4));
            return isNaN(num) ? max : Math.max(max, num);
        } catch {
            return max;
        }
    }, 0);
    const newRegNum = `2024${String(latestRegNumber + 1).padStart(3, '0')}`;
    const newSantri = { ...newSantriData, id: `local-${Date.now()}`, registrationNumber: newRegNum, campusId: null };

    if (!isSupabaseConnected) {
      setSantri(prev => [...prev, newSantri]);
      toast({ title: "Sukses (Lokal)", description: "Santri baru berhasil ditambahkan." });
      return;
    }
    
    try {
        const payload = { ...newSantriData, registrationNumber: newRegNum, campus_id: null };
        const { data, error } = await supabase!.from('santri').insert(payload).select().single();
        if (error) throw error;

        const newSantriWithCamelCase = { ...data, campusId: data.campus_id };
        setSantri(prev => [...prev, newSantriWithCamelCase]);
        await logActivity('create', 'santri', user, { entityId: data.id, details: { name: data.name } });
        toast({ title: "Sukses", description: "Santri baru berhasil ditambahkan." });
    } catch (e: any) {
        console.error("Error adding santri: ", e);
        toast({ variant: "destructive", title: "Error", description: e.message || "Gagal menambahkan santri." });
    }
  };

  const bulkAddSantri = async (newSantriList: Omit<Santri, 'id'>[], user: UserProfile) => {
    if (!isSupabaseConnected) {
        setSantri(prev => [...prev, ...newSantriList.map(s => ({...s, id: `local-${Date.now()}-${Math.random()}`}))]);
        toast({ title: "Sukses (Lokal)", description: `${newSantriList.length} santri berhasil diimpor.` });
        return;
    }
    const payload = newSantriList.map(s => ({ ...s, campus_id: s.campusId }));
    try {
        const { error } = await supabase!.from('santri').insert(payload);
        if (error) throw error;
        await logActivity('create', 'santri', user, { details: { count: newSantriList.length, type: 'bulk' } });
        toast({ title: "Sukses", description: `${newSantriList.length} santri berhasil diimpor.` });
        fetchData();
    } catch (e: any) {
        console.error("Error bulk adding santri: ", e);
        toast({ variant: "destructive", title: "Error", description: e.message || "Gagal impor santri." });
    }
  };

  const updateSantri = async (updatedSantri: Santri, user: UserProfile) => {
    if (!isSupabaseConnected) {
        setSantri(prev => prev.map(s => s.id === updatedSantri.id ? updatedSantri : s));
        return;
    }
    try {
        const { id, campusId, ...data } = updatedSantri;
        const payload = { ...data, campus_id: campusId };
        const { error } = await supabase!.from('santri').update(payload).eq('id', id);
        if (error) throw error;
        setSantri(prev => prev.map(s => s.id === updatedSantri.id ? updatedSantri : s));
        await logActivity('update', 'santri', user, { entityId: id, details: { name: data.name } });
    } catch (e: any) {
        console.error("Error updating santri: ", e);
        toast({ variant: "destructive", title: "Error", description: e.message || "Gagal memperbarui santri." });
    }
  };
  
  const deleteSantri = async (santriId: string, user: UserProfile) => {
    if (!isSupabaseConnected) {
        setSantri(prev => prev.filter(s => s.id !== santriId));
        toast({ title: "Sukses (Lokal)", description: "Data santri berhasil dihapus.", variant: 'destructive' });
        return;
    }
    const santriToDelete = santri.find(s => s.id === santriId);
    try {
        const { error } = await supabase!.from('santri').delete().eq('id', santriId);
        if (error) throw error;
        setSantri(prev => prev.filter(s => s.id !== santriId));
        await logActivity('delete', 'santri', user, { entityId: santriId, details: { name: santriToDelete?.name } });
        toast({ title: "Sukses", description: "Data santri berhasil dihapus.", variant: 'destructive' });
    } catch (e: any) {
        console.error("Error deleting santri: ", e);
        toast({ variant: "destructive", title: "Error", description: e.message || "Gagal menghapus santri." });
    }
  };

  const findSantriByRegNum = (regNum: string) => {
    return santri?.find(s => s.registrationNumber === regNum);
  };
  
  const runPlacement = async (user: UserProfile) => {
    const updatedSantriList = runPlacementAlgorithm([...santri], [...kampusList]);
    
    if (!isSupabaseConnected) {
        setSantri(updatedSantriList);
        toast({ title: "Penempatan Selesai (Lokal)", description: "Algoritma penempatan otomatis telah selesai." });
        return;
    }

    const updates = updatedSantriList.map(s => {
      return supabase!.from('santri').update({ campus_id: s.campusId }).eq('id', s.id);
    });

    try {
      await Promise.all(updates);
      setSantri(updatedSantriList);
      await logActivity('placement', 'placement', user);
      toast({ title: "Penempatan Selesai", description: "Algoritma penempatan otomatis telah selesai." });
    } catch (e: any) {
      console.error("Error running placement: ", e);
      toast({ variant: "destructive", title: "Error", description: "Gagal menyimpan hasil penempatan." });
    }
  };

  const resetPlacement = async (user: UserProfile) => {
     if (!isSupabaseConnected) {
        setSantri(prev => prev.map(s => ({...s, campusId: null})));
        toast({ title: "Penempatan Direset (Lokal)", description: "Semua penempatan santri telah direset." });
        return;
     }
     try {
        const { error } = await supabase!.from('santri').update({ campus_id: null }).neq('campus_id', 'IS_NULL');
        if (error) throw error;
        setSantri(prev => prev.map(s => ({...s, campusId: null})));
        await logActivity('reset', 'placement', user);
        toast({ title: "Penempatan Direset", description: "Semua penempatan santri telah direset." });
    } catch (e: any) {
        console.error("Error resetting placement: ", e);
        toast({ variant: "destructive", title: "Error", description: "Gagal mereset penempatan." });
    }
  }

  const value = {
    kampusList,
    santri,
    users,
    logs,
    addKampus,
    updateKampus,
    deleteKampus,
    addSantri,
    bulkAddSantri,
    updateSantri,
    deleteSantri,
    findSantriByRegNum,
    runPlacement,
    resetPlacement,
    loading,
    isLocalMode
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
