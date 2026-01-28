'use client';

import { Pie, PieChart, ResponsiveContainer, Cell, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartTooltipContent } from '@/components/ui/chart';
import { useAppContext } from '@/context/AppContext';
import { useMemo } from 'react';

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))'];

export function GenderDistributionChart() {
  const { santri } = useAppContext();

  const chartData = useMemo(() => {
    const putraCount = santri.filter(s => s.gender === 'putra').length;
    const putriCount = santri.filter(s => s.gender === 'putri').length;
    return [
      { name: 'Putra', value: putraCount },
      { name: 'Putri', value: putriCount },
    ];
  }, [santri]);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Distribusi Gender</CardTitle>
        <CardDescription>Total jumlah santri berdasarkan gender.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Tooltip
              cursor={{ fill: 'hsl(var(--muted))' }}
              content={<ChartTooltipContent indicator="dot" />}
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
              fill="#8884d8"
              paddingAngle={5}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
             <Legend wrapperStyle={{fontSize: "0.875rem"}}/>
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
