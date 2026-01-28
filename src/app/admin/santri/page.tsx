'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { SantriTable } from '@/components/santri/SantriTable';
import { Upload, PlusCircle } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { useAppContext } from '@/context/AppContext';
import * as Papa from 'papaparse';
import { Santri } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { SantriForm } from '@/components/santri/SantriForm';

export default function SantriPage() {
    const { toast } = useToast();
    const { addSantri, bulkAddSantri, santri, updateSantri } = useAppContext();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingSantri, setEditingSantri] = useState<Santri | null>(null);

    const handleOpenDialog = (santri: Santri | null = null) => {
        setEditingSantri(santri);
        setIsDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setEditingSantri(null);
        setIsDialogOpen(false);
    };

    const handleSubmit = (values: Omit<Santri, 'id' | 'campusId' | 'registrationNumber'>) => {
        if (editingSantri) {
            updateSantri({ ...editingSantri, ...values });
        } else {
            addSantri(values);
        }
        handleCloseDialog();
    };


    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                try {
                    const latestRegNumber = santri.reduce((max, s) => {
                        const num = parseInt(s.registrationNumber.substring(4));
                        return num > max ? num : max;
                    }, 0);

                    const newSantriList: Santri[] = results.data.map((row: any, index) => {
                        if (!row.name || !row.gender || !row.asalDaerah || !row.score) {
                            throw new Error(`Baris ${index + 2} tidak valid. Pastikan ada kolom name, gender, asalDaerah, dan score.`);
                        }
                        
                        const newRegNumber = latestRegNumber + index + 1;

                        return {
                            id: `s_import_${new Date().getTime()}_${index}`,
                            registrationNumber: `2024${String(newRegNumber).padStart(3, '0')}`,
                            name: row.name,
                            gender: row.gender.toLowerCase() === 'putra' ? 'putra' : 'putri',
                            asalDaerah: row.asalDaerah,
                            score: parseInt(row.score, 10),
                            campusId: null,
                        };
                    });
                    
                    bulkAddSantri(newSantriList);

                } catch (error: any) {
                    toast({
                        variant: "destructive",
                        title: "Gagal Mengimpor CSV",
                        description: error.message || "Pastikan format file CSV sudah benar.",
                    });
                }
            },
            error: (error: any) => {
                toast({
                    variant: "destructive",
                    title: "Gagal Mem-parsing CSV",
                    description: error.message,
                });
            }
        });

        if(event.target) {
            event.target.value = '';
        }
    };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">Data Santri</h2>
        <div className="flex items-center gap-2">
            <Button onClick={() => handleOpenDialog()}>
                <PlusCircle className="mr-2 h-4 w-4" /> Tambah Santri
            </Button>
            <Button onClick={handleImportClick}>
              <Upload className="mr-2 h-4 w-4" /> Impor CSV
            </Button>
        </div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept=".csv"
        />
      </div>
      <SantriTable onEdit={handleOpenDialog} />
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingSantri ? 'Edit Data Santri' : 'Tambah Santri Baru'}</DialogTitle>
          </DialogHeader>
          <SantriForm santri={editingSantri} onSubmit={handleSubmit} onClose={handleCloseDialog} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
