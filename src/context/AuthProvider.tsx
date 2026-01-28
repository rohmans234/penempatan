'use client';
import { AuthProvider as AuthProviderInternal, useAuth as useAuthInternal } from '@/hooks/use-auth';
import { ReactNode } from 'react';

export function AuthProvider({ children }: { children: ReactNode }) {
    return <AuthProviderInternal>{children}</AuthProviderInternal>;
}

export const useAuth = useAuthInternal;
