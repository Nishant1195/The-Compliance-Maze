import React from 'react';
import StatsBar from '@/components/StatsBar';
import ClientTable from '@/components/ClientTable';
import DeadlineTimeline from '@/components/DeadlineTimeline';
import MissedDeadlinesSummary from '@/components/MissedDeadlinesSummary';
import { parseClientProfiles, parseComplianceCalendar, parseMissedDeadlines } from '@/lib/csv-parser';
import { getClientObligations, getDaysUntilDue, getStatus } from '@/lib/deadline-engine';
import { DeadlineItem } from '@/types';

async function getDashboardData() {
  const clients = parseClientProfiles();
  const calendar = parseComplianceCalendar();
  const missedLog = parseMissedDeadlines();

  const upcomingDeadlines: DeadlineItem[] = [];
  
  clients.forEach(client => {
    const obligations = getClientObligations(client, calendar);
    
    obligations.forEach(obligation => {
      const days = getDaysUntilDue(obligation.due_date);
      
      const isPreviouslyMissed = missedLog.some(m => 
        m.client_id === client.client_id && 
        m.compliance_type === obligation.compliance_type &&
        m.due_date === obligation.due_date
      );

      if (days <= 30) {
        upcomingDeadlines.push({
          client_id: client.client_id,
          client_name: client.client_name,
          compliance_type: obligation.compliance_type,
          due_date: obligation.due_date,
          days_until_due: days,
          status: getStatus(days),
          previously_missed: isPreviouslyMissed
        });
      }
    });
  });

  upcomingDeadlines.sort((a, b) => a.days_until_due - b.days_until_due);

  const stats = {
    totalClients: clients.length,
    deadlinesThisMonth: upcomingDeadlines.filter(d => d.days_until_due >= 0 && d.days_until_due <= 30).length,
    overdueCount: upcomingDeadlines.filter(d => d.status === 'overdue').length,
    criticalCount: upcomingDeadlines.filter(d => d.status === 'critical').length,
  };

  return {
    stats,
    clients: clients.map(c => ({
      ...c,
      obligations: getClientObligations(c, calendar).map(o => o.compliance_type)
    })),
    upcomingDeadlines,
    missedDeadlines: missedLog
  };
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Compliance Dashboard</h1>
        <p className="text-slate-500 mt-1">Mehta & Associates Compliance Co-pilot — Live Monitoring</p>
      </header>

      <StatsBar stats={data.stats} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <ClientTable clients={data.clients} />
        </div>
        <div>
          <DeadlineTimeline deadlines={data.upcomingDeadlines} />
        </div>
      </div>

      <MissedDeadlinesSummary missed={data.missedDeadlines} />
    </div>
  );
}
