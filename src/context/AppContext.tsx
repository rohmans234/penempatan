'use client';

import React, { createContext, useContext, ReactNode, useEffect, useMemo } from 'react';
import { Kampus, Santri } from '@/lib/types';
import { runPlacementAlgorithm } from '@/lib/placement';
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useAuth, useCollection } from '@/firebase';
import { signInAnonymously } from 'firebase/auth';
import { collection, doc, addDoc, setDoc, deleteDoc, writeBatch, getDocs } from 'firebase/firestore';
import { initialKampus, initialSantri } from '@/lib/data';

interface AppContextType {
  kampusList: Kampus[];
  santri: Santri[];
  addKampus: (kampus: Omit<Kampus, 'id'>) => Promise<void>;
  updateKampus: (kampus: Kampus) => Promise<void>;
  deleteKampus: (kampusId: string) => Promise<void>;
  addSantri: (santri: Omit<Santri, 'id' | 'campusId' | 'registrationNumber' | 'score'> & { score: number }) => Promise<void>;
  bulkAddSantri: (newSantriList: Omit<Santri, 'id'>[]) => Promise<void>;
  updateSantri: (santri: Santri) => Promise<void>;
  deleteSantri: (santriId: string) => Promise<void>;
  findSantriByRegNum: (regNum: string) => Santri | undefined;
  runPlacement: () => Promise<void>;
  resetPlacement: () => Promise<void>;
  loading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const firestore = useFirestore();
  const auth = useAuth();

  useEffect(() => {
    if (auth && !auth.currentUser) {
      signInAnonymously(auth).catch(error => {
        console.error("Anonymous sign-in failed:", error);
        toast({
          variant: "destructive",
          title: "Koneksi Gagal",
          description: "Tidak dapat terhubung ke server. Silakan muat ulang halaman.",
        });
      });
    }
  }, [auth, toast]);

  const kampusQuery = useMemo(() => firestore ? collection(firestore, 'kampus') : null, [firestore]);
  const santriQuery = useMemo(() => firestore ? collection(firestore, 'santri') : null, [firestore]);
  
  const { data: kampusList, loading: kampusLoading } = useCollection<Kampus>(kampusQuery);
  const { data: santri, loading: santriLoading } = useCollection<Santri>(santriQuery);
  
  useEffect(() => {
    if (!firestore || !auth?.currentUser || santriLoading || kampusLoading) return;

    const seedDatabase = async () => {
      if (santri?.length === 0) {
        console.log("Seeding santri data...");
        const colRef = collection(firestore, 'santri');
        const batch = writeBatch(firestore);
        initialSantri.forEach(s => {
            const { id, ...data } = s;
            batch.set(doc(colRef), data);
        });
        await batch.commit();
      }
      if (kampusList?.length === 0) {
        console.log("Seeding kampus data...");
        const colRef = collection(firestore, 'kampus');
        const batch = writeBatch(firestore);
        initialKampus.forEach(k => {
            const { id, ...data } = k;
            batch.set(doc(colRef), data);
        });
        await batch.commit();
      }
    };
    
    seedDatabase();
  }, [firestore, auth, santri, kampusList, santriLoading, kampusLoading]);


  const addKampus = async (kampusData: Omit<Kampus, 'id'>) => {
    if (!firestore) return;
    try {
      await addDoc(collection(firestore, 'kampus'), kampusData);
      toast({ title: "Sukses", description: "Kampus berhasil ditambahkan." });
    } catch (e) {
      console.error("Error adding campus: ", e);
      toast({ variant: "destructive", title: "Error", description: "Gagal menambahkan kampus." });
    }
  };

  const updateKampus = async (updatedKampus: Kampus) => {
    if (!firestore) return;
    const { id, ...data } = updatedKampus;
    try {
      await setDoc(doc(firestore, 'kampus', id), data, { merge: true });
      toast({ title: "Sukses", description: "Kampus berhasil diperbarui." });
    } catch (e) {
      console.error("Error updating campus: ", e);
      toast({ variant: "destructive", title: "Error", description: "Gagal memperbarui kampus." });
    }
  };

  const deleteKampus = async (kampusId: string) => {
    if (!firestore) return;
    try {
      await deleteDoc(doc(firestore, 'kampus', kampusId));
      toast({ title: "Sukses", description: "Kampus berhasil dihapus.", variant: 'destructive' });
    } catch (e) {
      console.error("Error deleting campus: ", e);
      toast({ variant: "destructive", title: "Error", description: "Gagal menghapus kampus." });
    }
  };

  const addSantri = async (newSantriData: Omit<Santri, 'id'|'campusId'|'registrationNumber'>) => {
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
        await addDoc(collection(firestore, 'santri'), newSantri);
        toast({ title: "Sukses", description: "Santri baru berhasil ditambahkan." });
    } catch (e) {
        console.error("Error adding santri: ", e);
        toast({ variant: "destructive", title: "Error", description: "Gagal menambahkan santri." });
    }
  }

  const bulkAddSantri = async (newSantriList: Omit<Santri, 'id'>[]) => {
    if (!firestore || !santri) return;
    const batch = writeBatch(firestore);
    const santriCollection = collection(firestore, 'santri');
    const existingRegNumbers = new Set(santri.map(s => s.registrationNumber));
    let addedCount = 0;
    
    newSantriList.forEach(newSantri => {
        if (!existingRegNumbers.has(newSantri.registrationNumber)) {
            const docRef = doc(santriCollection);
            batch.set(docRef, newSantri);
            addedCount++;
        }
    });

    try {
        await batch.commit();
        toast({ title: "Sukses", description: `${addedCount} santri berhasil diimpor.` });
    } catch (e) {
        console.error("Error bulk adding santri: ", e);
        toast({ variant: "destructive", title: "Error", description: "Gagal impor santri." });
    }
  };

  const updateSantri = async (updatedSantri: Santri) => {
    if (!firestore) return;
    const { id, ...data } = updatedSantri;
    try {
      await setDoc(doc(firestore, 'santri', id), data, { merge: true });
    } catch (e) {
      console.error("Error updating santri: ", e);
      toast({ variant: "destructive", title: "Error", description: "Gagal memperbarui santri." });
    }
  };
  
  const deleteSantri = async (santriId: string) => {
    if (!firestore) return;
     try {
      await deleteDoc(doc(firestore, 'santri', santriId));
      toast({ title: "Sukses", description: "Data santri berhasil dihapus.", variant: 'destructive' });
    } catch (e) {
      console.error("Error deleting santri: ", e);
      toast({ variant: "destructive", title: "Error", description: "Gagal menghapus santri." });
    }
  };

  const findSantriByRegNum = (regNum: string) => {
    return santri?.find(s => s.registrationNumber === regNum);
  };
  
  const runPlacement = async () => {
    if (!firestore || !santri || !kampusList) return;
    const updatedSantriList = runPlacementAlgorithm([...santri], [...kampusList]);
    
    const batch = writeBatch(firestore);
    updatedSantriList.forEach(s => {
      const docRef = doc(firestore, 'santri', s.id);
      batch.update(docRef, { campusId: s.campusId });
    });

    try {
      await batch.commit();
      toast({ title: "Penempatan Selesai", description: "Algoritma penempatan otomatis telah selesai." });
    } catch (e) {
      console.error("Error running placement: ", e);
      toast({ variant: "destructive", title: "Error", description: "Gagal menyimpan hasil penempatan." });
    }
  };

  const resetPlacement = async () => {
    if (!firestore || !santri) return;
    const batch = writeBatch(firestore);
    santri.forEach(s => {
        const docRef = doc(firestore, 'santri', s.id);
        batch.update(docRef, { campusId: null });
    });

    try {
        await batch.commit();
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
    loading: kampusLoading || santriLoading || !auth?.currentUser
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
