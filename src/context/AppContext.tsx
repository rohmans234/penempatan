'use client';

import React, { createContext, useContext, ReactNode, useEffect, useMemo } from 'react';
import { Kampus, Santri, UserProfile } from '@/lib/types';
import { runPlacementAlgorithm } from '@/lib/placement';
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection } from '@/firebase';
import { collection, doc, addDoc, setDoc, deleteDoc, writeBatch, getCountFromServer, serverTimestamp } from 'firebase/firestore';
import { initialKampus, initialSantri } from '@/lib/data';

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

  const kampusQuery = useMemo(() => firestore ? collection(firestore, 'kampus') : null, [firestore]);
  const santriQuery = useMemo(() => firestore ? collection(firestore, 'santri') : null, [firestore]);
  
  const { data: kampusList, loading: kampusLoading } = useCollection<Kampus>(kampusQuery);
  const { data: santri, loading: santriLoading } = useCollection<Santri>(santriQuery);
  
  useEffect(() => {
    if (!firestore || !santriQuery || !kampusQuery) return;

    const seedDatabase = async () => {
        try {
            const santriSnapshot = await getCountFromServer(santriQuery);
            if (santriSnapshot.data().count === 0) {
                console.log("Seeding santri data...");
                const batch = writeBatch(firestore);
                initialSantri.forEach(s => {
                    const { id, ...data } = s;
                    batch.set(doc(santriQuery), data);
                });
                await batch.commit();
            }

            const kampusSnapshot = await getCountFromServer(kampusQuery);
            if (kampusSnapshot.data().count === 0) {
                console.log("Seeding kampus data...");
                const batch = writeBatch(firestore);
                initialKampus.forEach(k => {
                    const { id, ...data } = k;
                    batch.set(doc(kampusQuery), data);
                });
                await batch.commit();
            }
        } catch (e) {
            console.error("Error seeding database: ", e);
        }
    };
    
    seedDatabase();
  }, [firestore, santriQuery, kampusQuery]);

  const logActivity = async (action: 'create' | 'update' | 'delete' | 'placement' | 'reset', entity: 'kampus' | 'santri' | 'placement', user: UserProfile, details: Record<string, any> = {}) => {
      if (!firestore) return;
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

  const addKampus = async (kampusData: Omit<Kampus, 'id'>, user: UserProfile) => {
    if (!firestore) return;
    try {
      const docRef = await addDoc(collection(firestore, 'kampus'), kampusData);
      await logActivity('create', 'kampus', user, { entityId: docRef.id, details: { name: kampusData.name } });
      toast({ title: "Sukses", description: "Kampus berhasil ditambahkan." });
    } catch (e) {
      console.error("Error adding campus: ", e);
      toast({ variant: "destructive", title: "Error", description: "Gagal menambahkan kampus." });
    }
  };

  const updateKampus = async (updatedKampus: Kampus, user: UserProfile) => {
    if (!firestore) return;
    const { id, ...data } = updatedKampus;
    try {
      await setDoc(doc(firestore, 'kampus', id), data, { merge: true });
      await logActivity('update', 'kampus', user, { entityId: id, details: { name: data.name } });
      toast({ title: "Sukses", description: "Kampus berhasil diperbarui." });
    } catch (e) {
      console.error("Error updating campus: ", e);
      toast({ variant: "destructive", title: "Error", description: "Gagal memperbarui kampus." });
    }
  };

  const deleteKampus = async (kampusId: string, user: UserProfile) => {
    if (!firestore || !kampusList) return;
    const kampus = kampusList.find(k => k.id === kampusId);
    try {
      await deleteDoc(doc(firestore, 'kampus', kampusId));
      await logActivity('delete', 'kampus', user, { entityId: kampusId, details: { name: kampus?.name } });
      toast({ title: "Sukses", description: "Kampus berhasil dihapus.", variant: 'destructive' });
    } catch (e) {
      console.error("Error deleting campus: ", e);
      toast({ variant: "destructive", title: "Error", description: "Gagal menghapus kampus." });
    }
  };

  const addSantri = async (newSantriData: Omit<Santri, 'id'|'campusId'|'registrationNumber'>, user: UserProfile) => {
    if (!firestore || !santri) return;
    try {
        const latestRegNumber = santri.reduce((max, s) => {
            const num = parseInt(s.registrationNumber.substring(4));
            return isNaN(num) ? max : Math.max(max, num);
        }, 0);

        const newSantri: Omit<Santri, 'id'> = {
            ...newSantriData,
            registrationNumber: `2024${String(latestRegNumber + 1).padStart(3, '0')}`,
            campusId: null,
        };
        const docRef = await addDoc(collection(firestore, 'santri'), newSantri);
        await logActivity('create', 'santri', user, { entityId: docRef.id, details: { name: newSantri.name } });
        toast({ title: "Sukses", description: "Santri baru berhasil ditambahkan." });
    } catch (e) {
        console.error("Error adding santri: ", e);
        toast({ variant: "destructive", title: "Error", description: "Gagal menambahkan santri." });
    }
  }

  const bulkAddSantri = async (newSantriList: Omit<Santri, 'id'>[], user: UserProfile) => {
    if (!firestore || !santri) return;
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
  };

  const updateSantri = async (updatedSantri: Santri, user: UserProfile) => {
    if (!firestore) return;
    const { id, ...data } = updatedSantri;
    try {
      await setDoc(doc(firestore, 'santri', id), data, { merge: true });
      await logActivity('update', 'santri', user, { entityId: id, details: { name: data.name } });
    } catch (e) {
      console.error("Error updating santri: ", e);
      toast({ variant: "destructive", title: "Error", description: "Gagal memperbarui santri." });
    }
  };
  
  const deleteSantri = async (santriId: string, user: UserProfile) => {
    if (!firestore || !santri) return;
    const santriToDelete = santri.find(s => s.id === santriId);
     try {
      await deleteDoc(doc(firestore, 'santri', santriId));
      await logActivity('delete', 'santri', user, { entityId: santriId, details: { name: santriToDelete?.name } });
      toast({ title: "Sukses", description: "Data santri berhasil dihapus.", variant: 'destructive' });
    } catch (e) {
      console.error("Error deleting santri: ", e);
      toast({ variant: "destructive", title: "Error", description: "Gagal menghapus santri." });
    }
  };

  const findSantriByRegNum = (regNum: string) => {
    return santri?.find(s => s.registrationNumber === regNum);
  };
  
  const runPlacement = async (user: UserProfile) => {
    if (!firestore || !santri || !kampusList) return;
    const updatedSantriList = runPlacementAlgorithm([...santri], [...kampusList]);
    
    const batch = writeBatch(firestore);
    updatedSantriList.forEach(s => {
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
  };

  const resetPlacement = async (user: UserProfile) => {
    if (!firestore || !santri) return;
    const batch = writeBatch(firestore);
    santri.forEach(s => {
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
    loading: kampusLoading || santriLoading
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
