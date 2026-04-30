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
        return { color: 'text-amber-600 bg-amber-50 border-amber-100', icon: AlertTriangle, label: 'DUE SOON' };
      default:
        return { color: 'text-brand-600 bg-brand-50 border-brand-100', icon: CheckCircle2, label: 'OK' };
    }
  };

  return (
    <div className="glass-card overflow-hidden h-full">
      <div className="p-8 border-b border-slate-100">
        <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
          <Calendar size={20} className="text-brand-600" />
          Upcoming Deadlines
        </h2>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Next 30 Days</p>
      </div>

      <div className="divide-y divide-slate-100 overflow-y-auto max-h-[600px] bg-slate-50/20">
        {deadlines.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            No upcoming deadlines.
          </div>
        ) : (
          deadlines.map((item, index) => {
            const info = getStatusInfo(item.status);
            const StatusIcon = info.icon;
            
            return (
              <div key={`${item.client_id}-${item.compliance_type}-${index}`} className="p-6 hover:bg-white transition-colors group">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-black text-slate-900 text-sm leading-tight">{item.client_name}</p>
                      {item.previously_missed && (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-red-100 text-red-700 text-[9px] font-black uppercase tracking-tighter">
                          <AlertTriangle size={10} /> MISS LOG DETECTED
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-brand-600 font-black uppercase tracking-wider">{item.compliance_type}</p>
                    <div className="flex items-center gap-4 mt-3">
                      <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-widest">
                        <Calendar size={12} />
                        {format(parseISO(item.due_date), 'dd MMM yyyy')}
                      </div>
                      <div className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                        {item.days_until_due < 0 
                           ? `${Math.abs(item.days_until_due)}D Late` 
                           : item.days_until_due === 0 
                             ? 'Due Today' 
                             : `${item.days_until_due}D Left`}
                      </div>
                    </div>
                  </div>
                  
                  <div className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest shadow-sm ${info.color}`}>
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
