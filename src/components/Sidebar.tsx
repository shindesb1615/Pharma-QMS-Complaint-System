import React from 'react';
import { FileText, PlusCircle, BarChart3, Settings, ShieldCheck, FileSpreadsheet } from 'lucide-react';

export type ActiveTab = 'complaints' | 'new-complaint' | 'analytics' | 'settings';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  complaintCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, complaintCount }) => {
  const navItems = [
    {
      id: 'complaints' as ActiveTab,
      label: 'Complaint Records',
      icon: FileText,
      badge: complaintCount,
    },
    {
      id: 'new-complaint' as ActiveTab,
      label: 'Log New Complaint',
      icon: PlusCircle,
      highlight: true,
    },
    {
      id: 'analytics' as ActiveTab,
      label: 'QMS Analytics',
      icon: BarChart3,
    },
    {
      id: 'settings' as ActiveTab,
      label: 'GMP Rules & Audit Log',
      icon: Settings,
    },
  ];

  return (
    <aside className="w-full md:w-64 bg-slate-50 dark:bg-slate-900/50 border-r border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-6">
        <div>
          <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            QMS Workspace
          </h3>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20 dark:bg-blue-600 dark:text-white'
                      : item.highlight
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.highlight ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className={`px-2 py-0.5 text-xs rounded-full font-semibold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Quick System Summary */}
        <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Pharma Standards</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Engineered for FDA 21 CFR Part 211, EU GMP Annex 13, and ICH Q10 quality standards.
          </p>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400 dark:text-slate-500 flex items-center justify-between">
        <span>QMS Version 2.4.0</span>
        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
          AI Online
        </span>
      </div>
    </aside>
  );
};
