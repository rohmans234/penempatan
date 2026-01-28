import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { LogIn, Megaphone } from 'lucide-react';
import Logo from '@/components/Logo';
import { ResultChecker } from '@/components/ResultChecker';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="flex items-center justify-between px-4 sm:px-6 md:px-8 h-20 shrink-0">
        <Logo />
        <Button variant="outline" asChild>
          <Link href="/admin/dashboard">
            <LogIn className="mr-2 h-4 w-4" />
            Login Staff
          </Link>
        </Button>
      </header>
      
      <main className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center rounded-full bg-accent text-accent-foreground px-4 py-1.5 text-sm font-semibold mb-6">
                <Megaphone className="mr-2 h-4 w-4" />
                Hasil Penempatan Resmi Telah Diumumkan!
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight font-headline">
                Cek Hasil Penempatan
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-xl mx-auto">
                Silakan masukkan nomor pendaftaran calon santri untuk melihat hasil keputusan penempatan kampus.
            </p>
            <ResultChecker />
        </div>
      </main>

      <footer className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 md:px-8 py-6 text-sm text-muted-foreground shrink-0 border-t">
        <p className="text-center sm:text-left">&copy; {new Date().getFullYear()} Pondok Modern Darussalam Gontor. All rights reserved.</p>
        <div className="flex gap-6">
          <Link href="#" className="hover:text-primary transition-colors">Official Website</Link>
          <Link href="#" className="hover:text-primary transition-colors">Bantuan</Link>
          <Link href="#" className="hover:text-primary transition-colors">Kontak Kami</Link>
        </div>
      </footer>
    </div>
  );
}
