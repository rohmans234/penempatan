'use client';

import { useMemo } from 'react';
import { Users, Building, UserCheck, UserX } from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { CampusDistributionChart } from '@/components/dashboard/CampusDistributionChart';
import { GenderDistributionChart } from '@/components/dashboard/GenderDistributionChart';
import { useAppContext } from '@/context/AppContext';

export default function DashboardPage() {
  const { santri, kulliyat } = useAppContext();

  const stats = useMemo(() => {
    const totalSantri = santri.length;
    const totalKulliyat = kulliyat.length;
    const placedSantri = santri.filter(s => s.campusId !== null).length;
    const unplacedSantri = totalSantri - placedSantri;
    return { totalSantri, totalKulliyat, placedSantri, unplacedSantri };
  }, [santri, kulliyat]);

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">Dashboard</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Santri" value={stats.totalSantri} icon={Users} />
        <StatCard title="Total Kulliyat" value={stats.totalKulliyat} icon={Building} />
        <StatCard title="Santri Ditempatkan" value={stats.placedSantri} icon={UserCheck} />
        <StatCard title="Santri Belum Ditempatkan" value={stats.unplacedSantri} icon={UserX} />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-12 lg:col-span-4">
           <CampusDistributionChart />
        </div>
        <div className="col-span-12 lg:col-span-3">
           <GenderDistributionChart />
        </div>
      </div>
    </div>
  );
}
