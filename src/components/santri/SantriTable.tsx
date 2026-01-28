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
import { Santri } from '@/lib/types';
import { MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';


interface SantriTableProps {
  onEdit: (santri: Santri) => void;
}

export function SantriTable({ onEdit }: SantriTableProps) {
  const { santri: contextSantri, kampusList, deleteSantri } = useAppContext();
  const [isClient, setIsClient] = useState(false);
  const [deleteCandidate, setDeleteCandidate] = useState<Santri | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const santri = isClient ? contextSantri : [];

  const getCampusName = (campusId: string | null) => {
    if (!campusId) return <span className="text-muted-foreground">-</span>;
    const campus = kampusList.find(c => c.id === campusId);
    return campus ? campus.name : <span className="text-destructive">Tidak Diketahui</span>;
  };

  const handleDelete = () => {
    if (deleteCandidate) {
      deleteSantri(deleteCandidate.id);
      setDeleteCandidate(null);
    }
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
        <TableCell><Skeleton className="h-8 w-8" /></TableCell>
      </TableRow>
    ))
  );

  return (
    <>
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
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!isClient ? (
              renderSkeleton()
            ) : santri.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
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
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Buka menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(s)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setDeleteCandidate(s)} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Hapus
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!deleteCandidate} onOpenChange={() => setDeleteCandidate(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. Ini akan menghapus data santri "{deleteCandidate?.name}" secara permanen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
