'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useAppContext } from '@/context/AppContext';
import { Santri } from '@/lib/types';
import { useMemo } from 'react';

interface PlacementTableProps {
  santriList: Santri[];
}

export function PlacementTable({ santriList }: PlacementTableProps) {
  const { kulliyat, updateSantri } = useAppContext();

  const handlePlacementChange = (santriId: string, newCampusId: string) => {
    const santriToUpdate = santriList.find(s => s.id === santriId);
    if (santriToUpdate) {
      updateSantri({ ...santriToUpdate, campusId: newCampusId === 'unplaced' ? null : newCampusId });
    }
  };

  const relevantKulliyat = useMemo(() => {
    return kulliyat.filter(c => c.status === 'active');
  }, [kulliyat]);

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nama</TableHead>
            <TableHead>Gender</TableHead>
            <TableHead>Skor</TableHead>
            <TableHead className="w-[250px]">Kulliyah Penempatan</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {santriList.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center">
                Tidak ada santri dalam kategori ini.
              </TableCell>
            </TableRow>
          ) : (
            santriList.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell>
                  <Badge variant={s.gender === 'putra' ? 'default' : 'secondary'}>
                    {s.gender}
                  </Badge>
                </TableCell>
                <TableCell>{s.score}</TableCell>
                <TableCell>
                  <Select
                    value={s.campusId ?? 'unplaced'}
                    onValueChange={(value) => handlePlacementChange(s.id, value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih kulliyah" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unplaced">
                        <span className="text-muted-foreground">-- Belum Ditempatkan --</span>
                      </SelectItem>
                      {relevantKulliyat
                        .filter(c => c.gender === s.gender)
                        .map(c => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
