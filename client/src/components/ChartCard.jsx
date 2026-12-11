import React from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6', '#06b6d4'];

export const ChartCard = ({
  title,
  subtitle,
  data = [],
  dataKey,
  xKey,
  type = 'bar',
  colors = COLORS,
  height = 250,
  className = '',
}) => {
  if (!data.length) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[250px] flex items-center justify-center text-slate-400 text-sm">
            No data available
          </div>
        </CardContent>
      </Card>
    );
  }

  const ChartComponent = type === 'line' ? LineChart : BarChart;
  const SeriesComponent = type === 'line' ? Line : Bar;

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ChartComponent data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey={xKey}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                domain={['auto', 'dataMax']}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                }}
                labelStyle={{ color: '#1e293b', fontWeight: 600 }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Legend
                wrapperStyle={{ paddingTop: '10px' }}
                formatter={(value) => (
                  <span style={{ fontSize: '12px', color: '#475569' }}>{value}</span>
                )}
              />
              {Array.isArray(dataKey)
                ? dataKey.map((key, index) => (
                    <SeriesComponent
                      key={key}
                      type={type === 'line' ? 'monotone' : undefined}
                      dataKey={key}
                      name={key}
                      stroke={colors[index % colors.length]}
                      fill={colors[index % colors.length]}
                      dot={type === 'line' ? { r: 4, strokeWidth: 2 } : false}
                      activeDot={type === 'line' ? { r: 6, strokeWidth: 2 } : false}
                    />
                  ))
                : (
                    <SeriesComponent
                      dataKey={dataKey}
                      name={dataKey}
                      fill={colors[0]}
                      radius={[4, 4, 0, 0]}
                    >
                      {data.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={colors[index % colors.length]}
                        />
                      ))}
                    </SeriesComponent>
                  )}
            </ChartComponent>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default ChartCard;