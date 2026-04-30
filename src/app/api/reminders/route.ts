import { NextResponse } from 'next/server';
import { parseClientProfiles, parseComplianceCalendar } from '@/lib/csv-parser';
import { getClientObligations, getDaysUntilDue } from '@/lib/deadline-engine';
import { ReminderItem } from '@/types';

export async function GET() {
  try {
    const clients = parseClientProfiles();
    const calendar = parseComplianceCalendar();
    
    const reminders: ReminderItem[] = [];

    clients.forEach(client => {
      const obligations = getClientObligations(client, calendar);
      
      obligations.forEach(obligation => {
        const days = getDaysUntilDue(obligation.due_date);
        
        if (days === 7 || days === 1) {
          reminders.push({
            id: `${client.client_id}-${obligation.compliance_type}-${obligation.due_date}`,
            client_id: client.client_id,
            client_name: client.client_name,
            compliance_type: obligation.compliance_type,
            due_date: obligation.due_date,
            days_until_due: days,
            reminder_type: days === 7 ? '7-day' : '1-day',
            penalty_per_day: obligation.penalty_per_day
          });
        }
      });
    });

    return NextResponse.json({
      success: true,
      reminders: reminders.sort((a, b) => a.days_until_due - b.days_until_due),
      stats: {
        urgentCount: reminders.filter(r => r.reminder_type === '1-day').length,
        upcomingCount: reminders.filter(r => r.reminder_type === '7-day').length,
        totalTracked: clients.length
      }
    });

  } catch (error) {
    console.error('Reminders API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch reminders' }, { status: 500 });
  }
}
