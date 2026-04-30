import Papa from 'papaparse';
import { TallyTransaction, GSTR3BSummary, HSNSummary, TaxTotals } from '@/types';

const HSN_DESCRIPTIONS: Record<string, string> = {
  '4819': 'Cartons, boxes, cases, bags and other packing containers',
  '8471': 'Automatic data processing machines and units thereof',
  '9403': 'Other furniture and parts thereof',
  '7308': 'Structures and parts of structures of iron or steel',
  '3923': 'Articles for the conveyance or packing of goods, of plastics',
};

export function parseTallyCSV(csvText: string): TallyTransaction[] {
  const { data } = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim().toLowerCase().replace(/\s+/g, '_'),
  });

  return (data as any[]).filter(row => row.hsn_code && row.taxable_amount).map(row => {
    const parseAmount = (val: any) => {
      if (typeof val === 'number') return val;
      if (!val) return 0;
      // Remove commas and handle Indian numbering system
      return parseFloat(val.toString().replace(/,/g, ''));
    };

    return {
      voucher_date: row.voucher_date,
      voucher_type: row.voucher_type,
      party_name: row.party_name,
      hsn_code: row.hsn_code.toString(),
      particulars: row.particulars,
      taxable_amount: parseAmount(row.taxable_amount),
      igst_rate: parseAmount(row.igst_rate),
      igst_amount: parseAmount(row.igst_amount),
      cgst_rate: parseAmount(row.cgst_rate),
      cgst_amount: parseAmount(row.cgst_amount),
      sgst_rate: parseAmount(row.sgst_rate),
      sgst_amount: parseAmount(row.sgst_amount),
      total_amount: parseAmount(row.total_amount),
      voucher_number: row.voucher_number,
    };
  });
}

export function computeGSTR3B(transactions: TallyTransaction[], period: string): GSTR3BSummary {
  const outwardMap = new Map<string, HSNSummary>();
  const inwardMap = new Map<string, HSNSummary>();

  transactions.forEach(tx => {
    const isSales = tx.voucher_type.toLowerCase().includes('sales');
    const isPurchase = tx.voucher_type.toLowerCase().includes('purchase');
    const isCreditNote = tx.voucher_type.toLowerCase().includes('credit note');

    const targetMap = (isSales || (isCreditNote && tx.taxable_amount < 0)) ? outwardMap : inwardMap;
    
    // Handle Credit Notes as negative sales or inward depending on type
    const multiplier = isCreditNote ? -1 : 1;

    const existing = targetMap.get(tx.hsn_code) || {
      hsn_code: tx.hsn_code,
      description: HSN_DESCRIPTIONS[tx.hsn_code] || 'General Merchandise',
      taxable_value: 0,
      igst: 0,
      cgst: 0,
      sgst: 0,
      transaction_count: 0
    };

    existing.taxable_value += tx.taxable_amount * multiplier;
    existing.igst += tx.igst_amount * multiplier;
    existing.cgst += tx.cgst_amount * multiplier;
    existing.sgst += tx.sgst_amount * multiplier;
    existing.transaction_count += 1;

    targetMap.set(tx.hsn_code, existing);
  });

  const outwardList = Array.from(outwardMap.values());
  const inwardList = Array.from(inwardMap.values());

  const sumTotals = (list: HSNSummary[]): TaxTotals => {
    const totals = list.reduce((acc, curr) => ({
      taxable_value: acc.taxable_value + curr.taxable_value,
      igst: acc.igst + curr.igst,
      cgst: acc.cgst + curr.cgst,
      sgst: acc.sgst + curr.sgst,
    }), { taxable_value: 0, igst: 0, cgst: 0, sgst: 0 });

    return {
      ...totals,
      total_tax: totals.igst + totals.cgst + totals.sgst
    };
  };

  const totalOutward = sumTotals(outwardList);
  const totalInward = sumTotals(inwardList);

  return {
    period,
    outward_supplies: outwardList,
    inward_supplies: inwardList,
    total_outward: totalOutward,
    total_inward: totalInward,
    itc_available: totalInward, // Simplified: All inward tax is ITC eligible
    net_tax_liability: {
      taxable_value: totalOutward.taxable_value,
      igst: Math.max(0, totalOutward.igst - totalInward.igst),
      cgst: Math.max(0, totalOutward.cgst - totalInward.cgst),
      sgst: Math.max(0, totalOutward.sgst - totalInward.sgst),
      total_tax: Math.max(0, totalOutward.total_tax - totalInward.total_tax)
    },
    generated_at: new Date().toISOString()
  };
}
