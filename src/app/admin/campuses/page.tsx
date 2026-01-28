'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PlusCircle } from 'lucide-react';
import { CampusTable } from '@/components/campuses/CampusTable';
import { CampusForm } from '@/components/campuses/CampusForm';
import { useAppContext } from '@/context/AppContext';
import { Kulliyah } from '@/lib/types';

export default function CampusesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingKulliyah, setEditingKulliyah] = useState<Kulliyah | null>(null);
  const { addKulliyah, updateKulliyah } = useAppContext();

  const handleOpenDialog = (kulliyah: Kulliyah | null = null) => {
    setEditingKulliyah(kulliyah);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setEditingKulliyah(null);
    setIsDialogOpen(false);
  };

  const handleSubmit = (values: Omit<Kulliyah, 'id'>) => {
    if (editingKulliyah) {
      updateKulliyah({ ...editingKulliyah, ...values });
    } else {
      addKulliyah(values);
    }
    handleCloseDialog();
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">Manajemen Kulliyat</h2>
        <Button onClick={() => handleOpenDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" /> Tambah Kulliyah
        </Button>
      </div>
      <CampusTable onEdit={handleOpenDialog} />
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingKulliyah ? 'Edit Kulliyah' : 'Tambah Kulliyah Baru'}</DialogTitle>
          </DialogHeader>
          <CampusForm campus={editingKulliyah} onSubmit={handleSubmit} onClose={handleCloseDialog} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
