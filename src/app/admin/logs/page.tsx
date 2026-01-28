'use client';

import { useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { ActivityLogTable } from '@/components/logs/ActivityLogTable';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

export default function LogsPage() {
  const { userProfile, isLocalMode } = useAuth();
  const { logs, loading } = useAppContext();
  const router = useRouter();

  useEffect(() => {
    if (userProfile && userProfile.role !== 'superadmin') {
      router.replace('/admin/dashboard');
    }
  }, [userProfile, router]);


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
        {isLocalMode && (
          <Alert variant="destructive">
            <AlertTitle>Mode Lokal Aktif</AlertTitle>
            <AlertDescription>
              Pencatatan aktivitas dinonaktifkan. Hubungkan aplikasi ke Supabase untuk melihat log.
            </AlertDescription>
          </Alert>
        )}
      <ActivityLogTable logs={logs} loading={loading} />
    </div>
  );
}
