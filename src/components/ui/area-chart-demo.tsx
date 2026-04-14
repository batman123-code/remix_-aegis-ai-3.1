import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AreaChartProps {
  data: any[];
}

export default function AnimatedHighlightedAreaChart({ data }: AreaChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
      >
        <defs>
          <linearGradient id="colorDesktop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
          </linearGradient>
          <linearGradient id="colorMobile" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#60A5FA" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#60A5FA" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
        <XAxis dataKey="month" stroke="#8B949E" fontSize={10} tickLine={false} axisLine={false} />
        <YAxis stroke="#8B949E" fontSize={10} tickLine={false} axisLine={false} />
        <Tooltip 
          contentStyle={{ backgroundColor: '#0B1220', borderColor: 'rgba(59, 130, 246, 0.3)', color: '#E2E8F0', borderRadius: '8px', boxShadow: '0 0 10px rgba(59,130,246,0.2)' }}
          itemStyle={{ color: '#E2E8F0' }}
          cursor={{ stroke: 'rgba(59, 130, 246, 0.2)', strokeWidth: 2, strokeDasharray: '3 3' }}
        />
        <Area type="monotone" dataKey="apiRequests" name="API Requests" stroke="#3B82F6" fillOpacity={1} fill="url(#colorDesktop)" />
        <Area type="monotone" dataKey="threats" name="Threats" stroke="#60A5FA" fillOpacity={1} fill="url(#colorMobile)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
