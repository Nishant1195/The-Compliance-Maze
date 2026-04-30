export interface ClientProfile {
  client_id: string;
  client_name: string;
  business_type: string;
  gstin?: string;
  pan: string;
  pf_reg?: string;
  esic_reg?: string;
  shop_act_state?: string;
  professional_tax_state?: string;
  fssai_reg?: string;
  iec_code?: string;
  turnover_slab: string;
  filing_frequency: 'monthly' | 'quarterly';
}

export interface CalendarEntry {
  compliance_type: string;
  frequency: string;
  period: string;
  due_date: string;
  applicability_condition: string;
  penalty_per_day: number;
  penalty_cap: number;
}

export interface MissedDeadline {
  client_id: string;
  compliance_type: string;
  due_date: string;
  filed_date: string;
  days_late: number;
  penalty_amount: number;
  reason_noted: string;
}

export interface DeadlineItem {
  client_id: string;
  client_name: string;
  compliance_type: string;
  due_date: string;
  days_until_due: number;
  status: 'overdue' | 'critical' | 'warning' | 'ok';
  previously_missed?: boolean;
}

export interface DashboardData {
  totalClients: number;
  deadlinesThisMonth: number;
  overdueCount: number;
  criticalCount: number;
  clients: ClientProfile[];
  upcomingDeadlines: DeadlineItem[];
  missedDeadlines: MissedDeadline[];
}
