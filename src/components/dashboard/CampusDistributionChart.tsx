'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartTooltipContent } from '@/components/ui/chart';
import { useAppContext } from '@/context/AppContext';
import { useMemo } from 'react';

export function CampusDistributionChart() {
  const { santri, kulliyat } = useAppContext();

  const chartData = useMemo(() => {
    const activeKulliyat = kulliyat.filter(c => c.status === 'active');
    return activeKulliyat.map(kulliyah => {
      const placedCount = santri.filter(s => s.campusId === kulliyah.id).length;
      return {
        name: kulliyah.name.replace('Kulliyah ', '').replace('Putra', 'P').replace('Putri', 'W'),
        Ditempatkan: placedCount,
        Kuota: kulliyah.quota,
      };
    });
  }, [santri, kulliyat]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Distribusi Kulliyat</CardTitle>
        <CardDescription>Jumlah santri yang ditempatkan di setiap kulliyah aktif.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} interval={0} stroke="hsl(var(--muted-foreground))" fontSize={12}/>
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
            <Tooltip
              cursor={{ fill: 'hsl(var(--muted))' }}
              content={<ChartTooltipContent indicator="dot" />}
            />
            <Legend wrapperStyle={{fontSize: "0.875rem"}}/>
            <Bar dataKey="Ditempatkan" fill="hsl(var(--primary))" name="Ditempatkan" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Kuota" fill="hsl(var(--accent))" name="Kuota" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
