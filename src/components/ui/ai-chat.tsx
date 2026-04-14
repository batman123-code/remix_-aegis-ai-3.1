import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, Send, Trash2 } from 'lucide-react';
import { askAegisChat } from '../../lib/gemini';

export interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
}

export function AIChat() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 'init', role: 'ai', content: 'Aegis AI online. How can I assist with your tactical analysis today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isTyping) return;

    const timer = setTimeout(() => {
      setIsTyping(false);
      const aiMsgId = (Date.now() + 1).toString();
      setMessages(prev => {
        // Only add fallback if we are still waiting
        if (prev[prev.length - 1].role === 'user') {
          return [...prev, { id: aiMsgId, role: 'ai', content: "System nominal. Traffic shows moderate fluctuation. No critical anomalies detected." }];
        }
        return prev;
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, [isTyping]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    let isTimedOut = false;
    const timer = setTimeout(() => {
      isTimedOut = true;
    }, 3000);

    try {
      const responseText = await askAegisChat(input, messages);
      
      clearTimeout(timer);
      if (isTimedOut) return;

      const aiMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: aiMsgId, role: 'ai', content: responseText }]);
    } catch (error) {
      clearTimeout(timer);
      if (isTimedOut) return;

      const aiMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: aiMsgId, role: 'ai', content: "ERROR: Connection to AI core lost." }]);
    } finally {
      if (!isTimedOut) {
        setIsTyping(false);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([{ id: Date.now().toString(), role: 'ai', content: 'Memory cleared. Aegis AI ready.' }]);
  };

  return (
    <div className="flex flex-col h-[500px] rounded-xl overflow-hidden bg-[#0B1220] border border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.15)]">
      {/* Header */}
      <div className="p-4 border-b border-blue-500/20 flex items-center justify-between bg-[#020617]/50">
        <div className="flex items-center gap-3">
          <Bot className="w-5 h-5 text-blue-500" />
          <h3 className="font-headline text-sm uppercase tracking-[0.2em] text-blue-100">AI Assistant</h3>
        </div>
        <motion.button 
          whileTap={{ scale: 0.9 }}
          onClick={clearChat}
          className="text-blue-500/60 hover:text-blue-400 transition-colors"
          title="Clear Chat"
        >
          <Trash2 className="w-4 h-4" />
        </motion.button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-blue-500/20 scrollbar-track-transparent">
        <AnimatePresence initial={false}>
          {(messages || []).map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
            >
              <div 
                className={`p-3 text-sm font-body leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user' 
                    ? 'bg-blue-500 text-white rounded-tl-xl rounded-tr-xl rounded-bl-xl rounded-br-sm' 
                    : 'bg-[#020617] border border-blue-500/30 text-slate-200 rounded-tl-xl rounded-tr-xl rounded-br-xl rounded-bl-sm'
                }`}
              >
                {msg.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isTyping && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="flex items-center gap-2 text-xs text-blue-500/60 font-mono uppercase tracking-widest ml-2"
          >
            <Bot className="w-3 h-3 animate-pulse" />
            AI is thinking...
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-blue-500/20 bg-[#020617]/50">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Aegis AI..."
            className="flex-1 bg-[#020617] border border-blue-500/30 rounded-lg px-4 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all font-body"
          />
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/50 disabled:cursor-not-allowed text-white p-2 rounded-lg transition-colors flex items-center justify-center w-10 h-10 shrink-0"
          >
            <Send className="w-4 h-4 ml-[-2px]" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
