import React from 'react';
import { Complaint } from '../types/qms';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon, ShieldAlert, CheckCircle2, Siren, Building2 } from 'lucide-react';

interface AnalyticsDashboardProps {
  complaints: Complaint[];
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ complaints }) => {
  // Severity Distribution Data
  const severityData = [
    { name: 'Critical', value: complaints.filter((c) => c.severity === 'Critical').length, color: '#e11d48' },
    { name: 'Major', value: complaints.filter((c) => c.severity === 'Major').length, color: '#f59e0b' },
    { name: 'Minor', value: complaints.filter((c) => c.severity === 'Minor').length, color: '#64748b' },
  ];

  // Defect Category Counts
  const categoryMap: Record<string, number> = {};
  complaints.forEach((c) => {
    categoryMap[c.defectCategory] = (categoryMap[c.defectCategory] || 0) + 1;
  });
  const categoryData = Object.keys(categoryMap).map((cat) => ({
    category: cat.split('/')[0].trim(),
    count: categoryMap[cat],
  }));

  // Workflow Status Distribution
  const statusMap: Record<string, number> = {};
  complaints.forEach((c) => {
    statusMap[c.status] = (statusMap[c.status] || 0) + 1;
  });
  const statusData = Object.keys(statusMap).map((st) => ({
    status: st,
    count: statusMap[st],
  }));

  // Manufacturing Site Defect Breakdown
  const siteMap: Record<string, number> = {};
  complaints.forEach((c) => {
    const siteName = c.manufacturingSite.split('(')[0].trim();
    siteMap[siteName] = (siteMap[siteName] || 0) + 1;
  });
  const siteData = Object.keys(siteMap).map((site) => ({
    site,
    count: siteMap[site],
  }));

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Quality Management System Analytics
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Real-time quality intelligence, defect metrics, and 21 CFR Part 211 compliance dashboards
        </p>
      </div>

      {/* Metric Cards Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Logged Complaints</span>
            <BarChart3 className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">{complaints.length}</p>
          <p className="text-[11px] text-slate-400">Total System Audit Volume</p>
        </div>

        <div className="p-4 rounded-xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-rose-800 dark:text-rose-300">
            <span>Critical Defect Rate</span>
            <ShieldAlert className="w-4 h-4 text-rose-600 animate-pulse" />
          </div>
          <p className="text-2xl font-black text-rose-700 dark:text-rose-300">
            {((severityData[0].value / (complaints.length || 1)) * 100).toFixed(1)}%
          </p>
          <p className="text-[11px] text-rose-600/80">{severityData[0].value} Critical Records</p>
        </div>

        <div className="p-4 rounded-xl bg-purple-50/50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-purple-800 dark:text-purple-300">
            <span>FDA 15-Day FAR Alerts</span>
            <Siren className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-purple-700 dark:text-purple-300">
            {complaints.filter((c) => c.regulatoryReportingUrgent).length}
          </p>
          <p className="text-[11px] text-purple-600/80">Regulatory Submissions</p>
        </div>

        <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            <span>Closed & Resolved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-700 dark:text-emerald-300">
            {complaints.filter((c) => c.status === 'Closed').length}
          </p>
          <p className="text-[11px] text-emerald-600/80">Signed Off by QA Head</p>
        </div>
      </div>

      {/* Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Severity Distribution Donut Chart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-blue-600" />
              Risk Severity Matrix Distribution
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Defect Category Bar Chart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-600" />
              Complaints by Defect Category
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Workflow Status Distribution */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Workflow Status Breakdown
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="status" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Manufacturing Site Breakdown */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-purple-600" />
              Defects by Manufacturing Site
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={siteData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis dataKey="site" type="category" width={100} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#a855f7" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
