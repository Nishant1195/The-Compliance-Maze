import { NextResponse } from 'next/server';
import { sendComplianceEmail } from '@/lib/mailer';
import { ReminderItem } from '@/types';

export async function POST(req: Request) {
  try {
    const { reminders, recipient_email } = await req.json();

    if (!reminders || !Array.isArray(reminders) || !recipient_email) {
      return NextResponse.json({ error: 'Invalid request data' }, { status: 400 });
    }

    const results = [];

    for (const reminder of reminders) {
      try {
        await sendComplianceEmail(recipient_email, reminder);
        results.push({ id: reminder.id, success: true });
        
        // 500ms delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (err) {
        console.error(`Failed to send email for ${reminder.id}:`, err);
        results.push({ id: reminder.id, success: false, error: (err as Error).message });
      }
    }

    return NextResponse.json({
      success: true,
      results
    });

  } catch (error) {
    console.error('Send API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
