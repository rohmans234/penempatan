'use client';

import { Pie, PieChart, Cell, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { useAppContext } from '@/context/AppContext';
import { useMemo } from 'react';

const chartConfig = {
  Putra: {
    label: 'Putra',
    color: 'hsl(var(--chart-1))',
  },
  Putri: {
    label: 'Putri',
    color: 'hsl(var(--chart-2))',
  },
} satisfies ChartConfig;

export function GenderDistributionChart() {
  const { santri } = useAppContext();

  const chartData = useMemo(() => {
    const putraCount = santri.filter(s => s.gender === 'putra').length;
    const putriCount = santri.filter(s => s.gender === 'putri').length;
    return [
      { name: 'Putra', value: putraCount, fill: 'var(--color-Putra)' },
      { name: 'Putri', value: putriCount, fill: 'var(--color-Putri)' },
    ];
  }, [santri]);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Distribusi Gender</CardTitle>
        <CardDescription>Total jumlah santri berdasarkan gender.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="w-full h-[300px]">
          <PieChart accessibilityLayer>
            <Tooltip
              cursor={{ fill: 'hsl(var(--muted))' }}
              content={<ChartTooltipContent indicator="dot" nameKey="name" />}
            />
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                return (
                  <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                    {`${(percent * 100).toFixed(0)}%`}
                  </text>
                );
              }}
              outerRadius={110}
              innerRadius={60}
              paddingAngle={5}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
             <Legend wrapperStyle={{fontSize: "0.875rem"}}/>
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
