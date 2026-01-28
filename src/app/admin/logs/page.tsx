'use client';

import { useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { ActivityLogTable } from '@/components/logs/ActivityLogTable';
import { useRouter } from 'next/navigation';
import { Loader2, ServerOff } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppContext } from '@/context/AppContext';

export default function LogsPage() {
  const { userProfile, isLocalMode } = useAuth();
  const { logs, loading } = useAppContext();
  const router = useRouter();

  // Authorization check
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
                    Log aktivitas tidak tersedia karena aplikasi belum terhubung ke Supabase. 
                    Silakan konfigurasikan file <code className="bg-muted px-1 py-0.5 rounded text-sm">.env.local</code> untuk mengaktifkan fitur ini.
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
