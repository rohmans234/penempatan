'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PlusCircle, Loader2, ServerOff } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { UserForm, UserFormValues } from '@/components/users/UserForm';
import { UserTable } from '@/components/users/UserTable';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useAppContext } from '@/context/AppContext';

export default function UsersPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const { createUserWithRole, userProfile, isLocalMode } = useAuth();
  const { users, loading } = useAppContext();
  const router = useRouter();
  
  // Authorization check
  useEffect(() => {
    if (userProfile && userProfile.role !== 'superadmin') {
      router.replace('/admin/dashboard');
    }
  }, [userProfile, router]);


  const handleCloseDialog = () => {
    setIsDialogOpen(false);
  };

  const handleSubmit = async (values: UserFormValues) => {
    await createUserWithRole(values.email, values.password, values.role as 'admin' | 'superadmin');
    handleCloseDialog();
  };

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
          <h2 className="text-3xl font-bold tracking-tight font-headline">Manajemen Pengguna Admin</h2>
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
                    Manajemen pengguna tidak tersedia karena aplikasi belum terhubung ke Supabase.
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
        <h2 className="text-3xl font-bold tracking-tight font-headline">Manajemen Pengguna Admin</h2>
        <Button onClick={() => setIsDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" /> Tambah Admin
        </Button>
      </div>
      <UserTable users={users} loading={loading} />
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Tambah Admin Baru</DialogTitle>
          </DialogHeader>
          <UserForm onSubmit={handleSubmit} onClose={handleCloseDialog} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
