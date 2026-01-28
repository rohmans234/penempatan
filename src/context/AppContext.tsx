'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Kulliyah, Santri } from '@/lib/types';
import { initialKulliyat, initialSantri } from '@/lib/data';
import { runPlacementAlgorithm } from '@/lib/placement';
import { useToast } from "@/hooks/use-toast";

interface AppContextType {
  kulliyat: Kulliyah[];
  santri: Santri[];
  addKulliyah: (kulliyah: Omit<Kulliyah, 'id'>) => void;
  updateKulliyah: (kulliyah: Kulliyah) => void;
  deleteKulliyah: (kulliyahId: string) => void;
  addSantri: (newSantriList: Santri[]) => void;
  updateSantri: (santri: Santri) => void;
  findSantriByRegNum: (regNum: string) => Santri | undefined;
  runPlacement: () => void;
  resetPlacement: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [kulliyat, setKulliyat] = useState<Kulliyah[]>(initialKulliyat);
  const [santri, setSantri] = useState<Santri[]>(initialSantri);
  const { toast } = useToast();

  const addKulliyah = (kulliyah: Omit<Kulliyah, 'id'>) => {
    const newKulliyah = { ...kulliyah, id: `c${new Date().getTime()}` };
    setKulliyat(prev => [...prev, newKulliyah]);
    toast({ title: "Sukses", description: "Kulliyah berhasil ditambahkan." });
  };

  const updateKulliyah = (updatedKulliyah: Kulliyah) => {
    setKulliyat(prev => prev.map(c => c.id === updatedKulliyah.id ? updatedKulliyah : c));
    toast({ title: "Sukses", description: "Kulliyah berhasil diperbarui." });
  };

  const deleteKulliyah = (kulliyahId: string) => {
    setKulliyat(prev => prev.filter(c => c.id !== kulliyahId));
    toast({ title: "Sukses", description: "Kulliyah berhasil dihapus.", variant: 'destructive' });
  };

  const addSantri = (newSantriList: Santri[]) => {
    const existingRegNumbers = new Set(santri.map(s => s.registrationNumber));
    const uniqueNewSantri = newSantriList.filter(s => !existingRegNumbers.has(s.registrationNumber));
    
    setSantri(prev => [...prev, ...uniqueNewSantri]);
    toast({ title: "Sukses", description: `${uniqueNewSantri.length} santri berhasil diimpor.` });
  };

  const updateSantri = (updatedSantri: Santri) => {
    setSantri(prev => prev.map(s => s.id === updatedSantri.id ? updatedSantri : s));
  };
  
  const findSantriByRegNum = (regNum: string) => {
    return santri.find(s => s.registrationNumber === regNum);
  };
  
  const runPlacement = () => {
    const updatedSantri = runPlacementAlgorithm([...santri], [...kulliyat]);
    setSantri(updatedSantri);
    toast({ title: "Penempatan Selesai", description: "Algoritma penempatan otomatis telah selesai." });
  };

  const resetPlacement = () => {
    setSantri(prev => prev.map(s => ({...s, campusId: null})));
    toast({ title: "Penempatan Direset", description: "Semua penempatan santri telah direset." });
  }

  const value = {
    kulliyat,
    santri,
    addKulliyah,
    updateKulliyah,
    deleteKulliyah,
    addSantri,
    updateSantri,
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
