'use client';

import React, { useState, useEffect } from 'react';
import { Bell, Mail, AlertCircle, Clock, CheckCircle2, Loader2, Eye, Send, Filter, Check } from 'lucide-react';
import { ReminderItem } from '@/types';

const RemindersPage = () => {
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<'7-day' | '1-day'>('1-day');
  const [recipientEmail, setRecipientEmail] = useState('nishant8830875196@gmail.com');
  const [isSending, setIsSending] = useState(false);
  const [sendResults, setSendResults] = useState<Record<string, 'sending' | 'success' | 'error'>>({});
  const [previewReminder, setPreviewReminder] = useState<ReminderItem | null>(null);

  useEffect(() => {
    fetchReminders();
  }, []);

  const fetchReminders = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/reminders');
      const data = await res.json();
      setReminders(data.reminders);
      setStats(data.stats);
    } catch (err) {
      console.error('Failed to fetch reminders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) newSelected.delete(id);
    else newSelected.add(id);
    setSelectedIds(newSelected);
  };

  const selectAllInTab = () => {
    const tabReminders = reminders.filter(r => r.reminder_type === activeTab);
    const newSelected = new Set(selectedIds);
    tabReminders.forEach(r => newSelected.add(r.id));
    setSelectedIds(newSelected);
  };

  const sendSelected = async () => {
    const toSend = reminders.filter(r => selectedIds.has(r.id));
    if (toSend.length === 0) return;

    setIsSending(true);
    const initialStatus = { ...sendResults };
    toSend.forEach(r => initialStatus[r.id] = 'sending');
    setSendResults(initialStatus);

    try {
      // We send one by one to show progress in UI, although API also does it
      for (const reminder of toSend) {
        const res = await fetch('/api/reminders/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reminders: [reminder], recipient_email: recipientEmail }),
        });
        const data = await res.json();
        
        setSendResults(prev => ({
          ...prev,
          [reminder.id]: data.results[0].success ? 'success' : 'error'
        }));
      }
    } catch (err) {
      console.error('Send failed:', err);
    } finally {
      setIsSending(false);
    }
  };

  const filteredReminders = reminders.filter(r => r.reminder_type === activeTab);

  return (
    <div className="space-y-8 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            Gmail Reminder System
            <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Deliverable D4
            </span>
          </h1>
          <p className="text-slate-500 mt-1">Mehta & Associates Compliance Co-pilot — Automated Client Communication</p>
        </div>
      </header>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-red-50 p-3 rounded-lg text-red-600">
            <AlertCircle size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Urgent (1-Day)</p>
            <p className="text-2xl font-black text-slate-900">{stats?.urgentCount || 0}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-blue-50 p-3 rounded-lg text-blue-600">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">7-Day Reminders</p>
            <p className="text-2xl font-black text-slate-900">{stats?.upcomingCount || 0}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-slate-50 p-3 rounded-lg text-slate-600">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Tracked Clients</p>
            <p className="text-2xl font-black text-slate-900">{stats?.totalTracked || 68}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Reminder List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="flex border-b border-slate-200">
              <button 
                onClick={() => setActiveTab('1-day')}
                className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === '1-day' ? 'bg-red-50 text-red-600 border-b-2 border-red-500' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <AlertCircle size={18} /> Urgent (1-Day)
              </button>
              <button 
                onClick={() => setActiveTab('7-day')}
                className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === '7-day' ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-500' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <Clock size={18} /> 7-Day Reminders
              </button>
            </div>

            <div className="p-4 bg-slate-50 flex justify-between items-center">
              <button 
                onClick={selectAllInTab}
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                Select All in {activeTab === '1-day' ? 'Urgent' : 'Upcoming'}
              </button>
              <span className="text-xs text-slate-500">{filteredReminders.length} items found</span>
            </div>

            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
              {isLoading ? (
                <div className="p-12 text-center text-slate-500 space-y-4">
                  <Loader2 className="animate-spin mx-auto text-blue-500" size={32} />
                  <p>Analyzing compliance calendar...</p>
                </div>
              ) : filteredReminders.length === 0 ? (
                <div className="p-12 text-center text-slate-500 italic">
                   No {activeTab} reminders for today.
                </div>
              ) : (
                filteredReminders.map((reminder) => (
                  <div key={reminder.id} className="p-4 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <input 
                        type="checkbox" 
                        checked={selectedIds.has(reminder.id)}
                        onChange={() => toggleSelect(reminder.id)}
                        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <div>
                        <p className="font-bold text-slate-900">{reminder.client_name}</p>
                        <p className="text-sm text-slate-600 font-medium">{reminder.compliance_type}</p>
                        <p className="text-xs text-slate-400 mt-1">Due: {new Date(reminder.due_date).toLocaleDateString('en-IN')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {sendResults[reminder.id] === 'sending' && <Loader2 className="animate-spin text-blue-500" size={18} />}
                      {sendResults[reminder.id] === 'success' && <CheckCircle2 className="text-emerald-500" size={18} />}
                      {sendResults[reminder.id] === 'error' && <AlertCircle className="text-red-500" size={18} />}
                      
                      <button 
                        onClick={() => setPreviewReminder(reminder)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Preview Email"
                      >
                        <Eye size={18} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Send Panel */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Mail className="text-blue-500" size={20} />
              Send Dispatcher
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Recipient Email</label>
                <input 
                  type="email" 
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className="w-full p-3 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="name@company.com"
                />
                <p className="text-[10px] text-slate-400 mt-2 italic">Note: In production, emails are fetched from client profile.</p>
              </div>

              <div className="pt-4 space-y-3">
                <button 
                  disabled={selectedIds.size === 0 || isSending}
                  onClick={sendSelected}
                  className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-lg shadow-blue-100"
                >
                  {isSending ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                  Send Selected ({selectedIds.size})
                </button>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    disabled={isSending}
                    className="py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                    onClick={() => {
                      const all7 = reminders.filter(r => r.reminder_type === '7-day').map(r => r.id);
                      setSelectedIds(new Set(all7));
                      setActiveTab('7-day');
                    }}
                  >
                    Select All 7-Day
                  </button>
                  <button 
                    disabled={isSending}
                    className="py-2 border border-red-200 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
                    onClick={() => {
                      const all1 = reminders.filter(r => r.reminder_type === '1-day').map(r => r.id);
                      setSelectedIds(new Set(all1));
                      setActiveTab('1-day');
                    }}
                  >
                    Select All Urgent
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 flex items-start gap-3">
            <AlertCircle className="text-amber-600 shrink-0 mt-0.5" size={16} />
            <p className="text-[11px] text-amber-800 leading-relaxed font-medium">
              Sequential dispatch active. A 500ms delay is applied between emails to ensure reliable delivery through Gmail SMTP and avoid rate limiting.
            </p>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewReminder && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
             <div className="p-4 border-b border-slate-100 flex items-center justify-between">
               <h3 className="font-bold text-slate-800">Email Preview</h3>
               <button onClick={() => setPreviewReminder(null)} className="p-1 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                 <Check size={24} />
               </button>
             </div>
             <div className="p-8 bg-slate-100 max-h-[70vh] overflow-y-auto">
                {/* Mocked Template Rendering */}
                <div 
                  className="bg-white shadow-sm rounded-lg"
                  dangerouslySetInnerHTML={{ __html: `
                    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
                      <div style="background-color: ${previewReminder.reminder_type === '1-day' ? '#ef4444' : '#0f172a'}; padding: 24px; text-align: center; color: white;">
                        <h1 style="margin: 0; font-size: 20px;">${previewReminder.reminder_type === '1-day' ? '🚨 URGENT COMPLIANCE NOTICE' : '🔔 UPCOMING COMPLIANCE DEADLINE'}</h1>
                      </div>
                      <div style="padding: 32px; color: #1e293b; line-height: 1.6;">
                        <p>Dear <strong>${previewReminder.client_name}</strong>,</p>
                        <p>This is an automated reminder regarding your upcoming statutory compliance obligation.</p>
                        <div style="background-color: #f8fafc; border-left: 4px solid ${previewReminder.reminder_type === '1-day' ? '#ef4444' : '#0f172a'}; padding: 20px; margin: 24px 0;">
                          <p style="margin: 0 0 8px 0; font-size: 14px; color: #64748b; font-weight: bold; text-transform: uppercase;">Compliance Type</p>
                          <p style="margin: 0 0 16px 0; font-size: 18px; font-weight: bold;">${previewReminder.compliance_type}</p>
                          <p style="margin: 0 0 8px 0; font-size: 14px; color: #64748b; font-weight: bold; text-transform: uppercase;">Due Date</p>
                          <p style="margin: 0 0 16px 0; font-size: 24px; font-weight: bold; color: ${previewReminder.reminder_type === '1-day' ? '#ef4444' : '#2563eb'};">${new Date(previewReminder.due_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                          <p style="margin: 0 0 8px 0; font-size: 14px; color: #64748b; font-weight: bold; text-transform: uppercase;">Potential Penalty</p>
                          <p style="margin: 0; font-size: 16px; font-weight: bold; color: #dc2626;">₹${previewReminder.penalty_per_day} per day after due date</p>
                        </div>
                        <p>Please ensure all necessary documents are shared with our team immediately to avoid any late fees or legal repercussions.</p>
                        <div style="text-align: center; margin-top: 32px;">
                          <div style="background-color: #2563eb; color: white; padding: 14px 28px; border-radius: 8px; font-weight: bold; display: inline-block;">Share Documents Now</div>
                        </div>
                      </div>
                      <div style="background-color: #f1f5f9; padding: 24px; text-align: center; color: #64748b; font-size: 12px; border-top: 1px solid #e2e8f0;">
                        <p style="margin: 0; font-weight: bold;">Mehta & Associates Compliance Co-pilot</p>
                        <p style="margin: 4px 0 0 0;">Pune, Maharashtra | statutory@mehta-associates.com</p>
                      </div>
                    </div>
                  `}}
                />
             </div>
             <div className="p-4 border-t border-slate-100 flex justify-end gap-3">
                <button onClick={() => setPreviewReminder(null)} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
                  Close Preview
                </button>
                <button 
                  onClick={() => {
                    setSelectedIds(new Set([previewReminder.id]));
                    setPreviewReminder(null);
                    sendSelected();
                  }}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
                >
                  Send This Email Now
                </button>
             </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default RemindersPage;
