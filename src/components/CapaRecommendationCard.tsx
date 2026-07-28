import React from 'react';
import { CapaData, CapaItem } from '../types/qms';
import { CheckSquare, Square, ShieldAlert, Sparkles, User, Calendar, RefreshCw } from 'lucide-react';

interface CapaRecommendationCardProps {
  capa?: CapaData;
  isLoading?: boolean;
  onGenerateCapa?: () => void;
  onToggleCapaItem?: (id: string) => void;
}

export const CapaRecommendationCard: React.FC<CapaRecommendationCardProps> = ({
  capa,
  isLoading = false,
  onGenerateCapa,
  onToggleCapaItem,
}) => {
  if (isLoading) {
    return (
      <div className="p-8 text-center rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/50 dark:bg-indigo-950/20 space-y-3 animate-pulse">
        <Sparkles className="w-8 h-8 text-indigo-600 mx-auto animate-spin" />
        <h4 className="text-sm font-semibold text-indigo-900 dark:text-indigo-200">
          AI CAPA Recommendation Engine formulating corrective & preventive action plans...
        </h4>
        <p className="text-xs text-indigo-700 dark:text-indigo-300">
          Evaluating immediate containment, batch quarantine protocols, and long-term SOP revisions.
        </p>
      </div>
    );
  }

  if (!capa || (!capa.immediateActions?.length && !capa.preventiveActions?.length)) {
    return (
      <div className="p-6 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 space-y-3">
        <ShieldAlert className="w-8 h-8 text-slate-400 mx-auto" />
        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          No CAPA Plan Formulated Yet
        </h4>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Generate AI-guided Immediate Corrective Actions and Long-Term Preventive Action tasks tailored to this defect.
        </p>
        {onGenerateCapa && (
          <button
            onClick={onGenerateCapa}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm transition-colors inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Generate AI CAPA Plan
          </button>
        )}
      </div>
    );
  }

  const renderActionList = (items: CapaItem[], title: string, badgeBg: string, badgeText: string) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${badgeBg} ${badgeText}`}>
            {items.length} Tasks
          </span>
          {title}
        </h5>
      </div>

      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className={`p-3.5 rounded-xl border transition-all ${
              item.completed
                ? 'bg-slate-50 border-slate-200 dark:bg-slate-800/30 dark:border-slate-800 opacity-70'
                : 'bg-white border-slate-200 dark:bg-slate-800/80 dark:border-slate-700 hover:border-slate-300'
            }`}
          >
            <div className="flex items-start gap-3">
              <button
                onClick={() => onToggleCapaItem && onToggleCapaItem(item.id)}
                className="mt-0.5 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                {item.completed ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400" />
                )}
              </button>

              <div className="flex-1 space-y-1.5">
                <p className={`text-xs font-semibold text-slate-900 dark:text-white ${item.completed ? 'line-through text-slate-500' : ''}`}>
                  {item.task}
                </p>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1 font-medium bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                    <User className="w-3 h-3 text-slate-400" />
                    Owner: {item.owner}
                  </span>
                  <span className="flex items-center gap-1 font-medium bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    Target: {item.dueDate}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      
      {/* Risk Alert Banners for Quarantine or Recall */}
      {(capa.quarantineRequired || capa.recallRecommended) && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 space-y-2">
          <div className="flex items-center gap-2 text-rose-900 dark:text-rose-200 font-bold text-sm">
            <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 animate-pulse" />
            <span>Immediate QMS Risk Disposition Alerts</span>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {capa.quarantineRequired && (
              <span className="px-2.5 py-1 rounded bg-rose-200 text-rose-900 dark:bg-rose-900 dark:text-rose-100 font-bold">
                Mandatory Batch Quarantine Issued
              </span>
            )}
            {capa.recallRecommended && (
              <span className="px-2.5 py-1 rounded bg-rose-600 text-white font-bold animate-bounce">
                Product Recall Recommended
              </span>
            )}
          </div>
        </div>
      )}

      {/* Action List Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-4">
          {renderActionList(
            capa.immediateActions || [],
            'Immediate Corrective Actions',
            'bg-amber-100 dark:bg-amber-900/60',
            'text-amber-800 dark:text-amber-300'
          )}
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-4">
          {renderActionList(
            capa.preventiveActions || [],
            'Long-Term Preventive Actions',
            'bg-blue-100 dark:bg-blue-900/60',
            'text-blue-800 dark:text-blue-300'
          )}
        </div>
      </div>

      {onGenerateCapa && (
        <div className="flex justify-end">
          <button
            onClick={onGenerateCapa}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Re-generate CAPA Recommendations
          </button>
        </div>
      )}

    </div>
  );
};
