import React from 'react';
import { Severity } from '../types/qms';
import { ShieldAlert, AlertTriangle, ShieldCheck, Siren } from 'lucide-react';

interface RiskMatrixBadgeProps {
  severity: Severity;
  regulatoryUrgent?: boolean;
  reasoning?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const RiskMatrixBadge: React.FC<RiskMatrixBadgeProps> = ({
  severity,
  regulatoryUrgent = false,
  reasoning,
  size = 'md',
}) => {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {severity === 'Critical' && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-800 shadow-sm">
            <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 animate-bounce" />
            Critical Severity (High Patient Impact)
          </span>
        )}

        {severity === 'Major' && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800 shadow-sm">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            Major Quality Defect
          </span>
        )}

        {severity === 'Minor' && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-800 border border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700">
            <ShieldCheck className="w-4 h-4 text-slate-500" />
            Minor Flaw (Packaging/Cosmetic)
          </span>
        )}

        {regulatoryUrgent && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-purple-100 text-purple-900 border border-purple-300 dark:bg-purple-950 dark:text-purple-200 dark:border-purple-800 animate-pulse">
            <Siren className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            FDA 15-Day FAR Report Required
          </span>
        )}
      </div>

      {reasoning && (
        <p className="text-xs text-slate-600 dark:text-slate-300 italic bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
          <span className="font-semibold text-slate-900 dark:text-white not-italic">AI Triage Rationale: </span>
          {reasoning}
        </p>
      )}
    </div>
  );
};
