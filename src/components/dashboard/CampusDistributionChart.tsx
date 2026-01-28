'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { useAppContext } from '@/context/AppContext';
import { useMemo } from 'react';

const chartConfig = {
  Ditempatkan: {
    label: "Ditempatkan",
    color: "hsl(var(--primary))",
  },
  Kuota: {
    label: "Kuota",
    color: "hsl(var(--accent))",
  },
} satisfies ChartConfig;

export function CampusDistributionChart() {
  const { santri, kampusList } = useAppContext();

  const chartData = useMemo(() => {
    const activeKampus = kampusList.filter(c => c.status === 'active');
    return activeKampus.map(kampus => {
      const placedCount = santri.filter(s => s.campusId === kampus.id).length;
      return {
        name: kampus.name.replace('Kampus ', '').replace('Putra', 'P').replace('Putri', 'W'),
        Ditempatkan: placedCount,
        Kuota: kampus.quota,
      };
    });
  }, [santri, kampusList]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Distribusi Kampus</CardTitle>
        <CardDescription>Jumlah santri yang ditempatkan di setiap kampus aktif.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <BarChart accessibilityLayer data={chartData}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} interval={0} stroke="hsl(var(--muted-foreground))" fontSize={12}/>
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
            <Tooltip
              cursor={{ fill: 'hsl(var(--muted))' }}
              content={<ChartTooltipContent indicator="dot" />}
            />
            <Legend wrapperStyle={{fontSize: "0.875rem"}}/>
            <Bar dataKey="Ditempatkan" fill="var(--color-Ditempatkan)" name="Ditempatkan" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Kuota" fill="var(--color-Kuota)" name="Kuota" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
