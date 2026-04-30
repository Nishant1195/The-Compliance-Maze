'use client';

import React, { useState } from 'react';
import { Search, Filter, ChevronRight } from 'lucide-react';
import { ClientProfile } from '@/types';

interface ClientWithObligations extends ClientProfile {
  obligations: string[];
}

interface ClientTableProps {
  clients: ClientWithObligations[];
}

const ClientTable = ({ clients }: ClientTableProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.client_id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getTagColor = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('gst')) return 'bg-blue-100 text-blue-700';
    if (t.includes('pf')) return 'bg-purple-100 text-purple-700';
    if (t.includes('esic')) return 'bg-orange-100 text-orange-700';
    if (t.includes('fssai')) return 'bg-green-100 text-green-700';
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
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-lg font-bold text-slate-800">Client Directory</h2>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search clients..."
              className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50">
            <Filter size={18} />
            Filter
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4 font-semibold">Client Name</th>
              <th className="px-6 py-4 font-semibold">Business Type</th>
              <th className="px-6 py-4 font-semibold">Frequency</th>
              <th className="px-6 py-4 font-semibold">Applicable Compliance</th>
              <th className="px-6 py-4 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredClients.map((client) => (
              <tr key={client.client_id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4">
                  <p className="font-bold text-slate-900">{client.client_name}</p>
                  <p className="text-xs text-slate-500">{client.client_id} | PAN: {client.pan}</p>
                </td>
                <td className="px-6 py-4 text-slate-600">{client.business_type}</td>
                <td className="px-6 py-4 uppercase">
                  <span className={`px-2 py-1 rounded text-[10px] font-bold ${client.filing_frequency === 'monthly' ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'}`}>
                    {client.filing_frequency}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-1.5">
                    {/* Extract unique short names to avoid redundant tags */}
                    {Array.from(new Set(client.obligations.map(getShortName))).map((tag) => (
                      <span key={tag} className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getTagColor(tag)}`}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 ml-auto">
                    View Details <ChevronRight size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filteredClients.length === 0 && (
        <div className="p-12 text-center text-slate-500">
          No clients found matching your search.
        </div>
      )}
    </div>
  );
};

export default ClientTable;
