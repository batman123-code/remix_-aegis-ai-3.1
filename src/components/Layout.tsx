import { ReactNode, useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Activity, Globe, HeartPulse, Terminal, Microscope, Archive, History, BarChart2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ParticleWaveEffect } from './ui/particle-text-effect';

function NavItem({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) {
  return (
    <Link to={to} className={`py-4 px-6 flex items-center gap-4 cursor-pointer transition-all duration-300 relative overflow-hidden group ${active ? 'bg-primary/10 text-primary border-l-4 border-primary shadow-[inset_10px_0_20px_rgba(59,130,246,0.1)]' : 'text-secondary opacity-80 hover:bg-surface-container hover:opacity-100 border-l-4 border-transparent'}`}>
      <Icon className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${active ? 'drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]' : ''}`} />
      <span className="font-label text-xs font-bold uppercase tracking-widest hidden md:inline">{label}</span>
      {active && (
        <motion.div layoutId="activeNav" className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent pointer-events-none" />
      )}
    </Link>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="min-h-screen bg-background text-on-surface font-body overflow-hidden selection:bg-primary selection:text-on-primary relative">
      {/* Global Particle Background */}
      <div className="fixed inset-0 z-0 opacity-40 pointer-events-none">
        <ParticleWaveEffect />
      </div>

      {/* Subtle Background Glow */}
      <div className="fixed inset-0 pointer-events-none z-0" style={{ background: 'radial-gradient(circle at 30% 30%, rgba(59,130,246,0.15), transparent 70%)' }}></div>

      {/* Global Cursor Glow */}
      <div
        className="pointer-events-none fixed inset-0 z-[100] transition-opacity duration-300"
        style={{
          background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, rgba(59,130,246,0.08), transparent 40%)`
        }}
      />

      <div className="fixed inset-0 tactical-grid opacity-20 pointer-events-none z-0"></div>
      <div className="fixed inset-0 scanline-overlay z-50"></div>
      <div className="fixed inset-0 noise-overlay z-50 mix-blend-overlay"></div>

      {/* TopAppBar */}
      <header className="bg-surface-container-low/80 backdrop-blur-xl text-primary font-headline tracking-tighter uppercase border-b border-outline/20 flex justify-between items-center w-full px-6 h-16 fixed z-50 top-0 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        <div className="flex items-center gap-4">
          <span className="text-xl font-bold tracking-[0.2em] text-primary drop-shadow-[0_0_10px_rgba(59,130,246,0.6)]">
            AEGIS COMMAND
          </span>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex gap-8 text-xs font-bold tracking-widest">
            <Link to="/command" className={`px-2 py-1 transition-colors duration-300 ${location.pathname === '/command' ? 'text-primary border-b-2 border-primary' : 'text-secondary hover:bg-primary/10 hover:text-primary'}`}>COMMAND</Link>
            <Link to="/intel" className={`px-2 py-1 transition-colors duration-300 ${location.pathname === '/intel' || location.pathname === '/dashboard' ? 'text-primary border-b-2 border-primary' : 'text-secondary hover:bg-primary/10 hover:text-primary'}`}>INTEL</Link>
            <Link to="/analytics" className={`px-2 py-1 transition-colors duration-300 ${location.pathname === '/analytics' ? 'text-primary border-b-2 border-primary' : 'text-secondary hover:bg-primary/10 hover:text-primary'}`}>ANALYTICS</Link>
            <Link to="/logs" className={`px-2 py-1 transition-colors duration-300 ${location.pathname === '/logs' ? 'text-primary border-b-2 border-primary' : 'text-secondary hover:bg-primary/10 hover:text-primary'}`}>LOGS</Link>
          </div>
          <div className="flex gap-4 items-center text-secondary">
            <Activity className="w-5 h-5 cursor-pointer hover:text-primary transition-colors" />
            <HeartPulse className="w-5 h-5 cursor-pointer hover:text-primary transition-colors" />
            <Globe className="w-5 h-5 cursor-pointer hover:text-primary transition-colors" />
            <div className="w-8 h-8 border border-outline rounded-full overflow-hidden ml-2">
              <img
                alt="Operational Commander Avatar"
                className="w-full h-full object-cover grayscale opacity-80 hover:grayscale-0 transition-all duration-300"
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop"
              />
            </div>
          </div>
        </div>
      </header>

      {/* SideNavBar */}
      <aside className="bg-surface-container-low/80 backdrop-blur-xl fixed left-0 top-16 h-[calc(100vh-64px)] z-40 flex flex-col w-20 md:w-64 border-r border-outline/20 transition-all duration-300 shadow-[4px_0_30px_rgba(0,0,0,0.5)]">
        <div className="p-6 border-b border-outline/20 hidden md:block">
          <div className="text-primary font-black tracking-widest text-lg drop-shadow-[0_0_8px_rgba(59,130,246,0.4)]">AEGIS-01</div>
          <div className="text-secondary font-label text-[10px] uppercase tracking-[0.2em] opacity-80">Sector 7G / ACTIVE_LINK</div>
        </div>
        <nav className="flex-grow py-4">
          <NavItem to="/command" icon={Terminal} label="Command" active={location.pathname === '/command'} />
          <NavItem to="/intel" icon={Microscope} label="Intel" active={location.pathname === '/intel' || location.pathname === '/dashboard'} />
          <NavItem to="/analytics" icon={BarChart2} label="Analytics" active={location.pathname === '/analytics'} />
          <NavItem to="/logs" icon={History} label="Logs" active={location.pathname === '/logs'} />
        </nav>
        <div className="p-4 mt-auto">
          <button className="neon-button w-full py-3 text-[10px] tracking-[0.2em] uppercase rounded-md">
            INITIATE STRIKE
          </button>
        </div>
      </aside>

      {/* Main Content Canvas */}
      <main className="ml-20 md:ml-64 pt-16 h-screen overflow-y-auto relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-low/90 backdrop-blur-md text-secondary font-body text-[10px] tracking-[0.3em] uppercase fixed bottom-0 w-full h-8 border-t border-outline/20 flex justify-between items-center px-8 z-50">
        <div className="flex gap-6">
          <span className="hover:text-primary transition-colors cursor-pointer">System Status</span>
          <span className="hover:text-primary transition-colors cursor-pointer">Node Map</span>
          <span className="hover:text-primary transition-colors cursor-pointer">Terminal Access</span>
        </div>
        <div className="opacity-60">
          ©2026 AEGIS TACTICAL - ENCRYPTION: AES-256 ACTIVE
        </div>
      </footer>
    </div>
  );
}
