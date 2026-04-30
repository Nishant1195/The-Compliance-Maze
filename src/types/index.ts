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

export interface TallyTransaction {
  voucher_date: string;
  voucher_type: string;
  party_name: string;
  hsn_code: string;
  particulars: string;
  taxable_amount: number;
  igst_rate: number;
  igst_amount: number;
  cgst_rate: number;
  cgst_amount: number;
  sgst_rate: number;
  sgst_amount: number;
  total_amount: number;
  voucher_number: string;
}

export interface TaxTotals {
  taxable_value: number;
  igst: number;
  cgst: number;
  sgst: number;
  total_tax: number;
}

export interface HSNSummary {
  hsn_code: string;
  description: string;
  taxable_value: number;
  igst: number;
  cgst: number;
  sgst: number;
  transaction_count: number;
}

export interface GSTR3BSummary {
  period: string;
  outward_supplies: HSNSummary[];
  inward_supplies: HSNSummary[];
  total_outward: TaxTotals;
  total_inward: TaxTotals;
  net_tax_liability: TaxTotals;
  itc_available: TaxTotals;
  generated_at: string;
}

export interface ReminderItem {
  id: string;
  client_id: string;
  client_name: string;
  compliance_type: string;
  due_date: string;
  days_until_due: number;
  reminder_type: '7-day' | '1-day';
  penalty_per_day: number;
}
