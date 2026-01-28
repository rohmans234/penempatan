'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PlusCircle } from 'lucide-react';
import { CampusTable } from '@/components/campuses/CampusTable';
import { CampusForm } from '@/components/campuses/CampusForm';
import { useAppContext } from '@/context/AppContext';
import { Campus } from '@/lib/types';

export default function CampusesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCampus, setEditingCampus] = useState<Campus | null>(null);
  const { addCampus, updateCampus } = useAppContext();

  const handleOpenDialog = (campus: Campus | null = null) => {
    setEditingCampus(campus);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setEditingCampus(null);
    setIsDialogOpen(false);
  };

  const handleSubmit = (values: Omit<Campus, 'id'>) => {
    if (editingCampus) {
      updateCampus({ ...editingCampus, ...values });
    } else {
      addCampus(values);
    }
    handleCloseDialog();
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">Campus Management</h2>
        <Button onClick={() => handleOpenDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Campus
        </Button>
      </div>
      <CampusTable onEdit={handleOpenDialog} />
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingCampus ? 'Edit Campus' : 'Add New Campus'}</DialogTitle>
          </DialogHeader>
          <CampusForm campus={editingCampus} onSubmit={handleSubmit} onClose={handleCloseDialog} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
