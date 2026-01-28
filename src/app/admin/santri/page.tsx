'use client';

import { Button } from '@/components/ui/button';
import { SantriTable } from '@/components/santri/SantriTable';
import { Upload } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

export default function SantriPage() {
    const { toast } = useToast();

    const handleImportClick = () => {
        toast({
            title: "Fitur Belum Tersedia",
            description: "Fungsionalitas impor CSV akan tersedia di pembaruan mendatang.",
        })
    }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">Data Santri</h2>
        <Button onClick={handleImportClick}>
          <Upload className="mr-2 h-4 w-4" /> Impor CSV
        </Button>
      </div>
      <SantriTable />
    </div>
  );
}
