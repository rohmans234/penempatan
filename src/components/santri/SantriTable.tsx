'use client';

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

export function SantriTable() {
  const { santri, campuses } = useAppContext();

  const getCampusName = (campusId: string | null) => {
    if (!campusId) return <span className="text-muted-foreground">-</span>;
    const campus = campuses.find(c => c.id === campusId);
    return campus ? campus.name : <span className="text-destructive">Unknown</span>;
  };

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Registration No.</TableHead>
            <TableHead>Gender</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Placement</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {santri.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center">
                No santri data available.
              </TableCell>
            </TableRow>
          ) : (
            santri.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell>{s.registrationNumber}</TableCell>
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
