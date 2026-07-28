import React from 'react';
import { CompletenessAudit } from '../types/qms';
import { CheckCircle2, AlertCircle, Sparkles, ShieldCheck, FileCheck } from 'lucide-react';

interface CompletenessWidgetProps {
  audit?: CompletenessAudit;
  isLoading?: boolean;
  onRunAudit?: () => void;
}

export const CompletenessWidget: React.FC<CompletenessWidgetProps> = ({
  audit,
  isLoading = false,
  onRunAudit,
}) => {
  if (isLoading) {
    return (
      <div className="p-5 rounded-xl border border-purple-200 dark:border-purple-900 bg-purple-50/50 dark:bg-purple-950/20 animate-pulse flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-purple-600 animate-spin" />
          <span className="text-sm font-medium text-purple-900 dark:text-purple-200">
            AI GMP Completeness Engine auditing complaint intake data...
          </span>
        </div>
      </div>
    );
  }

  if (!audit) {
    return (
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <FileCheck className="w-4 h-4 text-blue-500" />
          <span>Run AI GMP Completeness Audit to evaluate entry against 21 CFR standards.</span>
        </div>
        {onRunAudit && (
          <button
            onClick={onRunAudit}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Audit Intake
          </button>
        )}
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800';
    if (score >= 75) return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800';
    return 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800';
  };

  return (
    <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              AI GMP Completeness Checker
              {audit.isGmpCompliant ? (
                <span className="inline-flex items-center text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                  <ShieldCheck className="w-3 h-3 mr-1" /> GMP Compliant
                </span>
              ) : (
                <span className="inline-flex items-center text-[10px] px-2 py-0.5 rounded-full font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
                  <AlertCircle className="w-3 h-3 mr-1" /> Action Required
                </span>
              )}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Audited against 21 CFR Part 211.198 Customer Complaint Standards
            </p>
          </div>
        </div>

        {/* Score Gauge Badge */}
        <div className={`px-3 py-1.5 rounded-xl border font-bold text-sm flex items-center gap-1.5 ${getScoreColor(audit.score)}`}>
          <span>{audit.score}%</span>
          <span className="text-xs font-normal opacity-80">Completeness</span>
        </div>
      </div>

      {/* Missing Fields Warnings */}
      {audit.missingFields && audit.missingFields.length > 0 && (
        <div className="p-3 rounded-lg bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/60">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800 dark:text-rose-300 mb-1">
            <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>Missing Critical GMP Details ({audit.missingFields.length}):</span>
          </div>
          <ul className="list-disc list-inside text-xs text-rose-700 dark:text-rose-300/90 space-y-0.5">
            {audit.missingFields.map((field, idx) => (
              <li key={idx}>{field}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommendations */}
      {audit.recommendations && audit.recommendations.length > 0 && (
        <div className="p-3 rounded-lg bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/60">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900 dark:text-blue-300 mb-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>AI Recommended Follow-up Actions:</span>
          </div>
          <ul className="list-disc list-inside text-xs text-blue-800 dark:text-blue-300/90 space-y-0.5">
            {audit.recommendations.map((rec, idx) => (
              <li key={idx}>{rec}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
