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
import { SantriForm, SantriFormValues } from '@/components/santri/SantriForm';
import { useAuth } from '@/hooks/use-auth';

export default function SantriPage() {
    const { toast } = useToast();
    const { addSantri, bulkAddSantri, santri, updateSantri } = useAppContext();
    const { userProfile } = useAuth();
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

    const handleSubmit = (values: SantriFormValues) => {
        if (!userProfile) return;
        const score = Math.round((values.nilai_bind + values.nilai_imla + values.nilai_alqu + values.nilai_berh) / 4);

        if (editingSantri) {
            updateSantri({ ...editingSantri, ...values, score }, userProfile);
        } else {
            addSantri({ ...values, score }, userProfile);
        }
        handleCloseDialog();
    };


    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !userProfile) return;

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                try {
                    const latestRegNumber = (santri || []).reduce((max, s) => {
                        const num = parseInt(s.registrationNumber.substring(4));
                        return num > max ? num : max;
                    }, 0);

                    const newSantriList: Omit<Santri, 'id'>[] = results.data.map((row: any, index) => {
                        const requiredColumns = ['name', 'gender', 'asalDaerah', 'nilai_bind', 'nilai_imla', 'nilai_alqu', 'nilai_berh'];
                        for (const col of requiredColumns) {
                            if (row[col] === undefined || row[col] === '') {
                                throw new Error(`Baris ${index + 2} tidak valid. Pastikan ada kolom ${requiredColumns.join(', ')} dan tidak kosong.`);
                            }
                        }
                        
                        const newRegNumber = latestRegNumber + index + 1;

                        const nilai_bind = parseInt(row.nilai_bind, 10);
                        const nilai_imla = parseInt(row.nilai_imla, 10);
                        const nilai_alqu = parseInt(row.nilai_alqu, 10);
                        const nilai_berh = parseInt(row.nilai_berh, 10);
                        const score = Math.round((nilai_bind + nilai_imla + nilai_alqu + nilai_berh) / 4);

                        return {
                            registrationNumber: `2024${String(newRegNumber).padStart(3, '0')}`,
                            name: row.name,
                            gender: row.gender.toLowerCase() === 'putra' ? 'putra' : 'putri',
                            asalDaerah: row.asalDaerah,
                            score,
                            nilai_bind,
                            nilai_imla,
                            nilai_alqu,
                            nilai_berh,
                            campusId: null,
                        };
                    });
                    
                    bulkAddSantri(newSantriList, userProfile);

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
