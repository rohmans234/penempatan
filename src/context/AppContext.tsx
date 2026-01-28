'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Kampus, Santri } from '@/lib/types';
import { initialKampus, initialSantri } from '@/lib/data';
import { runPlacementAlgorithm } from '@/lib/placement';
import { useToast } from "@/hooks/use-toast";

interface AppContextType {
  kampusList: Kampus[];
  santri: Santri[];
  addKampus: (kampus: Omit<Kampus, 'id'>) => void;
  updateKampus: (kampus: Kampus) => void;
  deleteKampus: (kampusId: string) => void;
  addSantri: (santri: Omit<Santri, 'id' | 'campusId' | 'registrationNumber'>) => void;
  bulkAddSantri: (newSantriList: Santri[]) => void;
  updateSantri: (santri: Santri) => void;
  deleteSantri: (santriId: string) => void;
  findSantriByRegNum: (regNum: string) => Santri | undefined;
  runPlacement: () => void;
  resetPlacement: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [kampusList, setKampusList] = useState<Kampus[]>(initialKampus);
  const [santri, setSantri] = useState<Santri[]>(initialSantri);
  const { toast } = useToast();

  const addKampus = (kampus: Omit<Kampus, 'id'>) => {
    const newKampus = { ...kampus, id: `c${new Date().getTime()}` };
    setKampusList(prev => [...prev, newKampus]);
    toast({ title: "Sukses", description: "Kampus berhasil ditambahkan." });
  };

  const updateKampus = (updatedKampus: Kampus) => {
    setKampusList(prev => prev.map(c => c.id === updatedKampus.id ? updatedKampus : c));
    toast({ title: "Sukses", description: "Kampus berhasil diperbarui." });
  };

  const deleteKampus = (kampusId: string) => {
    setKampusList(prev => prev.filter(c => c.id !== kampusId));
    toast({ title: "Sukses", description: "Kampus berhasil dihapus.", variant: 'destructive' });
  };

  const addSantri = (newSantriData: Omit<Santri, 'id' | 'campusId' | 'registrationNumber'>) => {
    const latestRegNumber = santri.reduce((max, s) => {
      const num = parseInt(s.registrationNumber.substring(4));
      return isNaN(num) ? max : Math.max(max, num);
    }, 0);

    const newSantri: Santri = {
      ...newSantriData,
      id: `s_${new Date().getTime()}`,
      registrationNumber: `2024${String(latestRegNumber + 1).padStart(3, '0')}`,
      campusId: null,
    };
    setSantri(prev => [...prev, newSantri]);
    toast({ title: "Sukses", description: "Santri baru berhasil ditambahkan." });
  }

  const bulkAddSantri = (newSantriList: Santri[]) => {
    const existingRegNumbers = new Set(santri.map(s => s.registrationNumber));
    const uniqueNewSantri = newSantriList.filter(s => !existingRegNumbers.has(s.registrationNumber));
    
    setSantri(prev => [...prev, ...uniqueNewSantri]);
    toast({ title: "Sukses", description: `${uniqueNewSantri.length} santri berhasil diimpor.` });
  };

  const updateSantri = (updatedSantri: Santri) => {
    setSantri(prev => prev.map(s => s.id === updatedSantri.id ? updatedSantri : s));
    toast({ title: "Sukses", description: "Data santri berhasil diperbarui." });
  };
  
  const deleteSantri = (santriId: string) => {
    setSantri(prev => prev.filter(s => s.id !== santriId));
    toast({ title: "Sukses", description: "Data santri berhasil dihapus.", variant: 'destructive' });
  };

  const findSantriByRegNum = (regNum: string) => {
    return santri.find(s => s.registrationNumber === regNum);
  };
  
  const runPlacement = () => {
    const updatedSantri = runPlacementAlgorithm([...santri], [...kampusList]);
    setSantri(updatedSantri);
    toast({ title: "Penempatan Selesai", description: "Algoritma penempatan otomatis telah selesai." });
  };

  const resetPlacement = () => {
    setSantri(prev => prev.map(s => ({...s, campusId: null})));
    toast({ title: "Penempatan Direset", description: "Semua penempatan santri telah direset." });
  }

  const value = {
    kampusList,
    santri,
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
