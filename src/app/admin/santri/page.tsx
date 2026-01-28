'use client';

import { Button } from '@/components/ui/button';
import { SantriTable } from '@/components/santri/SantriTable';
import { Upload } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

export default function SantriPage() {
    const { toast } = useToast();

    const handleImportClick = () => {
        toast({
            title: "Feature Not Implemented",
            description: "CSV import functionality will be available in a future update.",
        })
    }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">Santri Data</h2>
        <Button onClick={handleImportClick}>
          <Upload className="mr-2 h-4 w-4" /> Import CSV
        </Button>
      </div>
      <SantriTable />
    </div>
  );
}
