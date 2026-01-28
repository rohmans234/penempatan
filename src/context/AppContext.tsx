'use client';

import React, { createContext, useContext, ReactNode, useEffect, useMemo, useState } from 'react';
import { Kampus, Santri, UserProfile } from '@/lib/types';
import { runPlacementAlgorithm } from '@/lib/placement';
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection } from '@/firebase';
import { collection, doc, addDoc, setDoc, deleteDoc, writeBatch, getCountFromServer, serverTimestamp, query } from 'firebase/firestore';
import { initialKampus, initialSantri } from '@/lib/data';
import { firebaseConfig } from '@/firebase/config';

interface AppContextType {
  kampusList: Kampus[];
  santri: Santri[];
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
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const firestore = useFirestore();
  const isFirebaseReady = firestore && !firebaseConfig.apiKey.startsWith('AIzaSyB-a_');

  // Firestore state
  const kampusQuery = useMemo(() => isFirebaseReady ? collection(firestore, 'kampus') : null, [firestore, isFirebaseReady]);
  const santriQuery = useMemo(() => isFirebaseReady ? collection(firestore, 'santri') : null, [firestore, isFirebaseReady]);
  const { data: remoteKampusList, loading: kampusLoading } = useCollection<Kampus>(kampusQuery);
  const { data: remoteSantri, loading: santriLoading } = useCollection<Santri>(santriQuery);
  
  // Local state
  const [localKampusList, setLocalKampusList] = useState<Kampus[]>(initialKampus);
  const [localSantri, setLocalSantri] = useState<Santri[]>(initialSantri);

  // Determine which data to use
  const kampusList = isFirebaseReady ? remoteKampusList || [] : localKampusList;
  const santri = isFirebaseReady ? remoteSantri || [] : localSantri;
  const loading = isFirebaseReady ? kampusLoading || santriLoading : false;

  useEffect(() => {
    if (!isFirebaseReady || !firestore || !santriQuery || !kampusQuery) {
        if (!isFirebaseReady) console.log("Running in local data mode.");
        return;
    };
    
    const seedDatabase = async () => {
        try {
            const santriSnapshot = await getCountFromServer(query(santriQuery));
            if (santriSnapshot.data().count === 0) {
                console.log("Seeding santri data to Firestore...");
                const batch = writeBatch(firestore);
                initialSantri.forEach(s => {
                    const { id, ...data } = s;
                    batch.set(doc(collection(firestore, 'santri')), data);
                });
                await batch.commit();
            }

            const kampusSnapshot = await getCountFromServer(query(kampusQuery));
            if (kampusSnapshot.data().count === 0) {
                console.log("Seeding kampus data to Firestore...");
                const batch = writeBatch(firestore);
                initialKampus.forEach(k => {
                    const { id, ...data } = k;
                    batch.set(doc(collection(firestore, 'kampus')), data);
                });
                await batch.commit();
            }
        } catch (e) {
            console.error("Error seeding database: ", e);
        }
    };
    
    seedDatabase();
  }, [firestore, santriQuery, kampusQuery, isFirebaseReady]);

  const logActivity = async (action: 'create' | 'update' | 'delete' | 'placement' | 'reset', entity: 'kampus' | 'santri' | 'placement', user: UserProfile, details: Record<string, any> = {}) => {
      if (!isFirebaseReady || !firestore) return;
      try {
        await addDoc(collection(firestore, 'activityLogs'), {
            action,
            entity,
            adminEmail: user.email,
            timestamp: serverTimestamp(),
            ...details,
        });
      } catch (e) {
          console.error("Error logging activity: ", e);
      }
  };
  
  // --- CRUD Functions with local fallback ---

  const addKampus = async (kampusData: Omit<Kampus, 'id'>, user: UserProfile) => {
    if (isFirebaseReady && firestore) {
        try {
          const docRef = await addDoc(collection(firestore, 'kampus'), kampusData);
          await logActivity('create', 'kampus', user, { entityId: docRef.id, details: { name: kampusData.name } });
          toast({ title: "Sukses", description: "Kampus berhasil ditambahkan." });
        } catch (e) {
          console.error("Error adding campus: ", e);
          toast({ variant: "destructive", title: "Error", description: "Gagal menambahkan kampus." });
        }
    } else {
        const newKampus = { ...kampusData, id: `local-c-${Date.now()}` };
        setLocalKampusList(prev => [...prev, newKampus]);
        toast({ title: "Sukses (Lokal)", description: "Kampus berhasil ditambahkan." });
    }
  };

  const updateKampus = async (updatedKampus: Kampus, user: UserProfile) => {
    if (isFirebaseReady && firestore) {
        const { id, ...data } = updatedKampus;
        try {
          await setDoc(doc(firestore, 'kampus', id), data, { merge: true });
          await logActivity('update', 'kampus', user, { entityId: id, details: { name: data.name } });
          toast({ title: "Sukses", description: "Kampus berhasil diperbarui." });
        } catch (e) {
          console.error("Error updating campus: ", e);
          toast({ variant: "destructive", title: "Error", description: "Gagal memperbarui kampus." });
        }
    } else {
        setLocalKampusList(prev => prev.map(k => k.id === updatedKampus.id ? updatedKampus : k));
        toast({ title: "Sukses (Lokal)", description: "Kampus berhasil diperbarui." });
    }
  };

  const deleteKampus = async (kampusId: string, user: UserProfile) => {
    const kampusToDelete = kampusList.find(k => k.id === kampusId);
    if (isFirebaseReady && firestore) {
        try {
          await deleteDoc(doc(firestore, 'kampus', kampusId));
          await logActivity('delete', 'kampus', user, { entityId: kampusId, details: { name: kampusToDelete?.name } });
          toast({ title: "Sukses", description: "Kampus berhasil dihapus.", variant: 'destructive' });
        } catch (e) {
          console.error("Error deleting campus: ", e);
          toast({ variant: "destructive", title: "Error", description: "Gagal menghapus kampus." });
        }
    } else {
        setLocalKampusList(prev => prev.filter(k => k.id !== kampusId));
        toast({ title: "Sukses (Lokal)", description: "Kampus berhasil dihapus.", variant: 'destructive' });
    }
  };

  const addSantri = async (newSantriData: Omit<Santri, 'id'|'campusId'|'registrationNumber'>, user: UserProfile) => {
    const dataSource = isFirebaseReady ? remoteSantri : localSantri;
    const latestRegNumber = (dataSource || []).reduce((max, s) => {
        const num = parseInt(s.registrationNumber.substring(4));
        return isNaN(num) ? max : Math.max(max, num);
    }, 0);
    const newRegNum = `2024${String(latestRegNumber + 1).padStart(3, '0')}`;
    
    if (isFirebaseReady && firestore) {
        try {
            const newSantri: Omit<Santri, 'id'> = { ...newSantriData, registrationNumber: newRegNum, campusId: null };
            const docRef = await addDoc(collection(firestore, 'santri'), newSantri);
            await logActivity('create', 'santri', user, { entityId: docRef.id, details: { name: newSantri.name } });
            toast({ title: "Sukses", description: "Santri baru berhasil ditambahkan." });
        } catch (e) {
            console.error("Error adding santri: ", e);
            toast({ variant: "destructive", title: "Error", description: "Gagal menambahkan santri." });
        }
    } else {
        const newSantri: Santri = { ...newSantriData, id: `local-s-${Date.now()}`, registrationNumber: newRegNum, campusId: null };
        setLocalSantri(prev => [...prev, newSantri]);
        toast({ title: "Sukses (Lokal)", description: "Santri baru berhasil ditambahkan." });
    }
  };

  const bulkAddSantri = async (newSantriList: Omit<Santri, 'id'>[], user: UserProfile) => {
    if (isFirebaseReady && firestore) {
        const batch = writeBatch(firestore);
        const santriCollection = collection(firestore, 'santri');
        newSantriList.forEach(newSantri => {
            const docRef = doc(santriCollection);
            batch.set(docRef, newSantri);
        });
        try {
            await batch.commit();
            await logActivity('create', 'santri', user, { details: { count: newSantriList.length, type: 'bulk' } });
            toast({ title: "Sukses", description: `${newSantriList.length} santri berhasil diimpor.` });
        } catch (e) {
            console.error("Error bulk adding santri: ", e);
            toast({ variant: "destructive", title: "Error", description: "Gagal impor santri." });
        }
    } else {
        const transformedSantri = newSantriList.map((s, i) => ({...s, id: `local-s-bulk-${Date.now()}-${i}`}));
        setLocalSantri(prev => [...prev, ...transformedSantri]);
        toast({ title: "Sukses (Lokal)", description: `${newSantriList.length} santri berhasil diimpor.` });
    }
  };

  const updateSantri = async (updatedSantri: Santri, user: UserProfile) => {
    if (isFirebaseReady && firestore) {
        const { id, ...data } = updatedSantri;
        try {
          await setDoc(doc(firestore, 'santri', id), data, { merge: true });
          await logActivity('update', 'santri', user, { entityId: id, details: { name: data.name } });
          // No toast for this frequent action
        } catch (e) {
          console.error("Error updating santri: ", e);
          toast({ variant: "destructive", title: "Error", description: "Gagal memperbarui santri." });
        }
    } else {
        setLocalSantri(prev => prev.map(s => s.id === updatedSantri.id ? updatedSantri : s));
        // No toast for this frequent action
    }
  };
  
  const deleteSantri = async (santriId: string, user: UserProfile) => {
    const santriToDelete = santri.find(s => s.id === santriId);
    if (isFirebaseReady && firestore) {
        try {
          await deleteDoc(doc(firestore, 'santri', santriId));
          await logActivity('delete', 'santri', user, { entityId: santriId, details: { name: santriToDelete?.name } });
          toast({ title: "Sukses", description: "Data santri berhasil dihapus.", variant: 'destructive' });
        } catch (e) {
          console.error("Error deleting santri: ", e);
          toast({ variant: "destructive", title: "Error", description: "Gagal menghapus santri." });
        }
    } else {
        setLocalSantri(prev => prev.filter(s => s.id !== santriId));
        toast({ title: "Sukses (Lokal)", description: "Data santri berhasil dihapus.", variant: 'destructive' });
    }
  };

  const findSantriByRegNum = (regNum: string) => {
    return santri?.find(s => s.registrationNumber === regNum);
  };
  
  const runPlacement = async (user: UserProfile) => {
    const updatedSantriList = runPlacementAlgorithm([...santri], [...kampusList]);
    if (isFirebaseReady && firestore) {
        const batch = writeBatch(firestore);
        updatedSantriList.forEach(s => {
          if(s.id.startsWith('local-')) return; // Don't try to update local-only data
          const docRef = doc(firestore, 'santri', s.id);
          batch.update(docRef, { campusId: s.campusId });
        });

        try {
          await batch.commit();
          await logActivity('placement', 'placement', user);
          toast({ title: "Penempatan Selesai", description: "Algoritma penempatan otomatis telah selesai." });
        } catch (e) {
          console.error("Error running placement: ", e);
          toast({ variant: "destructive", title: "Error", description: "Gagal menyimpan hasil penempatan." });
        }
    } else {
        setLocalSantri(updatedSantriList);
        toast({ title: "Penempatan Selesai (Lokal)", description: "Algoritma penempatan otomatis telah selesai." });
    }
  };

  const resetPlacement = async (user: UserProfile) => {
    if (isFirebaseReady && firestore && santri) {
        const batch = writeBatch(firestore);
        santri.forEach(s => {
            if(s.id.startsWith('local-')) return;
            const docRef = doc(firestore, 'santri', s.id);
            batch.update(docRef, { campusId: null });
        });
        try {
            await batch.commit();
            await logActivity('reset', 'placement', user);
            toast({ title: "Penempatan Direset", description: "Semua penempatan santri telah direset." });
        } catch (e) {
            console.error("Error resetting placement: ", e);
            toast({ variant: "destructive", title: "Error", description: "Gagal mereset penempatan." });
        }
    } else {
        setLocalSantri(prev => prev.map(s => ({...s, campusId: null})));
        toast({ title: "Penempatan Direset (Lokal)", description: "Semua penempatan santri telah direset." });
    }
  }

  const value = {
    kampusList: kampusList || [],
    santri: santri || [],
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
    loading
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
