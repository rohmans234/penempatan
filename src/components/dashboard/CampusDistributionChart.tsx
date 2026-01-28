'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartTooltipContent } from '@/components/ui/chart';
import { useAppContext } from '@/context/AppContext';
import { useMemo } from 'react';

export function CampusDistributionChart() {
  const { santri, campuses } = useAppContext();

  const chartData = useMemo(() => {
    const activeCampuses = campuses.filter(c => c.status === 'active');
    return activeCampuses.map(campus => {
      const placedCount = santri.filter(s => s.campusId === campus.id).length;
      return {
        name: campus.name.replace('Kampus ', '').replace('Putra', 'P').replace('Putri', 'W'),
        placed: placedCount,
        quota: campus.quota,
      };
    });
  }, [santri, campuses]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Campus Distribution</CardTitle>
        <CardDescription>Number of santri placed in each active campus.</CardDescription>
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
            <Bar dataKey="placed" fill="hsl(var(--primary))" name="Placed" radius={[4, 4, 0, 0]} />
            <Bar dataKey="quota" fill="hsl(var(--accent))" name="Quota" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
