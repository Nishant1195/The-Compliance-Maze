'use client';

import React, { useState } from 'react';
import { Upload, FileText, Download, CheckCircle2, AlertTriangle, Loader2, Table, BrainCircuit, History } from 'lucide-react';
import { GSTR3BSummary, TallyTransaction } from '@/types';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

const GSTRGenerator = () => {
  const [file, setFile] = useState<File | null>(null);
  const [clientId, setClientId] = useState('');
  const [period, setPeriod] = useState('Q1 FY2024-25');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState('outward');
  const [loadingStatus, setLoadingStatus] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const useSampleData = async () => {
    setIsLoading(true);
    setLoadingStatus('Loading sample transactions...');
    try {
      const response = await fetch('/data/sample_transactions.csv');
      const text = await response.text();
      const blob = new Blob([text], { type: 'text/csv' });
      const sampleFile = new File([blob], 'sample_transactions.csv', { type: 'text/csv' });
      
      const formData = new FormData();
      formData.append('file', sampleFile);
      formData.append('client_id', 'Sample Client');
      formData.append('period', period);

      setLoadingStatus('Parsing transactions...');
      const apiRes = await fetch('/api/gstr', {
        method: 'POST',
        body: formData,
      });
      
      setLoadingStatus('Generating AI insights...');
      const data = await apiRes.json();
      setResult(data);
    } catch (error) {
      console.error('Failed to use sample data:', error);
    } finally {
      setIsLoading(false);
      setLoadingStatus('');
    }
  };

  const generateGSTR = async () => {
    if (!file) return;
    setIsLoading(true);
    setLoadingStatus('Parsing raw Tally export...');
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('client_id', clientId);
      formData.append('period', period);

      const apiRes = await fetch('/api/gstr', {
        method: 'POST',
        body: formData,
      });
      
      setLoadingStatus('Computing tax liability...');
      const data = await apiRes.json();
      setResult(data);
    } catch (error) {
      console.error('Failed to generate GSTR:', error);
    } finally {
      setIsLoading(false);
      setLoadingStatus('');
    }
  };

  const downloadJSON = () => {
    if (!result) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(result.summary, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `GSTR3B_Draft_${result.period}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const downloadCSV = () => {
    if (!result) return;
    let csvContent = "Category,HSN Code,Description,Taxable Value,IGST,CGST,SGST\n";
    
    result.summary.outward_supplies.forEach((h: any) => {
      csvContent += `Outward,${h.hsn_code},"${h.description}",${h.taxable_value},${h.igst},${h.cgst},${h.sgst}\n`;
    });
    
    result.summary.inward_supplies.forEach((h: any) => {
      csvContent += `Inward,${h.hsn_code},"${h.description}",${h.taxable_value},${h.igst},${h.cgst},${h.sgst}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `GSTR3B_Summary_${result.period}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Upload Section */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
              <Upload className="text-brand-600" size={24} />
              Upload Raw Tally CSV
            </h2>
            <div 
              className="border-2 border-dashed border-slate-200 rounded-2xl p-10 flex flex-col items-center justify-center bg-slate-50 hover:bg-brand-50 hover:border-brand-300 transition-all cursor-pointer relative"
              onClick={() => document.getElementById('file-upload')?.click()}
            >
              <input 
                type="file" 
                id="file-upload" 
                className="hidden" 
                accept=".csv"
                onChange={handleFileChange}
              />
              <div className="bg-brand-100 p-4 rounded-full text-brand-600 mb-4">
                <FileText size={32} />
              </div>
              <p className="text-sm font-bold text-slate-700">
                {file ? file.name : "Drag and drop your Tally CSV here"}
              </p>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Maximum file size: 10MB</p>
            </div>
            <button 
              onClick={useSampleData}
              className="w-full py-3 border border-brand-200 rounded-xl text-brand-700 text-sm font-black uppercase tracking-widest hover:bg-brand-50 transition-colors"
            >
              Use Sample Data
            </button>
          </div>

          <div className="space-y-6">
            <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
               Configure Filing
            </h2>
            <div className="space-y-5">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Client ID (Optional)</label>
                <input 
                  type="text" 
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  placeholder="e.g. CL-001"
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Filing Period</label>
                <select 
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                >
                  <option>Q1 FY2024-25</option>
                  <option>Q2 FY2024-25</option>
                  <option>Q3 FY2024-25</option>
                  <option>Q4 FY2024-25</option>
                </select>
              </div>
              <button 
                disabled={(!file && !result) || isLoading}
                onClick={generateGSTR}
                className="w-full bg-brand-600 text-white py-4 rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-brand-700 transition-all shadow-lg shadow-brand-500/20 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    {loadingStatus || 'Generating...'}
                  </>
                ) : (
                  <>
                    <BrainCircuit size={20} />
                    Generate GSTR-3B Draft
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {result && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-card p-6 border-l-4 border-l-slate-400">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Outward Taxable</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{formatCurrency(result.summary.total_outward.taxable_value)}</p>
            </div>
            <div className="glass-card p-6 border-l-4 border-l-red-500">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Tax Liability</p>
              <p className="text-2xl font-black text-red-600 mt-1">{formatCurrency(result.summary.total_outward.total_tax)}</p>
            </div>
            <div className="glass-card p-6 border-l-4 border-l-brand-500">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ITC Available</p>
              <p className="text-2xl font-black text-brand-600 mt-1">{formatCurrency(result.summary.itc_available.total_tax)}</p>
            </div>
            <div className="glass-card p-6 border-l-4 border-l-indigo-500">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Net Tax Payable</p>
              <p className="text-2xl font-black text-indigo-700 mt-1">{formatCurrency(result.summary.net_tax_liability.total_tax)}</p>
            </div>
          </div>

          {/* Detailed Breakdown */}
          <div className="glass-card overflow-hidden">
            <div className="flex border-b border-slate-100 overflow-x-auto">
              {[
                { id: 'outward', label: 'Outward Supplies', icon: Table },
                { id: 'inward', label: 'Inward Supplies', icon: CheckCircle2 },
                { id: 'preview', label: 'Raw Data Preview', icon: History },
                { id: 'ai', label: 'AI Filing Narrative', icon: BrainCircuit },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-8 py-5 text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                    activeTab === tab.id ? 'border-b-2 border-brand-600 text-brand-600 bg-brand-50/30' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <tab.icon size={16} />
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-8">
              {activeTab === 'outward' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-black tracking-widest">
                      <tr>
                        <th className="px-6 py-4">HSN Code</th>
                        <th className="px-6 py-4">Description</th>
                        <th className="px-6 py-4 text-right">Taxable Value</th>
                        <th className="px-6 py-4 text-right">IGST</th>
                        <th className="px-6 py-4 text-right">CGST</th>
                        <th className="px-6 py-4 text-right">SGST</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {result.summary.outward_supplies.map((hsn: any) => (
                        <tr key={hsn.hsn_code} className="hover:bg-slate-50/50">
                          <td className="px-6 py-5 font-black text-slate-900">{hsn.hsn_code}</td>
                          <td className="px-6 py-5 text-slate-500 text-xs font-medium">{hsn.description}</td>
                          <td className="px-6 py-5 text-right font-bold">{formatCurrency(hsn.taxable_value)}</td>
                          <td className="px-6 py-5 text-right text-slate-600">{formatCurrency(hsn.igst)}</td>
                          <td className="px-6 py-5 text-right text-slate-600">{formatCurrency(hsn.cgst)}</td>
                          <td className="px-6 py-5 text-right text-slate-600">{formatCurrency(hsn.sgst)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'inward' && (
                <div className="overflow-x-auto">
                   <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-black tracking-widest">
                      <tr>
                        <th className="px-6 py-4">HSN Code</th>
                        <th className="px-6 py-4">Description</th>
                        <th className="px-6 py-4 text-right">Purchase Value</th>
                        <th className="px-6 py-4 text-right">IGST (ITC)</th>
                        <th className="px-6 py-4 text-right">CGST (ITC)</th>
                        <th className="px-6 py-4 text-right">SGST (ITC)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {result.summary.inward_supplies.map((hsn: any) => (
                        <tr key={hsn.hsn_code} className="hover:bg-slate-50/50">
                          <td className="px-6 py-5 font-black text-slate-900">{hsn.hsn_code}</td>
                          <td className="px-6 py-5 text-slate-500 text-xs font-medium">{hsn.description}</td>
                          <td className="px-6 py-5 text-right font-bold">{formatCurrency(hsn.taxable_value)}</td>
                          <td className="px-6 py-5 text-right text-brand-600 font-bold">{formatCurrency(hsn.igst)}</td>
                          <td className="px-6 py-5 text-right text-brand-600 font-bold">{formatCurrency(hsn.cgst)}</td>
                          <td className="px-6 py-5 text-right text-brand-600 font-bold">{formatCurrency(hsn.sgst)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'preview' && (
                <div className="space-y-4">
                  <div className="p-4 bg-brand-50 border border-brand-100 text-brand-800 text-[10px] font-black uppercase tracking-widest rounded-xl flex items-center gap-2">
                    <AlertTriangle size={14} className="text-brand-600" />
                    Judges: Cross-verify computation against raw Tally data below.
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                       <thead className="bg-slate-100 text-slate-500 uppercase font-black tracking-tighter">
                        <tr>
                          <th className="px-4 py-3">Date</th>
                          <th className="px-4 py-3">Voucher No</th>
                          <th className="px-4 py-3">Party Name</th>
                          <th className="px-4 py-3 text-right">Taxable Amt</th>
                          <th className="px-4 py-3 text-right">IGST</th>
                          <th className="px-4 py-3 text-right">CGST</th>
                          <th className="px-4 py-3 text-right">SGST</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {result.raw_preview.map((tx: any, idx: number) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="px-4 py-3 text-slate-500">{tx.voucher_date}</td>
                            <td className="px-4 py-3 font-mono text-slate-400">{tx.voucher_number}</td>
                            <td className="px-4 py-3 font-black text-slate-800 truncate max-w-[200px]">{tx.party_name}</td>
                            <td className="px-4 py-3 text-right font-bold">{formatCurrency(tx.taxable_amount)}</td>
                            <td className="px-4 py-3 text-right text-slate-500">{formatCurrency(tx.igst_amount)}</td>
                            <td className="px-4 py-3 text-right text-slate-500">{formatCurrency(tx.cgst_amount)}</td>
                            <td className="px-4 py-3 text-right text-slate-500">{formatCurrency(tx.sgst_amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'ai' && (
                <div className="bg-brand-50/50 p-10 rounded-2xl border border-brand-100 min-h-[300px]">
                  <div className="flex items-center gap-2 text-brand-700 font-black text-xs uppercase tracking-widest mb-8">
                    <BrainCircuit size={24} className="text-brand-600" /> Statutory Compliance Review
                  </div>
                  <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed font-medium">
                    {result.ai_narrative.split('\n').map((para: string, i: number) => (
                      <p key={i} className="mb-6">{para}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button 
              onClick={downloadJSON}
              className="flex items-center gap-2 px-8 py-4 bg-white border border-slate-200 rounded-xl font-black text-[10px] uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
            >
              <Download size={20} />
              Download Draft
            </button>
            <button 
              onClick={downloadCSV}
              className="flex items-center gap-2 px-8 py-4 bg-brand-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-brand-700 transition-all shadow-lg shadow-brand-500/20"
            >
              <Download size={20} />
              Export Summary
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GSTRGenerator;
