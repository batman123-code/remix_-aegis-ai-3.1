import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Terminal } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';

interface LogEntry {
  id: string;
  timestamp: string;
  type: 'INFO' | 'WARN' | 'ERROR' | 'SYSTEM';
  message: string;
}

export function Logs() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(collection(db, 'system_logs'), orderBy('timestamp', 'asc'), limit(100));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newLogs: LogEntry[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        newLogs.push({
          id: doc.id,
          timestamp: data.timestamp ? new Date(data.timestamp.toDate()).toISOString() : new Date().toISOString(),
          type: data.type,
          message: data.message
        });
      });
      setLogs(newLogs);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'WARN': return 'text-warning';
      case 'ERROR': return 'text-error';
      case 'SYSTEM': return 'text-primary';
      default: return 'text-secondary';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="p-8 pb-24 max-w-7xl mx-auto h-full flex flex-col"
    >
      <div className="mb-8 flex-shrink-0">
        <div className="flex items-center gap-2 mb-2">
          <div className="h-[1px] w-8 bg-primary/30"></div>
          <span className="font-label text-[10px] tracking-[0.4em] text-primary/80 uppercase">System Records</span>
        </div>
        <h1 className="font-headline text-3xl md:text-4xl font-bold tracking-tighter uppercase text-primary drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]">
          Event Logs
        </h1>
      </div>

      <div className="glass-panel flex-grow relative overflow-hidden flex flex-col">
        {/* Terminal Header */}
        <div className="bg-surface-container-low/80 border-b border-outline/20 p-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <Terminal className="w-5 h-5 text-outline" />
            <span className="font-mono text-xs text-outline tracking-widest">AEGIS_TERMINAL_V4</span>
          </div>
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-error/50"></div>
            <div className="w-3 h-3 rounded-full bg-warning/50"></div>
            <div className="w-3 h-3 rounded-full bg-success/50"></div>
          </div>
        </div>

        {/* Log Content */}
        <div 
          ref={scrollRef}
          className="p-6 font-mono text-sm overflow-y-auto flex-grow scroll-smooth"
          style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(59,130,246,0.2) transparent' }}
        >
          {logs.map((log) => (
            <div key={log.id} className="mb-2 flex flex-col md:flex-row md:gap-4 hover:bg-white/5 p-1 rounded transition-colors">
              <span className="text-outline/50 flex-shrink-0">[{log.timestamp.split('T')[1].substring(0, 12)}]</span>
              <span className={`w-16 flex-shrink-0 font-bold ${getTypeColor(log.type)}`}>{log.type}</span>
              <span className="text-primary/90 break-words">{log.message}</span>
            </div>
          ))}
          <div className="flex items-center gap-2 mt-4 text-primary">
            <span>AEGIS&gt;</span>
            <span className="w-2 h-4 bg-primary animate-pulse"></span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
