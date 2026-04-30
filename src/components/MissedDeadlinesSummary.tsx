import React from 'react';
import { IndianRupee, AlertCircle, TrendingDown } from 'lucide-react';
import { MissedDeadline } from '@/types';
import { format, parseISO } from 'date-fns';

interface MissedDeadlinesSummaryProps {
  missed: MissedDeadline[];
}

const MissedDeadlinesSummary = ({ missed }: MissedDeadlinesSummaryProps) => {
  const totalPenalty = missed.reduce((sum, item) => sum + item.penalty_amount, 0);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mt-8">
      <div className="p-6 bg-red-50 border-b border-red-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-red-900 flex items-center gap-2">
            <AlertCircle size={20} />
            Historical Missed Deadlines Summary (FY23-24)
          </h2>
          <p className="text-sm text-red-700 mt-1">Ground truth logs for penalty monitoring and process improvement.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-lg border border-red-200 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Total Penalty Impact</p>
          <p className="text-xl font-bold text-red-600 flex items-center">
            <IndianRupee size={18} />
            {(totalPenalty / 100000).toFixed(1)}L
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4 font-semibold">Client ID</th>
              <th className="px-6 py-4 font-semibold">Compliance Type</th>
              <th className="px-6 py-4 font-semibold">Days Late</th>
              <th className="px-6 py-4 font-semibold">Penalty</th>
              <th className="px-6 py-4 font-semibold">Reason Noted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {missed.map((item, index) => (
              <tr key={index} className="hover:bg-red-50/20 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900">{item.client_id}</td>
                <td className="px-6 py-4 text-slate-600">{item.compliance_type}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 rounded bg-red-100 text-red-700 text-[11px] font-bold">
                    {item.days_late} Days
                  </span>
                </td>
                <td className="px-6 py-4 font-bold text-slate-900">
                  ₹{item.penalty_amount.toLocaleString('en-IN')}
                </td>
                <td className="px-6 py-4 text-slate-500 italic">"{item.reason_noted}"</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MissedDeadlinesSummary;
