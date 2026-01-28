'use client';

import { useState, useEffect } from 'react';
import { ActivityLog, UserProfile } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { ActivityLogTable } from '@/components/logs/ActivityLogTable';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function LogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  const { userProfile } = useAuth();
  const firestore = useFirestore();
  const router = useRouter();

  // Authorization check
  useEffect(() => {
    if (userProfile && userProfile.role !== 'superadmin') {
      router.replace('/admin/dashboard');
    }
  }, [userProfile, router]);

  useEffect(() => {
    if (!firestore) return;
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
  }, [firestore]);

  if (userProfile?.role !== 'superadmin') {
    return (
       <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-4">Mengarahkan...</p>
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
