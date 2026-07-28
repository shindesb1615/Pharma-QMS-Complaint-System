import React from 'react';
import { RcaData } from '../types/qms';
import { GitBranch, Sparkles, User, Cpu, Box, FileText, Gauge, Sun, RefreshCw, CheckCircle2 } from 'lucide-react';

interface RcaFishboneViewProps {
  rca?: RcaData;
  isLoading?: boolean;
  onGenerateRca?: () => void;
}

export const RcaFishboneView: React.FC<RcaFishboneViewProps> = ({
  rca,
  isLoading = false,
  onGenerateRca,
}) => {
  if (isLoading) {
    return (
      <div className="p-8 text-center rounded-xl border border-purple-200 dark:border-purple-900 bg-purple-50/50 dark:bg-purple-950/20 space-y-3">
        <Sparkles className="w-8 h-8 text-purple-600 mx-auto animate-spin" />
        <h4 className="text-sm font-semibold text-purple-900 dark:text-purple-200">
          AI LangGraph RCA Engine constructing 5-Why & Ishikawa Fishbone Diagram...
        </h4>
        <p className="text-xs text-purple-700 dark:text-purple-300">
          Analyzing manufacturing parameters, environmental HVAC logs, and material certificates.
        </p>
      </div>
    );
  }

  if (!rca || (!rca.fiveWhys?.length && !rca.rootCauseSummary)) {
    return (
      <div className="p-6 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 space-y-3">
        <GitBranch className="w-8 h-8 text-slate-400 mx-auto" />
        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          No Root Cause Analysis (RCA) Generated Yet
        </h4>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Generate an AI-driven 5-Why analysis and Ishikawa (Fishbone) diagram across the 6 Ms of pharmaceutical manufacturing.
        </p>
        {onGenerateRca && (
          <button
            onClick={onGenerateRca}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 shadow-sm transition-colors inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Generate 5-Why & Fishbone RCA
          </button>
        )}
      </div>
    );
  }

  const fishboneCategories = [
    { title: 'Man (Personnel)', icon: User, items: rca.fishbone?.man || [], color: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900' },
    { title: 'Machine (Equipment)', icon: Cpu, items: rca.fishbone?.machine || [], color: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900' },
    { title: 'Material (API/Excipient)', icon: Box, items: rca.fishbone?.material || [], color: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900' },
    { title: 'Method (SOP & Process)', icon: FileText, items: rca.fishbone?.method || [], color: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-900' },
    { title: 'Measurement (Sensors/QC)', icon: Gauge, items: rca.fishbone?.measurement || [], color: 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-900' },
    { title: 'Environment (HVAC/Cleanroom)', icon: Sun, items: rca.fishbone?.environment || [], color: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900' },
  ];

  return (
    <div className="space-y-6">
      
      {/* Root Cause Summary Header Card */}
      <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-purple-900 dark:text-purple-200 font-bold text-sm">
            <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span>Determined Root Cause Summary</span>
          </div>
          {onGenerateRca && (
            <button
              onClick={onGenerateRca}
              className="px-2.5 py-1 text-xs font-medium rounded bg-purple-200 dark:bg-purple-900 text-purple-900 dark:text-purple-100 hover:bg-purple-300 transition-colors flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              Re-analyze
            </button>
          )}
        </div>
        <p className="text-xs text-purple-900/90 dark:text-purple-200 leading-relaxed font-medium">
          {rca.rootCauseSummary}
        </p>
      </div>

      {/* 5-Why Analysis Timeline */}
      <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-blue-600" />
          5-Why Analysis Methodology
        </h4>

        <div className="space-y-3 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
          {rca.fiveWhys?.map((item) => (
            <div key={item.whyNumber} className="relative pl-8 space-y-1">
              <span className="absolute left-1 top-0.5 w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center ring-4 ring-white dark:ring-slate-900">
                {item.whyNumber}
              </span>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Why #{item.whyNumber}: {item.question}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                <span className="font-semibold text-blue-600 dark:text-blue-400">Answer: </span>
                {item.answer}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Ishikawa (Fishbone) Diagram Matrix (6 Ms) */}
      <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Box className="w-4 h-4 text-indigo-600" />
            Ishikawa (Fishbone) Diagram Mapping (6 Ms)
          </h4>
          <span className="text-xs text-slate-500 font-medium">GMP Root Cause Matrix</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {fishboneCategories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div key={idx} className={`p-3.5 rounded-xl border ${cat.color} space-y-2`}>
                <div className="flex items-center gap-2 font-bold text-xs">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{cat.title}</span>
                </div>
                {cat.items.length > 0 ? (
                  <ul className="space-y-1">
                    {cat.items.map((factor, fIdx) => (
                      <li key={fIdx} className="text-xs flex items-start gap-1.5 opacity-90">
                        <CheckCircle2 className="w-3 h-3 text-current shrink-0 mt-0.5" />
                        <span>{factor}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11px] italic opacity-60">No primary factors identified</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
