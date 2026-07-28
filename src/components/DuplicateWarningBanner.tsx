import React from 'react';
import { DuplicateCheckResult } from '../types/qms';
import { Copy, AlertTriangle, ExternalLink } from 'lucide-react';

interface DuplicateWarningBannerProps {
  duplicateInfo?: DuplicateCheckResult;
  onSelectComplaint?: (id: string) => void;
}

export const DuplicateWarningBanner: React.FC<DuplicateWarningBannerProps> = ({
  duplicateInfo,
  onSelectComplaint,
}) => {
  if (!duplicateInfo || !duplicateInfo.isPotentialDuplicate) {
    return null;
  }

  return (
    <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 shadow-sm space-y-2">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 font-bold text-sm text-amber-900 dark:text-amber-100">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>Potential Duplicate Complaint / Batch Trend Warning</span>
          <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-amber-200 text-amber-900 dark:bg-amber-900 dark:text-amber-100">
            {duplicateInfo.similarityScore}% Match
          </span>
        </div>
      </div>

      <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
        {duplicateInfo.similarityReason}
      </p>

      {duplicateInfo.matchingComplaintIds.length > 0 && (
        <div className="flex items-center gap-2 pt-1">
          <span className="text-xs font-medium text-amber-900 dark:text-amber-200">
            Related Historical Complaint(s):
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {duplicateInfo.matchingComplaintIds.map((id) => (
              <button
                key={id}
                onClick={() => onSelectComplaint && onSelectComplaint(id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-200/80 hover:bg-amber-300 text-amber-900 dark:bg-amber-900/80 dark:hover:bg-amber-800 dark:text-amber-100 text-xs font-mono font-semibold transition-colors"
              >
                <Copy className="w-3 h-3" />
                {id}
                <ExternalLink className="w-3 h-3 opacity-60" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
