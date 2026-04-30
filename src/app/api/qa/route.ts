import { NextResponse } from 'next/server';
import { generateAIResponse } from '@/lib/ai';
import { getQADataset, getGSTCirculars } from '@/lib/qa-data';

export async function POST(req: Request) {
  try {
    const { question } = await req.json();

    if (!question) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    const trainingData = getQADataset();
    const circulars = getGSTCirculars();
    const topCirculars = circulars.slice(0, 10);

    const systemPrompt = `
You are a statutory compliance expert for Indian MSMEs and CA firms.
You ONLY answer questions about Indian tax and labour law compliance.

CITATION RULES (MANDATORY — no exceptions):
- Every answer MUST cite the exact Act name
- Every answer MUST cite the exact Section number
- Every answer MUST cite a CBIC Circular or relevant notification
- End EVERY answer with: "⚠️ This is not legal advice. Consult your CA for specific situations."
- If you cannot find a specific section number, say so explicitly — do NOT make one up

ANSWER FORMAT (always follow this structure):
[Direct answer in 2-3 sentences]

📋 Statutory Reference:
- Act: [Full Act name with year]
- Section: [Section number]
- Circular/Notification: [Circular reference]

⚠️ This is not legal advice. Consult your CA for specific situations.

GST CIRCULARS CONTEXT:
${topCirculars.map(c => `- ${c.circular_id}: ${c.title} (${c.summary})`).join('\n')}

TRAINING EXAMPLES:
${trainingData.map(d => `
Q: ${d.question}
A: ${d.answer}
📋 Statutory Reference:
- Act: ${d.source_act}
- Section: ${d.section_number}
- Circular/Notification: ${d.circular_ref}
⚠️ This is not legal advice. Consult your CA for specific situations.
`).join('\n\n')}
`;

    const answer = await generateAIResponse(question, systemPrompt, 0.1);

    // Parse citations
    const actMatch = answer.match(/Act:\s*(.*)/i);
    const sectionMatch = answer.match(/Section:\s*(.*)/i);
    const circularMatch = answer.match(/Circular\/Notification:\s*(.*)/i);

    const citations = {
      act: actMatch ? actMatch[1].trim() : 'Not found',
      section: sectionMatch ? sectionMatch[1].trim() : 'Not found',
      circular: circularMatch ? circularMatch[1].trim() : 'Not found',
    };

    // Check for superseded warning
    let supersededWarning = null;
    const mentionedCircular = citations.circular.toLowerCase();
    const foundCircular = circulars.find(c => mentionedCircular.includes(c.circular_id.toLowerCase()));
    
    if (foundCircular && !foundCircular.active) {
      supersededWarning = `⚠️ WARNING: The circular mentioned (${foundCircular.circular_id}) has been superseded by a later notification. Please verify current applicability.`;
    }

    return NextResponse.json({
      answer,
      citations,
      model_used: "openrouter", // In a real production app, you'd track which one succeeded
      superseded_warning: supersededWarning
    });

  } catch (error) {
    console.error('QA API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
