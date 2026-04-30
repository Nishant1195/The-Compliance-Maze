'use client';

import React, { useState } from 'react';
import { Search, Filter, ChevronRight, Building2 } from 'lucide-react';
import { ClientProfile } from '@/types';

interface ClientWithObligations extends ClientProfile {
  obligations: string[];
}

interface ClientTableProps {
  clients: ClientWithObligations[];
}

const ClientTable = ({ clients }: ClientTableProps) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.client_id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getTagColor = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('gst')) return 'bg-brand-100 text-brand-700';
    if (t.includes('pf')) return 'bg-purple-100 text-purple-700';
    if (t.includes('esic')) return 'bg-orange-100 text-orange-700';
    if (t.includes('fssai')) return 'bg-brand-100 text-brand-700';
    if (t.includes('iec')) return 'bg-cyan-100 text-cyan-700';
    if (t.includes('shop act')) return 'bg-pink-100 text-pink-700';
    if (t.includes('pt') || t.includes('professional')) return 'bg-indigo-100 text-indigo-700';
    return 'bg-slate-100 text-slate-700';
  };

  const getShortName = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('gst')) return 'GST';
    if (t.includes('pf')) return 'PF';
    if (t.includes('esic')) return 'ESIC';
    if (t.includes('fssai')) return 'FSSAI';
    if (t.includes('iec')) return 'IEC';
    if (t.includes('shop act')) return 'Shop Act';
    if (t.includes('pt') || t.includes('professional')) return 'PT';
    return type;
  };

  return (
    <div className="glass-card overflow-hidden">
      <div className="p-8 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Building2 className="text-brand-600" size={24} />
            Client Directory
          </h2>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Managed Entities</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-600 transition-colors" size={18} />
            <input
              type="text"
              placeholder="Search by name, ID or PAN..."
              className="pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 w-full lg:w-80 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-black text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
            <Filter size={18} />
            Filter
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-black tracking-widest">
            <tr>
              <th className="px-8 py-5">Client Profile</th>
              <th className="px-8 py-5">Industry</th>
              <th className="px-8 py-5">Cycle</th>
              <th className="px-8 py-5">Active Registrations</th>
              <th className="px-8 py-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredClients.map((client) => (
              <tr key={client.client_id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-8 py-6">
                  <p className="font-black text-slate-900 text-base leading-tight">{client.client_name}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mt-1">{client.client_id} • PAN {client.pan}</p>
                </td>
                <td className="px-8 py-6 font-medium text-slate-700">{client.business_type}</td>
                <td className="px-8 py-6 uppercase">
                  <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${client.filing_frequency === 'monthly' ? 'bg-indigo-100 text-indigo-700' : 'bg-brand-100 text-brand-700'}`}>
                    {client.filing_frequency}
                  </span>
                </td>
                <td className="px-8 py-6">
                  <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                    {Array.from(new Set(client.obligations.map(getShortName))).map((tag) => (
                      <span key={tag} className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tighter ${getTagColor(tag)}`}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-8 py-6 text-right">
                  <button className="text-brand-600 hover:text-brand-800 font-black text-xs uppercase tracking-widest flex items-center gap-1 ml-auto group">
                    Profile <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ClientTable;
