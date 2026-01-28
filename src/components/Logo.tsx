import React from 'react';
import { cn } from '@/lib/utils';

const Logo = ({ className }: { className?: string }) => (
  <div className={cn('flex items-center gap-4', className)}>
    <div className="bg-primary rounded-md p-2">
        <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6 text-primary-foreground"
        >
            <path d="M4 22V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14" />
            <path d="M12 2L12 6" />
            <path d="M18 6a6 6 0 0 0-12 0" />
        </svg>
    </div>
    <div>
        <p className="font-bold text-lg leading-tight font-headline">Pondok Modern Darussalam Gontor</p>
        <p className="text-sm text-muted-foreground leading-tight">Sistem Penempatan Santri Baru</p>
    </div>
  </div>
);

export default Logo;
