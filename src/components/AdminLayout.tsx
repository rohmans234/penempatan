'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Building, Users, ArrowRightLeft, BookOpenCheck } from 'lucide-react';
import Logo from '@/components/Logo';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const navItems = [
  { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/campuses', icon: Building, label: 'Kulliyat' },
  { href: '/admin/santri', icon: Users, label: 'Santri' },
  { href: '/admin/placement', icon: ArrowRightLeft, label: 'Penempatan' },
];

const AdminSidebar = () => {
  const pathname = usePathname();

  return (
    <aside className="w-64 flex-shrink-0 bg-card border-r flex-col hidden md:flex">
      <div className="h-16 flex items-center px-4 border-b">
        <Logo />
      </div>
      <nav className="flex-1 px-4 py-4 space-y-2">
        {navItems.map((item) => (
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
        ))}
      </nav>
      <div className="mt-auto p-4 border-t">
         <Button variant="outline" className="w-full" asChild>
            <Link href="/">
              <BookOpenCheck className="mr-2 h-4 w-4" /> Tampilan Publik
            </Link>
         </Button>
      </div>
    </aside>
  );
};

export function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AdminSidebar />
      <main className="flex-1 flex flex-col">
        {children}
      </main>
    </div>
  );
}
