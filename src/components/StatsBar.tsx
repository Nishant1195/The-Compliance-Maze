import React from 'react';
import { Users, Calendar, AlertCircle, Clock } from 'lucide-react';

interface StatsBarProps {
  stats: {
    totalClients: number;
    deadlinesThisMonth: number;
    overdueCount: number;
    criticalCount: number;
  };
}

const StatsBar = ({ stats }: StatsBarProps) => {
  const cards = [
    { label: 'Total Clients', value: stats.totalClients, icon: Users, color: 'text-brand-600', bg: 'bg-brand-50' },
    { label: 'Deadlines This Month', value: stats.deadlinesThisMonth, icon: Calendar, color: 'text-brand-600', bg: 'bg-brand-50' },
    { label: 'Overdue Obligations', value: stats.overdueCount, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Critical (≤1 Day)', value: stats.criticalCount, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className="glass-card p-6 flex items-center gap-5 hover:border-brand-300 transition-all duration-300">
            <div className={`${card.bg} ${card.color} p-4 rounded-2xl`}>
              <Icon size={28} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{card.label}</p>
              <p className="text-3xl font-black text-slate-900 mt-0.5">{card.value}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsBar;
