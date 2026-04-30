import { differenceInDays, isBefore, parseISO, startOfDay } from 'date-fns';
import { ClientProfile, CalendarEntry, DeadlineItem } from '@/types';

export function getClientObligations(client: ClientProfile, calendar: CalendarEntry[]): CalendarEntry[] {
  return calendar.filter((entry) => {
    const type = entry.compliance_type.toLowerCase();
    
    // GST Logic
    if (type.includes('gst')) {
      if (!client.gstin) return false;
      // Filter by filing frequency
      if (type.includes('monthly') && client.filing_frequency !== 'monthly') return false;
      if (type.includes('quarterly') && client.filing_frequency !== 'quarterly') return false;
      return true;
    }

    // PF Logic
    if (type.includes('pf') || type.includes('provident fund')) {
      return !!client.pf_reg;
    }

    // ESIC Logic
    if (type.includes('esic')) {
      return !!client.esic_reg;
    }

    // FSSAI Logic
    if (type.includes('fssai')) {
      return !!client.fssai_reg;
    }

    // IEC Logic
    if (type.includes('iec') || type.includes('import export')) {
      return !!client.iec_code;
    }

    // Shop Act Logic
    if (type.includes('shop act')) {
      return !!client.shop_act_state;
    }

    // Professional Tax Logic
    if (type.includes('professional tax') || type.includes('pt')) {
      return !!client.professional_tax_state;
    }

    return false;
  });
}

export function getDaysUntilDue(dueDate: string): number {
  const today = startOfDay(new Date());
  const due = startOfDay(parseISO(dueDate));
  return differenceInDays(due, today);
}

export function isOverdue(dueDate: string): boolean {
  const today = startOfDay(new Date());
  const due = startOfDay(parseISO(dueDate));
  return isBefore(due, today);
}

export function getStatus(days: number): 'overdue' | 'critical' | 'warning' | 'ok' {
  if (days < 0) return 'overdue';
  if (days <= 1) return 'critical';
  if (days <= 7) return 'warning';
  return 'ok';
}
