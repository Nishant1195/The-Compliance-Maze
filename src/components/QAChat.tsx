'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, ShieldCheck, AlertCircle, Loader2, Sparkles, Scale } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const QAChat = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hello! I am your Statutory Compliance Co-pilot. Ask me anything about GST, Income Tax, or PF/ESIC regulations." }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: userMessage }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to get answer');
      }

      setMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
    } catch (error) {
      console.error('QA Error:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm sorry, I encountered an error processing your request. Please try asking again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[700px] glass-card overflow-hidden">
      {/* ... existing header ... */}
      <div className="bg-white p-6 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-brand-100 p-2.5 rounded-xl text-brand-600">
            <Scale size={24} />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 leading-tight">Statutory Co-pilot</h2>
            <p className="text-[10px] font-black text-brand-600 uppercase tracking-widest">Grounded in Indian Law</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-brand-50 rounded-full border border-brand-100">
          <div className="w-2 h-2 bg-brand-500 rounded-full animate-pulse" />
          <span className="text-[10px] font-black text-brand-700 uppercase tracking-widest">AI Agent Online</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50/30">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
            <div className={`flex gap-4 max-w-[80%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                m.role === 'user' ? 'bg-slate-900 text-white' : 'bg-brand-600 text-white'
              }`}>
                {m.role === 'user' ? <User size={20} /> : <Sparkles size={20} />}
              </div>
              <div className={`p-5 rounded-3xl text-sm leading-relaxed shadow-sm ${
                m.role === 'user' 
                  ? 'bg-white border border-slate-200 text-slate-800' 
                  : 'bg-white border border-brand-100 text-slate-800'
              }`}>
                {(m.content || '').split('\n').map((line, j) => (
                  <p key={j} className={line.startsWith('⚠️') ? 'mt-4 pt-4 border-t border-slate-100 text-[11px] font-bold text-slate-400 italic' : 'mb-2'}>
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start animate-pulse">
            <div className="flex gap-4 max-w-[80%]">
              <div className="w-10 h-10 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-600 shrink-0">
                <Loader2 className="animate-spin" size={20} />
              </div>
              <div className="bg-white p-5 rounded-3xl border border-brand-50">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-brand-200 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-brand-200 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 bg-brand-200 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-6 bg-white border-t border-slate-100">
        <div className="relative group">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about Sections, Acts, or Circulars..."
            className="w-full pl-6 pr-16 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all group-focus-within:bg-white"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-brand-600 text-white rounded-xl flex items-center justify-center hover:bg-brand-700 transition-colors shadow-lg shadow-brand-500/20 disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </div>
        <p className="text-[10px] text-center text-slate-400 mt-4 font-bold uppercase tracking-widest">
          Secured with Statutory Citation Enforcement Logic
        </p>
      </div>
    </div>
  );
};

export default QAChat;
