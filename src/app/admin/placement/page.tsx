'use client';

import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlacementTable } from '@/components/placement/PlacementTable';
import { useAppContext } from '@/context/AppContext';
import { Bot, RefreshCw } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Santri } from '@/lib/types';

export default function PlacementPage() {
  const { santri, runPlacement, resetPlacement, updateSantri } = useAppContext();
  const { userProfile } = useAuth();

  const { placedSantri, unplacedSantri } = useMemo(() => {
    const placed = santri.filter(s => s.campusId !== null).sort((a,b) => b.score - a.score);
    const unplaced = santri.filter(s => s.campusId === null).sort((a,b) => b.score - a.score);
    return { placedSantri: placed, unplacedSantri: unplaced };
  }, [santri]);

  const handleRunPlacement = () => {
    if (userProfile) {
      runPlacement(userProfile);
    }
  }

  const handleResetPlacement = () => {
    if (userProfile) {
      resetPlacement(userProfile);
    }
  }

  const handlePlacementChange = (santri: Santri, newCampusId: string | null) => {
    if (userProfile) {
      updateSantri({ ...santri, campusId: newCampusId }, userProfile);
    }
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">Tinjau & Koreksi Penempatan</h2>
        <div className="flex gap-2">
            <Button variant="outline" onClick={handleResetPlacement}>
                <RefreshCw className="mr-2 h-4 w-4" /> Reset Semua
            </Button>
            <Button onClick={handleRunPlacement}>
                <Bot className="mr-2 h-4 w-4" /> Jalankan Penempatan Otomatis
            </Button>
        </div>
      </div>
      <p className="text-muted-foreground">
        Tinjau hasil algoritma penempatan. Anda dapat menyesuaikan kampus yang ditetapkan untuk setiap santri secara manual menggunakan menu dropdown di tabel.
      </p>

      <Tabs defaultValue="placed" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="placed">Ditempatkan ({placedSantri.length})</TabsTrigger>
          <TabsTrigger value="unplaced">Belum Ditempatkan ({unplacedSantri.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="placed">
            <PlacementTable santriList={placedSantri} onPlacementChange={handlePlacementChange} />
        </TabsContent>
        <TabsContent value="unplaced">
            <PlacementTable santriList={unplacedSantri} onPlacementChange={handlePlacementChange} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
