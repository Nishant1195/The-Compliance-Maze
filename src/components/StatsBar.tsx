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
    {
      label: 'Total Clients',
      value: stats.totalClients,
      icon: Users,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Deadlines This Month',
      value: stats.deadlinesThisMonth,
      icon: Calendar,
      color: 'bg-slate-50 text-slate-600',
    },
    {
      label: 'Overdue',
      value: stats.overdueCount,
      icon: AlertCircle,
      color: 'bg-red-50 text-red-600',
      valueColor: 'text-red-600',
    },
    {
      label: 'Critical (≤1 Day)',
      value: stats.criticalCount,
      icon: Clock,
      color: 'bg-orange-50 text-orange-600',
      valueColor: 'text-orange-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{card.label}</p>
                <p className={`text-3xl font-bold mt-1 ${card.valueColor || 'text-slate-900'}`}>
                  {card.value}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${card.color}`}>
                <Icon size={24} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsBar;
