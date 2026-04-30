import { NextResponse } from 'next/server';
import { parseTallyCSV, computeGSTR3B } from '@/lib/gstr-parser';
import { generateAIResponse } from '@/lib/ai';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const clientId = formData.get('client_id') as string || 'Unknown';
    const period = formData.get('period') as string || 'Q1 FY2024-25';

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const csvText = await file.text();
    const transactions = parseTallyCSV(csvText);
    const summary = computeGSTR3B(transactions, period);

    const aiPrompt = `
You are a GST filing expert. Based on this GSTR-3B computation, provide a brief filing summary with any anomalies or flags.

Data: ${JSON.stringify(summary, null, 2)}

Provide:
1. One-line filing summary
2. Any mismatches (IGST vs CGST+SGST split anomalies)  
3. ITC utilization recommendation
4. Any HSN codes that seem unusual

Keep response under 150 words. Be specific with numbers.
`;

    const aiNarrative = await generateAIResponse(aiPrompt, "You are a professional GST consultant.", 0.2);

    return NextResponse.json({
      success: true,
      period,
      client_id: clientId,
      transactions_parsed: transactions.length,
      summary,
      ai_narrative: aiNarrative,
      raw_preview: transactions.slice(0, 5)
    });

  } catch (error) {
    console.error('GSTR API Error:', error);
    return NextResponse.json({ error: 'Failed to process GSTR-3B data' }, { status: 500 });
  }
}
