import nodemailer from 'nodemailer';
import { ReminderItem } from '@/types';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export const getEmailTemplate = (reminder: ReminderItem) => {
  const isUrgent = reminder.reminder_type === '1-day';
  const headerColor = isUrgent ? '#ef4444' : '#0f172a';
  const headerText = isUrgent ? '🚨 URGENT COMPLIANCE NOTICE' : '🔔 UPCOMING COMPLIANCE DEADLINE';
  
  return `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background-color: ${headerColor}; padding: 24px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 20px;">${headerText}</h1>
      </div>
      <div style="padding: 32px; color: #1e293b; line-height: 1.6;">
        <p>Dear <strong>${reminder.client_name}</strong>,</p>
        <p>This is an automated reminder regarding your upcoming statutory compliance obligation.</p>
        
        <div style="background-color: #f8fafc; border-left: 4px solid ${headerColor}; padding: 20px; margin: 24px 0;">
          <p style="margin: 0 0 8px 0; font-size: 14px; color: #64748b; font-weight: bold; text-transform: uppercase;">Compliance Type</p>
          <p style="margin: 0 0 16px 0; font-size: 18px; font-weight: bold;">${reminder.compliance_type}</p>
          
          <p style="margin: 0 0 8px 0; font-size: 14px; color: #64748b; font-weight: bold; text-transform: uppercase;">Due Date</p>
          <p style="margin: 0 0 16px 0; font-size: 24px; font-weight: bold; color: ${isUrgent ? '#ef4444' : '#2563eb'};">${new Date(reminder.due_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
          
          <p style="margin: 0 0 8px 0; font-size: 14px; color: #64748b; font-weight: bold; text-transform: uppercase;">Potential Penalty</p>
          <p style="margin: 0; font-size: 16px; font-weight: bold; color: #dc2626;">₹${reminder.penalty_per_day} per day after due date</p>
        </div>

        <p>Please ensure all necessary documents are shared with our team immediately to avoid any late fees or legal repercussions.</p>
        
        <div style="text-align: center; margin-top: 32px;">
          <a href="#" style="background-color: #2563eb; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Share Documents Now</a>
        </div>
      </div>
      <div style="background-color: #f1f5f9; padding: 24px; text-align: center; color: #64748b; font-size: 12px; border-top: 1px solid #e2e8f0;">
        <p style="margin: 0; font-weight: bold;">Mehta & Associates Compliance Co-pilot</p>
        <p style="margin: 4px 0 0 0;">Pune, Maharashtra | statutory@mehta-associates.com</p>
      </div>
    </div>
  `;
};

export async function sendComplianceEmail(recipient: string, reminder: ReminderItem) {
  const isUrgent = reminder.reminder_type === '1-day';
  const subject = isUrgent 
    ? `🚨 URGENT — ${reminder.compliance_type} due TOMORROW | ${reminder.client_name}`
    : `🔔 Compliance Reminder — ${reminder.compliance_type} due in 7 days | ${reminder.client_name}`;

  const html = getEmailTemplate(reminder);

  return transporter.sendMail({
    from: `"Mehta & Associates" <${process.env.GMAIL_USER}>`,
    to: recipient,
    subject: subject,
    html: html,
  });
}
