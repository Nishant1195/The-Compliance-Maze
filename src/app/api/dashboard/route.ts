import { NextResponse } from 'next/server';
import { parseClientProfiles, parseComplianceCalendar, parseMissedDeadlines } from '@/lib/csv-parser';
import { getClientObligations, getDaysUntilDue, getStatus } from '@/lib/deadline-engine';
import { DeadlineItem } from '@/types';

export async function GET() {
  try {
    const clients = parseClientProfiles();
    const calendar = parseComplianceCalendar();
    const missedLog = parseMissedDeadlines();

    const upcomingDeadlines: DeadlineItem[] = [];
    
    clients.forEach(client => {
      const obligations = getClientObligations(client, calendar);
      
      obligations.forEach(obligation => {
        const days = getDaysUntilDue(obligation.due_date);
        
        // Check if this specific client+compliance+due_date was previously missed
        const isPreviouslyMissed = missedLog.some(m => 
          m.client_id === client.client_id && 
          m.compliance_type === obligation.compliance_type &&
          m.due_date === obligation.due_date
        );

        // We only care about deadlines in the next 30 days or overdue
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

    // Sort by days until due (most urgent first)
    upcomingDeadlines.sort((a, b) => a.days_until_due - b.days_until_due);

    const stats = {
      totalClients: clients.length,
      deadlinesThisMonth: upcomingDeadlines.filter(d => d.days_until_due >= 0 && d.days_until_due <= 30).length,
      overdueCount: upcomingDeadlines.filter(d => d.status === 'overdue').length,
      criticalCount: upcomingDeadlines.filter(d => d.status === 'critical').length,
    };

    return NextResponse.json({
      stats,
      clients: clients.map(c => ({
        ...c,
        obligations: getClientObligations(c, calendar).map(o => o.compliance_type)
      })),
      upcomingDeadlines,
      missedDeadlines: missedLog
    });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
  }
}
