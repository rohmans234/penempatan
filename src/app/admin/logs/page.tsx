'use client';

import { useState, useEffect } from 'react';
import { ActivityLog, UserProfile } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { ActivityLogTable } from '@/components/logs/ActivityLogTable';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Loader2, ServerOff } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function LogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  const { userProfile, isLocalMode } = useAuth();
  const firestore = useFirestore();
  const router = useRouter();

  // Authorization check
  useEffect(() => {
    if (userProfile && userProfile.role !== 'superadmin') {
      router.replace('/admin/dashboard');
    }
  }, [userProfile, router]);

  useEffect(() => {
    if (!firestore || isLocalMode) {
      setLoading(false);
      return;
    }
    setLoading(true);
    
    const logsRef = collection(firestore, 'activityLogs');
    const q = query(logsRef, orderBy('timestamp', 'desc'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const logsData: ActivityLog[] = [];
      querySnapshot.forEach((doc) => {
        logsData.push({ id: doc.id, ...doc.data() } as ActivityLog);
      });
      setLogs(logsData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching logs: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [firestore, isLocalMode]);

  if (userProfile?.role !== 'superadmin') {
    return (
       <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-4">Mengarahkan...</p>
      </div>
    );
  }

  if (isLocalMode) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight font-headline">Log Aktivitas Admin</h2>
        </div>
         <Card className="mt-8">
            <CardHeader className="text-center">
                <div className="mx-auto bg-muted rounded-full p-4 w-fit">
                    <ServerOff className="h-12 w-12 text-muted-foreground" />
                </div>
            </CardHeader>
            <CardContent className="text-center">
                <h3 className="text-xl font-semibold">Mode Lokal Aktif</h3>
                <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                    Log aktivitas tidak tersedia karena aplikasi berjalan tanpa koneksi Firebase. 
                    Silakan konfigurasikan file <code className="bg-muted px-1 py-0.5 rounded text-sm">src/firebase/config.ts</code> untuk mengaktifkan fitur ini.
                </p>
            </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">Log Aktivitas Admin</h2>
      </div>
      <p className="text-muted-foreground">
        Daftar semua aktivitas yang dilakukan oleh admin di dalam sistem.
      </p>
      <ActivityLogTable logs={logs} loading={loading} />
    </div>
  );
}
