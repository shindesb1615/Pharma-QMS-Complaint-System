import React, { useState } from 'react';
import { Complaint } from '../types/qms';
import { X, Printer, Download, Sparkles, CheckCircle2, FileText, ShieldCheck } from 'lucide-react';

interface ExecutiveSummaryModalProps {
  complaint: Complaint;
  summaryMarkdown: string;
  isOpen: boolean;
  onClose: () => void;
  onApproveSignOff: (qaHeadName: string, qaHeadRole: string, comments: string) => void;
  isGenerating?: boolean;
}

export const ExecutiveSummaryModal: React.FC<ExecutiveSummaryModalProps> = ({
  complaint,
  summaryMarkdown,
  isOpen,
  onClose,
  onApproveSignOff,
  isGenerating = false,
}) => {
  const [qaName, setQaName] = useState(complaint.qaSignOff?.qaHeadName || 'Dr. Sunita Kulkarni');
  const [qaRole, setQaRole] = useState(complaint.qaSignOff?.qaHeadRole || 'VP Quality Assurance & Compliance');
  const [comments, setComments] = useState(complaint.qaSignOff?.comments || 'Investigation conducted in full compliance with 21 CFR Part 211. All CAPAs verified.');
  const [signed, setSigned] = useState(complaint.qaSignOff?.approved || false);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([summaryMarkdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QMS_Executive_Summary_${complaint.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSignOffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApproveSignOff(qaName, qaRole, comments);
    setSigned(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 print:p-0 print:bg-white print:static">
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh] print:max-h-none print:shadow-none print:border-none print:w-full">
        
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/60 print:hidden">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Executive QMS Complaint Report
                <span className="text-xs font-mono font-normal text-slate-500">
                  {complaint.id}
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Formal QA Head Sign-off & Regulatory File Audit Document
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadMarkdown}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Download MD
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body / Report Document */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1 print:p-0">
          
          {isGenerating ? (
            <div className="py-16 text-center space-y-3">
              <Sparkles className="w-10 h-10 text-blue-600 mx-auto animate-spin" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Generating Executive QMS Complaint Report for Quality Assurance Sign-Off...
              </p>
            </div>
          ) : (
            <div className="prose dark:prose-invert max-w-none text-xs sm:text-sm leading-relaxed space-y-4">
              
              {/* Document Letterhead */}
              <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/30 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-blue-950 dark:text-blue-100 tracking-tight">
                    PHARMACEUTICAL QUALITY MANAGEMENT SYSTEM
                  </h2>
                  <p className="text-xs text-blue-800 dark:text-blue-300 font-medium">
                    Formal Quality Assurance Complaint Disposition Report (21 CFR 211.198)
                  </p>
                </div>
                <ShieldCheck className="w-10 h-10 text-blue-600 opacity-80" />
              </div>

              {/* Raw Markdown Output Rendered Cleanly */}
              <div className="whitespace-pre-wrap font-sans text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-900/80 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                {summaryMarkdown}
              </div>

              {/* Sign-off Form Box */}
              <div className="p-6 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/90 space-y-4 print:border-slate-400">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Quality Assurance Head Sign-Off Approval
                  </h4>
                  {signed && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Approved & Locked
                    </span>
                  )}
                </div>

                {!signed ? (
                  <form onSubmit={handleSignOffSubmit} className="space-y-4 print:hidden">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          QA Head Name
                        </label>
                        <input
                          type="text"
                          value={qaName}
                          onChange={(e) => setQaName(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          QA Role / Title
                        </label>
                        <input
                          type="text"
                          value={qaRole}
                          onChange={(e) => setQaRole(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        QA Sign-Off Remarks & Conclusion
                      </label>
                      <textarea
                        rows={2}
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-bold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm flex items-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Sign-Off & Close Complaint Record
                    </button>
                  </form>
                ) : (
                  <div className="p-4 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 text-xs text-slate-800 dark:text-slate-200 space-y-1">
                    <p><span className="font-bold">Signed By:</span> {qaName} ({qaRole})</p>
                    <p><span className="font-bold">Date:</span> {complaint.qaSignOff?.signedDate || new Date().toISOString().split('T')[0]}</p>
                    <p><span className="font-bold">QA Statement:</span> {comments}</p>
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
