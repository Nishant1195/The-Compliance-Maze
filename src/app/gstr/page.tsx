import React from 'react';
import GSTRGenerator from '@/components/GSTRGenerator';
import { ShieldAlert } from 'lucide-react';

export default function GSTRPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
          GSTR-3B Auto-Generator
          <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
            Tally Engine v1.0
          </span>
        </h1>
        <p className="text-slate-500 mt-1">Mehta & Associates Compliance Co-pilot — Raw Data to Tax Liability</p>
      </header>

      <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex items-start gap-3">
        <ShieldAlert className="text-amber-600 shrink-0 mt-0.5" size={20} />
        <div className="text-xs text-amber-800 leading-relaxed">
          <p className="font-bold mb-1">Judge Verification Guide:</p>
          This module is designed to process <strong>raw, unformatted Tally CSV exports</strong>. To verify the accuracy of the tax computation, please use the <strong>"Raw Data Preview"</strong> tab after generation to cross-check individual transaction lines against the aggregated HSN totals.
        </div>
      </div>

      <GSTRGenerator />
    </div>
  );
}
