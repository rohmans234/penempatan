'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PlusCircle } from 'lucide-react';
import { CampusTable } from '@/components/campuses/CampusTable';
import { CampusForm } from '@/components/campuses/CampusForm';
import { useAppContext } from '@/context/AppContext';
import { Kampus } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';

export default function CampusesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingKampus, setEditingKampus] = useState<Kampus | null>(null);
  const { addKampus, updateKampus } = useAppContext();
  const { userProfile } = useAuth();

  const handleOpenDialog = (kampus: Kampus | null = null) => {
    setEditingKampus(kampus);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setEditingKampus(null);
    setIsDialogOpen(false);
  };

  const handleSubmit = (values: Omit<Kampus, 'id'>) => {
    if (!userProfile) return;
    if (editingKampus) {
      updateKampus({ ...editingKampus, ...values }, userProfile);
    } else {
      addKampus(values, userProfile);
    }
    handleCloseDialog();
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">Manajemen Kampus</h2>
        <Button onClick={() => handleOpenDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" /> Tambah Kampus
        </Button>
      </div>
      <CampusTable onEdit={handleOpenDialog} />
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingKampus ? 'Edit Kampus' : 'Tambah Kampus Baru'}</DialogTitle>
          </DialogHeader>
          <CampusForm campus={editingKampus} onSubmit={handleSubmit} onClose={handleCloseDialog} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
