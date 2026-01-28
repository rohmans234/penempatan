'use client';

import { ReactNode, useMemo } from 'react';
import { FirebaseProvider } from './provider';
import { initializeFirebase } from './index';

export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  const instances = useMemo(() => initializeFirebase(), []);

  return (
    <FirebaseProvider value={instances}>
      {children}
    </FirebaseProvider>
  );
}
