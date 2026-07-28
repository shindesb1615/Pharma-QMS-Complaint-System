import React, { useState } from 'react';
import { Complaint, Severity, WorkflowStatus } from '../types/qms';
import { StatusBadge } from '../components/StatusBadge';
import { FileText, Plus, AlertTriangle, ShieldAlert, Sparkles, Search, Filter, Eye, ArrowUpDown, Building2 } from 'lucide-react';

interface ComplaintListProps {
  complaints: Complaint[];
  onSelectComplaint: (id: string) => void;
  onNewComplaintClick: () => void;
}

export const ComplaintList: React.FC<ComplaintListProps> = ({
  complaints,
  onSelectComplaint,
  onNewComplaintClick,
}) => {
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterProductType, setFilterProductType] = useState<string>('ALL');
  const [sortField, setSortField] = useState<'date' | 'severity' | 'batch'>('date');

  // Stats Counters
  const total = complaints.length;
  const criticalCount = complaints.filter((c) => c.severity === 'Critical').length;
  const majorCount = complaints.filter((c) => c.severity === 'Major').length;
  const openCapas = complaints.filter((c) => c.status !== 'Closed').length;
  const urgentFarCount = complaints.filter((c) => c.regulatoryReportingUrgent).length;

  // Filter Logic
  const filtered = complaints.filter((c) => {
    if (filterSeverity !== 'ALL' && c.severity !== filterSeverity) return false;
    if (filterStatus !== 'ALL' && c.status !== filterStatus) return false;
    if (filterProductType !== 'ALL' && c.productType !== filterProductType) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Pharmaceutical Complaint Repository
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            21 CFR Part 211 compliant intake, AI triage, RCA 5-Why Fishbone, and CAPA tracking
          </p>
        </div>

        <button
          onClick={onNewComplaintClick}
          className="px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Log New Complaint
        </button>
      </div>

      {/* Stats Summary Cards Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Complaints</span>
            <FileText className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {total}
          </p>
          <p className="text-[11px] text-slate-400">{openCapas} Pending Resolution</p>
        </div>

        <div className="p-4 rounded-xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-rose-800 dark:text-rose-300 text-xs font-semibold">
            <span>Critical Severity</span>
            <ShieldAlert className="w-4 h-4 text-rose-600 animate-pulse" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-rose-700 dark:text-rose-300">
            {criticalCount}
          </p>
          <p className="text-[11px] text-rose-600/80 dark:text-rose-400">High Patient Impact</p>
        </div>

        <div className="p-4 rounded-xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-amber-800 dark:text-amber-300 text-xs font-semibold">
            <span>Major Quality Defects</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-amber-700 dark:text-amber-300">
            {majorCount}
          </p>
          <p className="text-[11px] text-amber-600/80 dark:text-amber-400">Active RCA / CAPA</p>
        </div>

        <div className="p-4 rounded-xl bg-purple-50/50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-purple-800 dark:text-purple-300 text-xs font-semibold">
            <span>FDA 15-Day FAR Urgent</span>
            <Sparkles className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-purple-700 dark:text-purple-300">
            {urgentFarCount}
          </p>
          <p className="text-[11px] text-purple-600/80 dark:text-purple-400">Regulatory Triggers</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
        
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
            <Filter className="w-3.5 h-3.5 text-blue-600" />
            <span>Filters:</span>
          </div>

          {/* Severity Filter */}
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
          >
            <option value="ALL">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="Major">Major</option>
            <option value="Minor">Minor</option>
          </select>

          {/* Workflow Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
          >
            <option value="ALL">All Statuses</option>
            <option value="Logged">Logged</option>
            <option value="Completeness Review">Completeness Review</option>
            <option value="Under Investigation">Under Investigation</option>
            <option value="RCA & CAPA Pending">RCA & CAPA Pending</option>
            <option value="QA Review">QA Review</option>
            <option value="Closed">Closed</option>
          </select>

          {/* Product Type Filter */}
          <select
            value={filterProductType}
            onChange={(e) => setFilterProductType(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
          >
            <option value="ALL">All Formulations (API & FDF)</option>
            <option value="FDF (Finished Dosage Form)">FDF (Finished Dosage)</option>
            <option value="API (Active Pharmaceutical Ingredient)">API (Bulk Ingredient)</option>
          </select>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Showing <span className="font-bold text-slate-900 dark:text-white">{filtered.length}</span> of {total} records
        </div>
      </div>

      {/* Main Pharmaceutical Complaints Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase text-[11px] tracking-wider">
                <th className="py-3.5 px-4">Complaint ID & Date</th>
                <th className="py-3.5 px-4">Batch / Product Metadata</th>
                <th className="py-3.5 px-4">Defect Classification</th>
                <th className="py-3.5 px-4">Risk Severity</th>
                <th className="py-3.5 px-4">Workflow Status</th>
                <th className="py-3.5 px-4">GMP Score</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group"
                  onClick={() => onSelectComplaint(item.id)}
                >
                  {/* ID & Date */}
                  <td className="py-3.5 px-4 align-top">
                    <div className="font-mono font-bold text-blue-600 dark:text-blue-400 group-hover:underline">
                      {item.id}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Recv: {item.dateReceived}
                    </div>
                  </td>

                  {/* Batch & Product */}
                  <td className="py-3.5 px-4 align-top max-w-xs">
                    <div className="font-bold text-slate-900 dark:text-white truncate">
                      {item.productName}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      <span className="font-mono font-semibold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-700 dark:text-slate-300">
                        Batch #{item.batchNumber}
                      </span>
                      <span className="text-[10px] text-slate-400">{item.dosageForm}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate mt-1 flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                      {item.manufacturingSite}
                    </div>
                  </td>

                  {/* Defect */}
                  <td className="py-3.5 px-4 align-top max-w-xs">
                    <span className="inline-block px-2 py-0.5 text-[10px] font-semibold rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 mb-1">
                      {item.defectCategory}
                    </span>
                    <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2">
                      {item.defectTitle}
                    </p>
                  </td>

                  {/* Severity */}
                  <td className="py-3.5 px-4 align-top space-y-1">
                    <StatusBadge severity={item.severity} size="sm" />
                    {item.regulatoryReportingUrgent && (
                      <span className="block text-[10px] font-bold text-purple-600 dark:text-purple-400">
                        FDA 15-Day FAR
                      </span>
                    )}
                  </td>

                  {/* Workflow Status */}
                  <td className="py-3.5 px-4 align-top">
                    <StatusBadge status={item.status} size="sm" />
                  </td>

                  {/* GMP Completeness Score */}
                  <td className="py-3.5 px-4 align-top font-bold text-xs">
                    <span className={`px-2 py-1 rounded-md border ${
                      item.completenessAudit?.score >= 85
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300'
                    }`}>
                      {item.completenessAudit?.score || 85}%
                    </span>
                  </td>

                  {/* Action */}
                  <td className="py-3.5 px-4 align-top text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectComplaint(item.id);
                      }}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-blue-600 text-slate-700 hover:text-white dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-blue-600 dark:hover:text-white transition-all inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View
                    </button>
                  </td>

                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No pharmaceutical complaints matching selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
