import React from 'react';
import { RadialBarChart, RadialBar, PolarAngleAxis } from 'recharts';

export default function ScoreGauge({ value, label, color = '#3b82f6' }) {
  const data = [{ name: label, value }];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-40">
        <RadialBarChart
          width={160}
          height={160}
          cx={80}
          cy={80}
          innerRadius={55}
          outerRadius={75}
          barSize={10}
          data={data}
          startAngle={90}
          endAngle={-270}
        >
          <PolarAngleAxis
            type="number"
            domain={[0, 100]}
            angleAxisId={0}
            tick={false}
          />
          <RadialBar
            background={{ fill: 'currentColor' }}
            dataKey="value"
            cornerRadius={10}
            fill={color}
            className="text-slate-100 dark:text-slate-800"
          />
        </RadialBarChart>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {value}%
          </span>
        </div>
      </div>

      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-2">
        {label}
      </p>
    </div>
  );
}