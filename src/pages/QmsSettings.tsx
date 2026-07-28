import React from 'react';
import { ShieldCheck, FileText, Lock, Database, Sparkles, Cpu } from 'lucide-react';

export const QmsSettings: React.FC = () => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          GMP Compliance Rules & System Configuration
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Regulatory frameworks, 21 CFR Part 11 electronic records, and AI agent parameter thresholds
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Card 1: Regulatory Frameworks */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span>Regulatory Quality Standards Configured</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
              <span className="font-bold text-slate-900 dark:text-white block">
                US FDA 21 CFR Part 211.198
              </span>
              <p className="text-slate-500 leading-relaxed">
                Requires written procedures describing handling of all written and oral complaints regarding a drug product.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
              <span className="font-bold text-slate-900 dark:text-white block">
                EU GMP Annex 13 & Chapter 8
              </span>
              <p className="text-slate-500 leading-relaxed">
                Mandates immediate recall triggers, defect root cause analysis, and qualified person (QP) sign-off.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
              <span className="font-bold text-slate-900 dark:text-white block">
                ICH Q10 Pharmaceutical Quality System
              </span>
              <p className="text-slate-500 leading-relaxed">
                Facilitates continual improvement through CAPA tracking and management review reporting.
              </p>
            </div>
          </div>
        </div>

        {/* Card 2: 21 CFR Part 11 Electronic Signature Security */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            <Lock className="w-5 h-5 text-blue-600" />
            <span>21 CFR Part 11 Electronic Signatures</span>
          </div>

          <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
              <span className="font-semibold">Immutable Audit Trail:</span>
              <span className="font-bold text-emerald-600">Active (SHA-256)</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
              <span className="font-semibold">Dual-Auth QA Head Sign-Off:</span>
              <span className="font-bold text-emerald-600">Enforced</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
              <span className="font-semibold">FDA 15-Day FAR Trigger Threshold:</span>
              <span className="font-bold text-purple-600">Critical / Sterility Risk</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
              <span className="font-semibold">Sample Vault Cold Chain Log:</span>
              <span className="font-bold text-blue-600">Monitored</span>
            </div>
          </div>
        </div>

        {/* Card 3: AI Model Agent Settings */}
        <div className="md:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            <Sparkles className="w-5 h-5 text-purple-600" />
            <span>Gemini AI Engine Parameters & Models</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 rounded-xl border border-purple-200 dark:border-purple-900 bg-purple-50/50 dark:bg-purple-950/20 space-y-1">
              <span className="font-bold text-purple-900 dark:text-purple-200 block">
                Primary Model
              </span>
              <p className="font-mono text-purple-700 dark:text-purple-300">gemini-3.6-flash</p>
              <p className="text-[11px] text-purple-600/80">Server-side execution with @google/genai SDK</p>
            </div>

            <div className="p-3 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20 space-y-1">
              <span className="font-bold text-blue-900 dark:text-blue-200 block">
                RCA LangGraph Architecture
              </span>
              <p className="font-semibold text-blue-700 dark:text-blue-300">5-Why & Ishikawa 6-Ms</p>
              <p className="text-[11px] text-blue-600/80">Multi-agent diagnostic workflow</p>
            </div>

            <div className="p-3 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-1">
              <span className="font-bold text-emerald-900 dark:text-emerald-200 block">
                Fallback Resilience
              </span>
              <p className="font-semibold text-emerald-700 dark:text-emerald-300">Heuristic Quality Rule Engine</p>
              <p className="text-[11px] text-emerald-600/80">Guaranteed 100% SLA uptime</p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
