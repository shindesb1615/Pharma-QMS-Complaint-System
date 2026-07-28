import React from 'react';
import { WorkflowStatus, Severity } from '../types/qms';
import { AlertTriangle, CheckCircle2, Clock, FileSearch, ShieldAlert, ShieldCheck } from 'lucide-react';

interface StatusBadgeProps {
  status?: WorkflowStatus;
  severity?: Severity;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, severity, size = 'md' }) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
    lg: 'px-3 py-1.5 text-sm gap-2',
  }[size];

  if (severity) {
    switch (severity) {
      case 'Critical':
        return (
          <span className={`inline-flex items-center font-semibold rounded-md bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-300 ${sizeClasses}`}>
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 animate-pulse" />
            Critical Severity
          </span>
        );
      case 'Major':
        return (
          <span className={`inline-flex items-center font-semibold rounded-md bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-300 ${sizeClasses}`}>
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            Major Risk
          </span>
        );
      case 'Minor':
        return (
          <span className={`inline-flex items-center font-semibold rounded-md bg-slate-100 border border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 ${sizeClasses}`}>
            <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
            Minor Flaw
          </span>
        );
    }
  }

  if (status) {
    switch (status) {
      case 'Logged':
        return (
          <span className={`inline-flex items-center font-medium rounded-md bg-blue-50 border border-blue-200 text-blue-700 dark:bg-blue-950/50 dark:border-blue-800 dark:text-blue-300 ${sizeClasses}`}>
            <Clock className="w-3.5 h-3.5 text-blue-500" />
            Logged
          </span>
        );
      case 'Completeness Review':
        return (
          <span className={`inline-flex items-center font-medium rounded-md bg-purple-50 border border-purple-200 text-purple-700 dark:bg-purple-950/50 dark:border-purple-800 dark:text-purple-300 ${sizeClasses}`}>
            <FileSearch className="w-3.5 h-3.5 text-purple-500" />
            Completeness Review
          </span>
        );
      case 'Under Investigation':
        return (
          <span className={`inline-flex items-center font-medium rounded-md bg-indigo-50 border border-indigo-200 text-indigo-700 dark:bg-indigo-950/50 dark:border-indigo-800 dark:text-indigo-300 ${sizeClasses}`}>
            <Clock className="w-3.5 h-3.5 text-indigo-500 animate-spin" />
            Under Investigation
          </span>
        );
      case 'RCA & CAPA Pending':
        return (
          <span className={`inline-flex items-center font-medium rounded-md bg-amber-50 border border-amber-200 text-amber-800 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-300 ${sizeClasses}`}>
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            RCA & CAPA Pending
          </span>
        );
      case 'QA Review':
        return (
          <span className={`inline-flex items-center font-medium rounded-md bg-teal-50 border border-teal-200 text-teal-700 dark:bg-teal-950/50 dark:border-teal-800 dark:text-teal-300 ${sizeClasses}`}>
            <FileSearch className="w-3.5 h-3.5 text-teal-600" />
            QA Review
          </span>
        );
      case 'Closed':
        return (
          <span className={`inline-flex items-center font-medium rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300 ${sizeClasses}`}>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Closed & Signed
          </span>
        );
    }
  }

  return null;
};
