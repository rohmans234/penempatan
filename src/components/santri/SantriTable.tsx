'use client';

import { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useAppContext } from '@/context/AppContext';
import { Skeleton } from '@/components/ui/skeleton';

export function SantriTable() {
  const { santri: contextSantri, kampusList } = useAppContext();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const santri = isClient ? contextSantri : [];

  const getCampusName = (campusId: string | null) => {
    if (!campusId) return <span className="text-muted-foreground">-</span>;
    const campus = kampusList.find(c => c.id === campusId);
    return campus ? campus.name : <span className="text-destructive">Tidak Diketahui</span>;
  };
  
  const renderSkeleton = () => (
    Array(10).fill(0).map((_, i) => (
      <TableRow key={`skeleton-${i}`}>
        <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
        <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
        <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
        <TableCell><Skeleton className="h-4 w-[60px]" /></TableCell>
        <TableCell><Skeleton className="h-4 w-[50px]" /></TableCell>
        <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
      </TableRow>
    ))
  );

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nama</TableHead>
            <TableHead>No. Pendaftaran</TableHead>
            <TableHead>Asal Daerah</TableHead>
            <TableHead>Gender</TableHead>
            <TableHead>Skor</TableHead>
            <TableHead>Penempatan</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {!isClient ? (
            renderSkeleton()
          ) : santri.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="h-24 text-center">
                Data santri tidak tersedia.
              </TableCell>
            </TableRow>
          ) : (
            santri.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell>{s.registrationNumber}</TableCell>
                <TableCell>{s.asalDaerah}</TableCell>
                <TableCell>
                  <Badge variant={s.gender === 'putra' ? 'default' : 'secondary'}>
                    {s.gender}
                  </Badge>
                </TableCell>
                <TableCell>{s.score}</TableCell>
                <TableCell>{getCampusName(s.campusId)}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
