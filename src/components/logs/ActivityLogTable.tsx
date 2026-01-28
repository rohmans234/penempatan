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
import { ActivityLog } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

interface ActivityLogTableProps {
  logs: ActivityLog[];
  loading: boolean;
}

export function ActivityLogTable({ logs, loading }: ActivityLogTableProps) {
  const renderSkeleton = () => (
    Array(10).fill(0).map((_, i) => (
      <TableRow key={`skeleton-${i}`}>
        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
        <TableCell><Skeleton className="h-4 w-40" /></TableCell>
        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
        <TableCell><Skeleton className="h-4 w-48" /></TableCell>
      </TableRow>
    ))
  );

  const getActionBadge = (action: ActivityLog['action']) => {
      switch(action) {
          case 'create': return <Badge variant="secondary">{action}</Badge>;
          case 'update': return <Badge variant="outline">{action}</Badge>;
          case 'delete': return <Badge variant="destructive">{action}</Badge>;
          case 'placement': return <Badge>{action}</Badge>;
          case 'reset': return <Badge variant="destructive">{action}</Badge>;
          default: return <Badge>{action}</Badge>;
      }
  }

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Waktu</TableHead>
            <TableHead>Admin</TableHead>
            <TableHead>Aksi</TableHead>
            <TableHead>Entitas</TableHead>
            <TableHead>Detail</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            renderSkeleton()
          ) : logs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center">
                Belum ada aktivitas.
              </TableCell>
            </TableRow>
          ) : (
            logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>
                  {log.timestamp ? format(new Date(log.timestamp), 'dd MMM yyyy, HH:mm:ss', { locale: id }) : '-'}
                </TableCell>
                <TableCell className="font-medium">{log.admin_email}</TableCell>
                <TableCell>{getActionBadge(log.action)}</TableCell>
                <TableCell className="capitalize">{log.entity}</TableCell>
                <TableCell>
                    {log.details?.name ? `${log.details.name} (ID: ${log.entity_id})` : log.entity_id || '-'}
                    {log.details?.type === 'bulk' && `Impor massal (${log.details.count} data)`}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
