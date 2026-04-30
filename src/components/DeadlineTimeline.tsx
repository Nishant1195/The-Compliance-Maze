import React from 'react';
import { Calendar, AlertTriangle, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { DeadlineItem } from '@/types';
import { format, parseISO } from 'date-fns';

interface DeadlineTimelineProps {
  deadlines: DeadlineItem[];
}

const DeadlineTimeline = ({ deadlines }: DeadlineTimelineProps) => {
  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'overdue':
        return { color: 'text-red-600 bg-red-50 border-red-100', icon: AlertCircle, label: 'OVERDUE' };
      case 'critical':
        return { color: 'text-orange-600 bg-orange-50 border-orange-100', icon: Clock, label: 'CRITICAL' };
      case 'warning':
        return { color: 'text-yellow-600 bg-yellow-50 border-yellow-100', icon: AlertTriangle, label: 'DUE SOON' };
      default:
        return { color: 'text-green-600 bg-green-50 border-green-100', icon: CheckCircle2, label: 'OK' };
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-full">
      <div className="p-6 border-b border-slate-100">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Calendar size={20} className="text-blue-500" />
          Upcoming Deadlines (30 Days)
        </h2>
      </div>

      <div className="divide-y divide-slate-100 overflow-y-auto max-h-[600px]">
        {deadlines.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            No upcoming deadlines in the next 30 days.
          </div>
        ) : (
          deadlines.map((item, index) => {
            const info = getStatusInfo(item.status);
            const StatusIcon = info.icon;
            
            return (
              <div key={`${item.client_id}-${item.compliance_type}-${index}`} className="p-4 hover:bg-slate-50 transition-colors group">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-bold text-slate-900">{item.client_name}</p>
                      {item.previously_missed && (
                        <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[10px] font-bold animate-pulse">
                          <AlertTriangle size={10} /> PREVIOUSLY MISSED
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 font-medium">{item.compliance_type}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <Calendar size={14} />
                        {format(parseISO(item.due_date), 'dd MMM yyyy')}
                      </div>
                      <div className="text-xs font-semibold text-slate-700">
                        {item.days_until_due < 0 
                          ? `${Math.abs(item.days_until_due)} days late` 
                          : item.days_until_due === 0 
                            ? 'Due today' 
                            : `${item.days_until_due} days remaining`}
                      </div>
                    </div>
                  </div>
                  
                  <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full border text-[11px] font-bold ${info.color}`}>
                    <StatusIcon size={14} />
                    {info.label}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default DeadlineTimeline;
