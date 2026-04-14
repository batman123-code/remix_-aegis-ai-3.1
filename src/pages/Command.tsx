import { motion } from 'motion/react';
import { TiltCard } from '../components/TiltCard';
import { Terminal, ShieldAlert, Activity, CheckCircle2, AlertTriangle, Zap } from 'lucide-react';

export function Command() {
  const activeDirectives = [
    { id: 'DIR-01', title: 'EVACUATE SECTOR 7G', status: 'ACTIVE', priority: 'HIGH' },
    { id: 'DIR-02', title: 'CONTAINMENT PROTOCOL', status: 'PENDING', priority: 'CRITICAL' },
    { id: 'DIR-03', title: 'MEDICAL DISPATCH', status: 'EN ROUTE', priority: 'MEDIUM' },
  ];

  const aiSuggestions = [
    { text: 'Reroute power to secondary shields', confidence: 94 },
    { text: 'Initiate lockdown on level 4', confidence: 88 },
    { text: 'Deploy automated drones to sector B', confidence: 76 },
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
          <span className="font-label text-[10px] tracking-[0.4em] text-primary/80 uppercase">Operations Center</span>
        </div>
        <h1 className="font-headline text-3xl md:text-4xl font-bold tracking-tighter uppercase text-primary drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]">
          Command Interface
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Directives */}
        <div className="lg:col-span-2 space-y-8">
          <TiltCard>
            <div className="glass-panel p-6 h-full relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Terminal className="w-32 h-32" />
              </div>
              <h3 className="font-label text-xs uppercase tracking-[0.3em] text-outline mb-6 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-primary" /> Active Directives
              </h3>
              
              <div className="space-y-4">
                {activeDirectives.map((dir, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={dir.id} 
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 border border-outline/10 bg-surface-container-lowest/50 hover:bg-primary/5 rounded-md transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-4 mb-2 md:mb-0">
                      <span className="font-mono text-xs text-primary">{dir.id}</span>
                      <span className="font-headline font-bold tracking-widest uppercase">{dir.title}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-[10px] font-label uppercase tracking-widest px-2 py-1 border rounded-sm ${dir.priority === 'CRITICAL' ? 'status-badge-critical' : dir.priority === 'HIGH' ? 'status-badge-warning' : 'status-badge-safe'}`}>
                        {dir.priority}
                      </span>
                      <span className="text-xs font-mono text-outline">{dir.status}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </TiltCard>

          <TiltCard>
            <div className="glass-panel p-6 relative overflow-hidden group">
              <h3 className="font-label text-xs uppercase tracking-[0.3em] text-outline mb-6 flex items-center gap-2">
                <Zap className="w-4 h-4 text-warning" /> AI Suggested Actions
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {aiSuggestions.map((sug, i) => (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + (i * 0.1) }}
                    key={i} 
                    className="p-4 border border-white/5 bg-black/20 hover:border-primary/50 hover:shadow-[0_0_15px_rgba(59,130,246,0.2)] rounded-md transition-all cursor-pointer flex flex-col justify-between h-32"
                  >
                    <p className="text-sm text-secondary leading-relaxed">{sug.text}</p>
                    <div className="flex justify-between items-end mt-4">
                      <span className="text-[10px] font-label text-outline uppercase tracking-widest">Confidence</span>
                      <span className="font-mono text-primary">{sug.confidence}%</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </TiltCard>
        </div>

        {/* Right Column: Status */}
        <div className="space-y-8">
          <TiltCard>
            <div className="glass-panel border-t-4 border-primary p-6 relative group">
              <h3 className="font-label text-xs uppercase tracking-[0.3em] text-outline mb-6 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Mission Status
              </h3>
              
              <div className="flex items-center justify-center py-8">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse"></div>
                  <div className="absolute inset-0 border-2 border-primary rounded-full animate-[spin_4s_linear_infinite] opacity-50 border-t-transparent"></div>
                  <div className="absolute inset-[-10px] border border-secondary rounded-full animate-[spin_6s_linear_infinite_reverse] opacity-30 border-b-transparent"></div>
                  <CheckCircle2 className="w-24 h-24 text-primary relative z-10 drop-shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                </div>
              </div>
              
              <div className="text-center mb-8">
                <h2 className="font-headline text-2xl font-bold text-primary tracking-widest uppercase drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]">NOMINAL</h2>
                <p className="text-xs font-mono text-outline mt-2">All systems operating within acceptable parameters.</p>
              </div>

              <div className="space-y-4 font-mono text-xs">
                <div className="flex justify-between items-center border-b border-outline/10 pb-2">
                  <span className="text-secondary">DEFCON LEVEL</span>
                  <span className="text-warning">3</span>
                </div>
                <div className="flex justify-between items-center border-b border-outline/10 pb-2">
                  <span className="text-secondary">ACTIVE THREATS</span>
                  <span className="text-primary">0</span>
                </div>
                <div className="flex justify-between items-center border-b border-outline/10 pb-2">
                  <span className="text-secondary">PERSONNEL SECURE</span>
                  <span className="text-primary">98.4%</span>
                </div>
              </div>
            </div>
          </TiltCard>

          <TiltCard>
            <div className="glass-panel border border-error/30 p-6 relative group hover:border-error/60 hover:shadow-[0_0_30px_rgba(255,59,59,0.2)] transition-all duration-300">
              <h3 className="font-label text-xs uppercase tracking-[0.3em] text-error/70 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Priority Alerts
              </h3>
              <div className="p-3 bg-error/10 border border-error/20 rounded-md text-error text-sm font-mono">
                [WARN] Unidentified signal detected in Sector 4. Investigating...
              </div>
            </div>
          </TiltCard>
        </div>
      </div>
    </motion.div>
  );
}
