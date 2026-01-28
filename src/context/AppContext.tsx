'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Campus, Santri } from '@/lib/types';
import { initialCampuses, initialSantri } from '@/lib/data';
import { runPlacementAlgorithm } from '@/lib/placement';
import { useToast } from "@/hooks/use-toast";

interface AppContextType {
  campuses: Campus[];
  santri: Santri[];
  addCampus: (campus: Omit<Campus, 'id'>) => void;
  updateCampus: (campus: Campus) => void;
  deleteCampus: (campusId: string) => void;
  addSantri: (newSantriList: Santri[]) => void;
  updateSantri: (santri: Santri) => void;
  findSantriByRegNum: (regNum: string) => Santri | undefined;
  runPlacement: () => void;
  resetPlacement: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [campuses, setCampuses] = useState<Campus[]>(initialCampuses);
  const [santri, setSantri] = useState<Santri[]>(initialSantri);
  const { toast } = useToast();

  const addCampus = (campus: Omit<Campus, 'id'>) => {
    const newCampus = { ...campus, id: `c${new Date().getTime()}` };
    setCampuses(prev => [...prev, newCampus]);
    toast({ title: "Success", description: "Campus added successfully." });
  };

  const updateCampus = (updatedCampus: Campus) => {
    setCampuses(prev => prev.map(c => c.id === updatedCampus.id ? updatedCampus : c));
    toast({ title: "Success", description: "Campus updated successfully." });
  };

  const deleteCampus = (campusId: string) => {
    setCampuses(prev => prev.filter(c => c.id !== campusId));
    toast({ title: "Success", description: "Campus deleted successfully.", variant: 'destructive' });
  };

  const addSantri = (newSantriList: Santri[]) => {
    const existingRegNumbers = new Set(santri.map(s => s.registrationNumber));
    const uniqueNewSantri = newSantriList.filter(s => !existingRegNumbers.has(s.registrationNumber));
    
    setSantri(prev => [...prev, ...uniqueNewSantri]);
    toast({ title: "Success", description: `${uniqueNewSantri.length} santri imported successfully.` });
  };

  const updateSantri = (updatedSantri: Santri) => {
    setSantri(prev => prev.map(s => s.id === updatedSantri.id ? updatedSantri : s));
  };
  
  const findSantriByRegNum = (regNum: string) => {
    return santri.find(s => s.registrationNumber === regNum);
  };
  
  const runPlacement = () => {
    const updatedSantri = runPlacementAlgorithm([...santri], [...campuses]);
    setSantri(updatedSantri);
    toast({ title: "Placement Complete", description: "The automatic placement algorithm has finished." });
  };

  const resetPlacement = () => {
    setSantri(prev => prev.map(s => ({...s, campusId: null})));
    toast({ title: "Placement Reset", description: "All santri placements have been reset." });
  }

  const value = {
    campuses,
    santri,
    addCampus,
    updateCampus,
    deleteCampus,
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
