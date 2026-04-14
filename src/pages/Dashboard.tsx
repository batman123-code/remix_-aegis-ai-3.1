import { useLocation, useNavigate } from 'react-router-dom';
import { AnalysisResult } from '../lib/gemini';
import { AlertTriangle, ShieldAlert, Crosshair, Activity, ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { TiltCard } from '../components/TiltCard';

export function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { result: AnalysisResult, previewUrl: string } | null;

  if (!state) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8">
        <div className="text-primary mb-4"><AlertTriangle className="w-12 h-12" /></div>
        <h2 className="text-2xl font-headline text-primary uppercase tracking-widest mb-4">NO DATA FOUND</h2>
        <button onClick={() => navigate('/intel')} className="px-6 py-2 border border-primary text-primary hover:bg-primary/10 transition-colors uppercase tracking-widest text-sm rounded-md">
          Return to Intel
        </button>
      </div>
    );
  }

  const { result, previewUrl } = state;

    const getThreatColor = (level: string) => {
      switch (level.toLowerCase()) {
        case 'high': return 'text-error border-error shadow-[0_0_15px_rgba(239,68,68,0.5)]';
        case 'medium': return 'text-warning border-warning shadow-[0_0_15px_rgba(245,158,11,0.5)]';
        case 'low': return 'text-success border-success shadow-[0_0_15px_rgba(34,197,94,0.5)]';
        default: return 'text-primary border-primary shadow-[0_0_15px_rgba(59,130,246,0.5)]';
      }
    };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="p-8 pb-24 max-w-7xl mx-auto"
    >
      <button onClick={() => navigate('/intel')} className="flex items-center gap-2 text-outline hover:text-primary transition-colors mb-8 uppercase tracking-widest text-xs font-label">
        <ChevronLeft className="w-4 h-4" /> Back to Intel
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Image & Primary Command */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Primary Command Banner */}
          <TiltCard>
            <div className={`border-l-4 p-6 bg-black/40 ${getThreatColor(result.threatLevel).split(' ')[0].replace('text', 'border')} relative overflow-hidden h-full group hover:shadow-[0_0_30px_rgba(59,130,246,0.2)] transition-all duration-300 rounded-md`}>
              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:scale-110 transition-transform duration-500">
                <ShieldAlert className="w-24 h-24" />
              </div>
              <h3 className="font-label text-xs uppercase tracking-[0.3em] text-outline mb-2">Primary Directive</h3>
              <h1 className="font-headline text-3xl md:text-5xl font-bold text-primary uppercase tracking-tighter">
                {result.primaryCommand}
              </h1>
            </div>
          </TiltCard>

          {/* Media View */}
          <TiltCard>
            <div className="glass-panel p-2 relative group overflow-hidden h-full">
              <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-primary z-10 transition-all duration-300 group-hover:-translate-x-1 group-hover:-translate-y-1"></div>
              <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-primary z-10 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"></div>
              <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-primary z-10 transition-all duration-300 group-hover:-translate-x-1 group-hover:translate-y-1"></div>
              <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-primary z-10 transition-all duration-300 group-hover:translate-x-1 group-hover:translate-y-1"></div>
              
              <div className="relative aspect-video bg-black overflow-hidden flex items-center justify-center rounded-sm">
                 {previewUrl.startsWith('data:video') ? (
                    <video src={previewUrl} className="max-w-full max-h-full object-contain filter grayscale contrast-125 brightness-75 group-hover:grayscale-0 transition-all duration-700" autoPlay loop muted />
                  ) : (
                    <img src={previewUrl} alt="Analyzed Scene" className="max-w-full max-h-full object-contain filter grayscale contrast-125 brightness-75 group-hover:grayscale-0 transition-all duration-700" />
                  )}
                  {/* Overlay Grid */}
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.1)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>
              </div>
            </div>
          </TiltCard>

        </div>

        {/* Right Column: Analysis Details */}
        <div className="space-y-8">
          
          {/* Threat Level */}
          <TiltCard>
            <div className="glass-panel p-6 h-full group">
              <h3 className="font-label text-xs uppercase tracking-[0.3em] text-outline mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Threat Assessment
              </h3>
              <div className={`text-center py-4 border-2 ${getThreatColor(result.threatLevel)} bg-black/50 transition-all duration-300 group-hover:scale-105 rounded-md`}>
                <span className="font-headline text-3xl font-bold uppercase tracking-widest">{result.threatLevel}</span>
              </div>
              <div className="mt-4 flex justify-between items-center text-xs font-mono text-outline">
                <span>CONFIDENCE</span>
                <span className="text-primary">{result.confidenceScore}%</span>
              </div>
              <div className="w-full bg-surface-container-lowest h-1 mt-1 overflow-hidden rounded-full">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${result.confidenceScore}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="bg-primary h-full" 
                />
              </div>
            </div>
          </TiltCard>

          {/* Key Observations */}
          <TiltCard>
            <div className="glass-panel p-6 h-full group">
              <h3 className="font-label text-xs uppercase tracking-[0.3em] text-outline mb-4 flex items-center gap-2">
                <Crosshair className="w-4 h-4" /> Key Observations
              </h3>
              <ul className="space-y-3">
                {(result.keyObservations || []).map((obs, idx) => (
                  <motion.li 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + (idx * 0.1) }}
                    key={idx} 
                    className="flex items-start gap-3 text-sm text-secondary"
                  >
                    <span className="text-primary mt-1">[{idx + 1}]</span>
                    <span>{obs}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </TiltCard>

          {/* Suggested Actions */}
          <TiltCard>
            <div className="glass-panel p-6 h-full group">
              <h3 className="font-label text-xs uppercase tracking-[0.3em] text-outline mb-4 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4" /> Suggested Actions
              </h3>
              <ul className="space-y-3">
                {(result.suggestedActions || []).map((action, idx) => (
                  <motion.li 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + (idx * 0.1) }}
                    key={idx} 
                    className="flex items-start gap-3 text-sm text-secondary"
                  >
                    <span className="text-primary mt-1">&gt;</span>
                    <span className="uppercase tracking-wide">{action}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </TiltCard>

        </div>
      </div>
    </motion.div>
  );
}
