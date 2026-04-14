import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ShieldAlert, Activity, Clock, Crosshair, ShieldCheck, Terminal, Loader2, TrendingUp } from 'lucide-react';
import { TiltCard } from '../components/TiltCard';
import { db } from '../lib/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { AnalysisResult } from '../lib/gemini';
import AnimatedHighlightedAreaChart from '../components/ui/area-chart-demo';
import { AIChecklist } from '../components/ui/ai-checklist';
import { AIChat } from '../components/ui/ai-chat';

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface-container-low/80 backdrop-blur-md border border-outline/30 p-3 rounded-md shadow-[0_0_15px_rgba(59,130,246,0.2)]">
        <p className="text-outline font-label text-xs uppercase tracking-widest mb-1">{payload[0].name || payload[0].payload.zone}</p>
        <p className="text-primary font-headline text-lg font-bold">{payload[0].value}%</p>
      </div>
    );
  }
  return null;
};

export function Analytics() {
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLatestAnalysis = async () => {
      try {
        const q = query(collection(db, 'analysis_logs'), orderBy('timestamp', 'desc'), limit(1));
        const snapshot = await getDocs(q);
        
        if (!snapshot.empty) {
          const docData = snapshot.docs[0].data() as AnalysisResult;
          setData(docData);
        }
      } catch (error) {
        console.error("Error fetching latest analysis:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLatestAnalysis();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8">
        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
        <h2 className="text-2xl font-headline text-primary uppercase tracking-widest">Fetching intelligence...</h2>
      </div>
    );
  }

  const isFallback = !data || !data.riskMetrics;
  
  const displayData = isFallback ? {
    primaryCommand: "SYSTEM STANDBY",
    threatLevel: "Low" as const,
    confidenceScore: 85,
    survivalProbability: 92.5,
    timeCriticality: "STABLE",
    riskMetrics: {
      safePercentage: 70,
      riskPercentage: 20,
      criticalPercentage: 10
    },
    sectorThreats: [
      { zone: "SEC-A", threat: 15 },
      { zone: "SEC-B", threat: 30 },
      { zone: "SEC-C", threat: 10 },
      { zone: "SEC-D", threat: 45 },
      { zone: "SEC-E", threat: 20 }
    ]
  } : data;

  const pieData = [
    { name: 'Safe', value: displayData.riskMetrics.safePercentage, color: '#22C55E' },
    { name: 'Moderate', value: displayData.riskMetrics.riskPercentage, color: '#F59E0B' },
    { name: 'Critical', value: displayData.riskMetrics.criticalPercentage, color: '#EF4444' },
  ];

  const barData = displayData.sectorThreats || [];

  const areaChartData = [
    { month: "Jan", threats: 120, apiRequests: 800 },
    { month: "Feb", threats: 150, apiRequests: 900 },
    { month: "Mar", threats: 180, apiRequests: 1100 },
    { month: "Apr", threats: 220, apiRequests: 1300 },
    { month: "May", threats: 260, apiRequests: 1600 },
    { month: "Jun", threats: 310, apiRequests: 2000 },
  ];

  const aiSuggestions = [
    { id: "1", text: "Investigate anomaly in sector 7G", completed: false },
    { id: "2", text: "Optimize API response latency", completed: false },
    { id: "3", text: "Review flagged threat patterns", completed: true }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="p-8 pb-24 max-w-7xl mx-auto"
    >
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <div className="h-[1px] w-8 bg-primary/30"></div>
          <span className="font-label text-[10px] tracking-[0.4em] text-primary/80 uppercase">Intel Insights</span>
        </div>
        <h1 className="font-headline text-3xl md:text-4xl font-bold tracking-tighter uppercase text-primary drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]">
          Tactical Analytics
        </h1>
      </div>

      {isFallback && (
        <div className="mb-8 p-4 bg-warning/10 border border-warning/30 rounded-md flex items-center gap-3 text-warning">
          <ShieldAlert className="w-5 h-5 flex-shrink-0" />
          <span className="font-label text-sm uppercase tracking-widest">No live intelligence available, displaying sample analytics</span>
        </div>
      )}

      {/* Mini Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard 
          title="Risk Level" 
          value={displayData.threatLevel.toUpperCase()} 
          icon={<ShieldAlert className={`w-6 h-6 ${displayData.threatLevel === 'High' ? 'text-error' : displayData.threatLevel === 'Medium' ? 'text-warning' : 'text-success'}`} />} 
          color={displayData.threatLevel === 'High' ? 'border-error/50' : displayData.threatLevel === 'Medium' ? 'border-warning/50' : 'border-success/50'} 
          glow={displayData.threatLevel === 'High' ? 'hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]' : displayData.threatLevel === 'Medium' ? 'hover:shadow-[0_0_20px_rgba(245,158,11,0.3)]' : 'hover:shadow-[0_0_20px_rgba(34,197,94,0.3)]'} 
        />
        <StatCard 
          title="Survival Prob." 
          value={`${displayData.survivalProbability}%`} 
          icon={<Activity className="w-6 h-6 text-primary" />} 
          color="border-primary/50" 
          glow="hover:shadow-[0_0_20px_rgba(59,130,246,0.3)]" 
        />
        <StatCard 
          title="Time Criticality" 
          value={displayData.timeCriticality} 
          icon={<Clock className="w-6 h-6 text-warning" />} 
          color="border-warning/50" 
          glow="hover:shadow-[0_0_20px_rgba(245,158,11,0.3)]" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Pie Chart */}
        <div className="lg:col-span-1">
          <TiltCard>
            <div className="glass-panel p-6 relative group h-full">
              <h3 className="font-label text-xs uppercase tracking-[0.3em] text-outline mb-6 flex items-center gap-2">
                <Crosshair className="w-4 h-4" /> Zone Distribution
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <defs>
                      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="4" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                    </defs>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} filter="url(#glow)" className="hover:opacity-80 transition-opacity cursor-pointer" />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </TiltCard>
        </div>

        {/* Bar Graph */}
        <div className="lg:col-span-2">
          <TiltCard>
            <div className="glass-panel p-6 relative group h-full">
              <h3 className="font-label text-xs uppercase tracking-[0.3em] text-outline mb-6 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Threat Level by Sector
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="zone" stroke="#8B949E" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#8B949E" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }} />
                    <Bar dataKey="threat" radius={[4, 4, 0, 0]}>
                      {barData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.threat > 80 ? '#EF4444' : entry.threat > 40 ? '#F59E0B' : '#22C55E'} 
                          className="hover:brightness-125 transition-all cursor-pointer"
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </TiltCard>
        </div>

        {/* Circular Progress */}
        <div className="lg:col-span-1">
          <TiltCard>
            <div className="glass-panel p-6 relative group h-full">
              <h3 className="font-label text-xs uppercase tracking-[0.3em] text-outline mb-6 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> AI Confidence
              </h3>
              <div className="flex items-center justify-center h-48 relative">
                <svg className="w-40 h-40 transform -rotate-90">
                  {/* Background Circle */}
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-white/5"
                  />
                  {/* Animated Foreground Circle */}
                  <motion.circle
                    initial={{ strokeDashoffset: 440 }}
                    animate={{ strokeDashoffset: 440 - (440 * displayData.confidenceScore) / 100 }}
                    transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
                    cx="80"
                    cy="80"
                    r="70"
                    stroke="#3B82F6"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray="440"
                    className="drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-headline text-4xl font-bold text-primary drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]">{displayData.confidenceScore}%</span>
                  <span className="font-label text-[10px] text-outline tracking-widest uppercase mt-1">Optimal</span>
                </div>
              </div>
            </div>
          </TiltCard>
        </div>
        
        {/* Additional Intel Panel */}
        <div className="lg:col-span-1">
          <TiltCard>
            <div className="glass-panel p-6 relative group h-full">
               <h3 className="font-label text-xs uppercase tracking-[0.3em] text-outline mb-4 flex items-center gap-2">
                <Terminal className="w-4 h-4" /> System Diagnostics
              </h3>
              <div className="space-y-4 font-mono text-xs text-secondary">
                <div className="flex justify-between border-b border-outline/10 pb-2">
                  <span className="opacity-60">PRIMARY_DIRECTIVE</span>
                  <span className="text-primary">{displayData.primaryCommand}</span>
                </div>
                <div className="flex justify-between border-b border-outline/10 pb-2">
                  <span className="opacity-60">THREAT_LEVEL</span>
                  <span className={displayData.threatLevel === 'High' ? 'text-error' : displayData.threatLevel === 'Medium' ? 'text-warning' : 'text-success'}>{displayData.threatLevel.toUpperCase()}</span>
                </div>
                <div className="flex justify-between border-b border-outline/10 pb-2">
                  <span className="opacity-60">SATELLITE_UPLINK</span>
                  <span className="text-warning">DEGRADED (45ms)</span>
                </div>
                <div className="flex justify-between border-b border-outline/10 pb-2">
                  <span className="opacity-60">THREAT_SIGNATURES_LOADED</span>
                  <span className="text-primary">14,204</span>
                </div>
              </div>
            </div>
          </TiltCard>
        </div>

        {/* AI Suggested Actions (Checklist) */}
        <div className="lg:col-span-1">
          <TiltCard className="h-full">
            <div className="h-full">
              <AIChecklist suggestions={aiSuggestions} />
            </div>
          </TiltCard>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        {/* System Analytics Overview (Area Chart) */}
        <div className="h-full">
          <TiltCard className="h-full">
            <div className="glass-panel p-6 relative group h-full hover:shadow-[0_0_10px_rgba(59,130,246,0.2)] transition-shadow duration-300">
              <h3 className="font-label text-xs uppercase tracking-[0.3em] text-outline mb-6 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" /> System Activity Overview
              </h3>
              <div className="h-[400px] w-full">
                <AnimatedHighlightedAreaChart data={areaChartData} />
              </div>
            </div>
          </TiltCard>
        </div>

        {/* AI Chat Assistant */}
        <div className="h-full">
          <TiltCard className="h-full">
            <AIChat />
          </TiltCard>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ title, value, icon, color, glow }: { title: string, value: string, icon: React.ReactNode, color: string, glow: string }) {
  return (
    <TiltCard>
      <motion.div 
        whileHover={{ scale: 1.02 }}
        className={`glass-panel border-l-4 ${color} p-6 relative overflow-hidden transition-all duration-300 ${glow} cursor-pointer h-full`}
      >
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
          {icon}
        </div>
        <div className="flex items-center gap-3 mb-2">
          {icon}
          <h3 className="font-label text-xs uppercase tracking-[0.2em] text-outline">{title}</h3>
        </div>
        <p className="font-headline text-2xl font-bold text-primary tracking-tight">{value}</p>
      </motion.div>
    </TiltCard>
  );
}
