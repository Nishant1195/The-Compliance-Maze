import React from 'react';
import { IndianRupee, AlertCircle, TrendingDown, History } from 'lucide-react';
import { MissedDeadline } from '@/types';

interface MissedDeadlinesSummaryProps {
  missed: MissedDeadline[];
}

const MissedDeadlinesSummary = ({ missed }: MissedDeadlinesSummaryProps) => {
  const totalPenalty = missed.reduce((sum, item) => sum + item.penalty_amount, 0);

  return (
    <div className="glass-card overflow-hidden mt-12 border-red-100 bg-red-50/10">
      <div className="p-8 border-b border-red-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-black text-red-900 flex items-center gap-2">
            <History size={24} className="text-red-600" />
            Historical Missed Deadlines (FY23-24)
          </h2>
          <p className="text-[10px] font-black text-red-500 uppercase tracking-widest mt-1">Ground Truth Audit Logs</p>
        </div>
        <div className="bg-white px-6 py-3 rounded-2xl border border-red-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Aggregate Penalty Impact</p>
          <p className="text-2xl font-black text-red-600 flex items-center gap-1">
            <IndianRupee size={20} />
            {(totalPenalty / 100000).toFixed(1)}L
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-red-50/50 text-red-900 text-[10px] uppercase font-black tracking-widest">
            <tr>
              <th className="px-8 py-5">Client ID</th>
              <th className="px-8 py-5">Compliance Event</th>
              <th className="px-8 py-5">Delay</th>
              <th className="px-8 py-5">Statutory Penalty</th>
              <th className="px-8 py-5">Root Cause Analysis</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-red-100 text-sm">
            {missed.map((item, index) => (
              <tr key={index} className="hover:bg-red-50/50 transition-colors">
                <td className="px-8 py-6 font-black text-slate-700">{item.client_id}</td>
                <td className="px-8 py-6 text-slate-600 font-medium">{item.compliance_type}</td>
                <td className="px-8 py-6">
                  <span className="px-2 py-1 rounded-md bg-red-100 text-red-700 text-[10px] font-black uppercase tracking-tighter">
                    {item.days_late} Days Late
                  </span>
                </td>
                <td className="px-8 py-6 font-black text-slate-900">
                  ₹{item.penalty_amount.toLocaleString('en-IN')}
                </td>
                <td className="px-8 py-6 text-slate-500 italic text-xs font-medium">"{item.reason_noted}"</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MissedDeadlinesSummary;
