import React from 'react';
import Link from 'next/link';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import QAChat from '@/components/QAChat';

export default function QAPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            Q&A Compliance Assistant
            <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Statutory Expert
            </span>
          </h1>
          <p className="text-slate-500 mt-1">Mehta & Associates Compliance Co-pilot — Legal & Tax Advisory</p>
        </div>
        <Link 
          href="/qa/accuracy" 
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-blue-600 hover:bg-blue-50 transition-colors shadow-sm self-start"
        >
          <ShieldCheck size={18} />
          View Accuracy Report
          <ExternalLink size={14} className="opacity-50" />
        </Link>
      </header>

      <QAChat />
    </div>
  );
}
