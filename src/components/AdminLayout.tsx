'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Building, Users, ArrowRightLeft, BookOpenCheck, LogOut, FileText, UserPlus } from 'lucide-react';
import Logo from '@/components/Logo';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';

const navItems = [
  { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'superadmin'] },
  { href: '/admin/campuses', icon: Building, label: 'Kampus', roles: ['admin', 'superadmin'] },
  { href: '/admin/santri', icon: Users, label: 'Santri', roles: ['admin', 'superadmin'] },
  { href: '/admin/placement', icon: ArrowRightLeft, label: 'Penempatan', roles: ['admin', 'superadmin'] },
  { href: '/admin/users', icon: UserPlus, label: 'Manajemen Admin', roles: ['superadmin'] },
  { href: '/admin/logs', icon: FileText, label: 'Log Aktivitas', roles: ['superadmin'] },
];

const AdminSidebar = () => {
  const pathname = usePathname();
  const { userProfile, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <aside className="w-64 flex-shrink-0 bg-card border-r flex-col hidden md:flex">
      <div className="h-16 flex items-center px-4 border-b">
        <Logo />
      </div>
      <nav className="flex-1 px-4 py-4 space-y-2">
        {navItems.map((item) => (
          userProfile && item.roles.includes(userProfile.role) && (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-secondary',
                pathname.startsWith(item.href) && 'bg-secondary text-primary font-semibold'
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        ))}
      </nav>
      <div className="mt-auto p-4 space-y-2 border-t">
         <Button variant="outline" className="w-full" asChild>
            <Link href="/">
              <BookOpenCheck className="mr-2 h-4 w-4" /> Tampilan Publik
            </Link>
         </Button>
         <Button variant="ghost" className="w-full" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" /> Keluar
         </Button>
      </div>
    </aside>
  );
};

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { userProfile } = useAuth();
  if (!userProfile) return null;

  return (
    <div className="flex min-h-screen w-full bg-background">
      <AdminSidebar />
      <main className="flex-1 flex flex-col">
        {children}
      </main>
    </div>
  );
}
