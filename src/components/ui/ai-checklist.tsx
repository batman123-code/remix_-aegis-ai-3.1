import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Brain, Check } from 'lucide-react';

export interface Suggestion {
  id: string;
  text: string;
  completed: boolean;
}

interface AIChecklistProps {
  suggestions: Suggestion[];
}

export function AIChecklist({ suggestions: initialSuggestions }: AIChecklistProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>(initialSuggestions);

  const toggleCompletion = (id: string) => {
    setSuggestions((prev) =>
      (prev || []).map((s) => (s.id === id ? { ...s, completed: !s.completed } : s))
    );
  };

  const completedCount = suggestions.filter((s) => s.completed).length;
  const totalCount = suggestions.length;

  return (
    <div 
      className="flex flex-col h-full rounded-xl overflow-hidden"
      style={{
        backgroundColor: '#0B1220',
        border: '1px solid rgba(59,130,246,0.2)',
        boxShadow: '0 0 10px rgba(59,130,246,0.15)'
      }}
    >
      {/* Header */}
      <div className="p-5 border-b border-blue-500/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Brain className="w-5 h-5 text-blue-500" />
          <h3 className="font-headline text-sm uppercase tracking-[0.2em] text-blue-100">
            AI Suggested Actions
          </h3>
        </div>
        <span className="font-mono text-xs text-blue-400/80 bg-blue-500/10 px-2 py-1 rounded-md">
          {completedCount}/{totalCount} COMPLETED
        </span>
      </div>

      {/* Checklist Items */}
      <div className="p-3 flex-1 overflow-y-auto">
        <AnimatePresence>
          {(suggestions || []).map((suggestion, index) => (
            <motion.div
              key={suggestion.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="group flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors hover:bg-blue-500/5"
              onClick={() => toggleCompletion(suggestion.id)}
            >
              <motion.div
                whileTap={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border transition-colors duration-300 flex-shrink-0 ${
                  suggestion.completed
                    ? 'bg-blue-500 border-blue-500'
                    : 'bg-transparent border-blue-500/40 group-hover:border-blue-500/70'
                }`}
              >
                <AnimatePresence>
                  {suggestion.completed && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              <div className="flex-1 relative">
                <motion.span
                  animate={{
                    color: suggestion.completed ? '#64748B' : '#E2E8F0',
                  }}
                  transition={{ duration: 0.3 }}
                  className="text-sm font-body block"
                >
                  {suggestion.text}
                </motion.span>
                
                {/* Strikethrough line animation */}
                <motion.div
                  initial={false}
                  animate={{
                    width: suggestion.completed ? '100%' : '0%',
                    opacity: suggestion.completed ? 1 : 0,
                  }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  className="absolute left-0 top-1/2 h-[1px] bg-slate-500 -translate-y-1/2 pointer-events-none"
                />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
