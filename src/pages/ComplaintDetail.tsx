import React, { useState } from 'react';
import { Complaint, WorkflowStatus } from '../types/qms';
import { StatusBadge } from '../components/StatusBadge';
import { CompletenessWidget } from '../components/CompletenessWidget';
import { RiskMatrixBadge } from '../components/RiskMatrixBadge';
import { DuplicateWarningBanner } from '../components/DuplicateWarningBanner';
import { RcaFishboneView } from '../components/RcaFishboneView';
import { CapaRecommendationCard } from '../components/CapaRecommendationCard';
import { ExecutiveSummaryModal } from '../components/ExecutiveSummaryModal';
import { AiCopilotSidebar } from '../components/AiCopilotSidebar';
import {
  runAiCompletenessAudit,
  runAiRiskTriage,
  runAiDuplicateCheck,
  runAiRcaFishbone,
  runAiCapaGenerate,
  runAiExecutiveSummary,
  updateComplaint,
} from '../services/qmsService';
import {
  ArrowLeft,
  Sparkles,
  GitBranch,
  ShieldCheck,
  FileText,
  Clock,
  Building2,
  Calendar,
  AlertTriangle,
  Bot,
  CheckCircle2,
  FileSearch,
} from 'lucide-react';

interface ComplaintDetailProps {
  complaint: Complaint;
  onBack: () => void;
  onSelectRelatedComplaint: (id: string) => void;
  onComplaintUpdated: (updated: Complaint) => void;
}

type TabType = 'overview' | 'audit' | 'rca' | 'capa' | 'history';

export const ComplaintDetail: React.FC<ComplaintDetailProps> = ({
  complaint,
  onBack,
  onSelectRelatedComplaint,
  onComplaintUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isCopilotOpen, setIsCopilotOpen] = useState<boolean>(true);

  // Async States
  const [isAuditing, setIsAuditing] = useState(false);
  const [isGeneratingRca, setIsGeneratingRca] = useState(false);
  const [isGeneratingCapa, setIsGeneratingCapa] = useState(false);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  
  // Executive Report Modal
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [summaryMarkdown, setSummaryMarkdown] = useState('');

  // Local state for instant UI update
  const [data, setData] = useState<Complaint>(complaint);

  // Workflow State Machine Transitions
  const workflowSteps: WorkflowStatus[] = [
    'Logged',
    'Completeness Review',
    'Under Investigation',
    'RCA & CAPA Pending',
    'QA Review',
    'Closed',
  ];

  const handleAdvanceWorkflow = async (nextStatus: WorkflowStatus) => {
    try {
      const updated = await updateComplaint(data.id, {
        status: nextStatus,
        lastActionName: `Status Advanced to ${nextStatus}`,
        lastActor: 'QA Lead Officer',
        lastActionDetails: `Moved complaint state from ${data.status} to ${nextStatus}`,
      });
      setData(updated);
      onComplaintUpdated(updated);
    } catch (err) {
      console.error('Failed to advance workflow:', err);
    }
  };

  // Run AI Completeness Audit
  const handleRunAudit = async () => {
    setIsAuditing(true);
    try {
      const audit = await runAiCompletenessAudit(data);
      const updated = await updateComplaint(data.id, {
        completenessAudit: audit,
        lastActionName: 'AI Completeness Audit Executed',
        lastActor: 'AI Agent Engine',
        lastActionDetails: `Score evaluated at ${audit.score}%`,
      });
      setData(updated);
      onComplaintUpdated(updated);
    } catch (err) {
      console.error('Audit failed:', err);
    } finally {
      setIsAuditing(false);
    }
  };

  // Run RCA 5-Why & Fishbone
  const handleRunRca = async () => {
    setIsGeneratingRca(true);
    try {
      const rca = await runAiRcaFishbone(data);
      const updated = await updateComplaint(data.id, {
        rca,
        status: data.status === 'Logged' || data.status === 'Completeness Review' ? 'Under Investigation' : data.status,
        lastActionName: 'AI 5-Why & Fishbone RCA Generated',
        lastActor: 'LangGraph RCA Copilot',
        lastActionDetails: `Root cause category determined: ${rca.determinedCategory || 'Process/Equipment'}`,
      });
      setData(updated);
      onComplaintUpdated(updated);
      setActiveTab('rca');
    } catch (err) {
      console.error('RCA failed:', err);
    } finally {
      setIsGeneratingRca(false);
    }
  };

  // Run CAPA Generation
  const handleRunCapa = async () => {
    setIsGeneratingCapa(true);
    try {
      const capa = await runAiCapaGenerate(data, data.rca);
      const updated = await updateComplaint(data.id, {
        capa,
        status: 'RCA & CAPA Pending',
        lastActionName: 'AI CAPA Recommendation Formulated',
        lastActor: 'AI CAPA Engine',
        lastActionDetails: `Generated ${capa.immediateActions.length} immediate & ${capa.preventiveActions.length} preventive tasks`,
      });
      setData(updated);
      onComplaintUpdated(updated);
      setActiveTab('capa');
    } catch (err) {
      console.error('CAPA failed:', err);
    } finally {
      setIsGeneratingCapa(false);
    }
  };

  // Toggle CAPA task completion
  const handleToggleCapaItem = async (taskId: string) => {
    if (!data.capa) return;

    const newImmediate = data.capa.immediateActions.map((item) =>
      item.id === taskId ? { ...item, completed: !item.completed } : item
    );
    const newPreventive = data.capa.preventiveActions.map((item) =>
      item.id === taskId ? { ...item, completed: !item.completed } : item
    );

    const updatedCapa = {
      ...data.capa,
      immediateActions: newImmediate,
      preventiveActions: newPreventive,
    };

    try {
      const updated = await updateComplaint(data.id, {
        capa: updatedCapa,
        lastActionName: 'CAPA Task Status Toggled',
        lastActor: 'Quality Control Lead',
        lastActionDetails: `Toggled status for task ID ${taskId}`,
      });
      setData(updated);
      onComplaintUpdated(updated);
    } catch (err) {
      console.error('Failed to toggle CAPA task:', err);
    }
  };

  // Generate Executive QA Summary Report
  const handleGenerateSummary = async () => {
    setIsGeneratingSummary(true);
    setIsReportModalOpen(true);
    try {
      const { summaryMarkdown: md } = await runAiExecutiveSummary(data);
      setSummaryMarkdown(md);
    } catch (err) {
      console.error('Executive summary failed:', err);
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  // Approve QA Signoff
  const handleApproveSignOff = async (qaHeadName: string, qaHeadRole: string, comments: string) => {
    try {
      const updated = await updateComplaint(data.id, {
        status: 'Closed',
        qaSignOff: {
          qaHeadName,
          qaHeadRole,
          signedDate: new Date().toISOString().split('T')[0],
          approved: true,
          comments,
        },
        lastActionName: 'QA Head Sign-off Approved & File Closed',
        lastActor: qaHeadName,
        lastActionDetails: `Complaint closed with formal QA sign-off`,
      });
      setData(updated);
      onComplaintUpdated(updated);
    } catch (err) {
      console.error('QA sign-off failed:', err);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full min-h-screen bg-slate-50 dark:bg-slate-950">
      
      {/* Main Main Center Column */}
      <div className="flex-1 p-4 sm:p-6 space-y-6 overflow-y-auto">
        
        {/* Top Header & Back Button */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={onBack}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Repository
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsCopilotOpen(!isCopilotOpen)}
              className="px-3 py-1.5 text-xs font-bold rounded-lg bg-purple-600 text-white hover:bg-purple-700 shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Bot className="w-4 h-4" />
              {isCopilotOpen ? 'Hide AI Copilot' : 'Open AI Copilot'}
            </button>

            <button
              onClick={handleGenerateSummary}
              className="px-3 py-1.5 text-xs font-bold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-colors flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              QA Executive Report
            </button>
          </div>
        </div>

        {/* Record Header Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                  {data.id}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  Logged: {data.dateReceived}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                {data.defectTitle}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 mt-0.5">
                {data.productName} ({data.productType}) — <span className="text-blue-600 dark:text-blue-400">Batch #{data.batchNumber}</span>
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <StatusBadge status={data.status} size="lg" />
              <StatusBadge severity={data.severity} size="md" />
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Dosage Form</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{data.dosageForm}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Manufacturing Site</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{data.manufacturingSite}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Manufacturing Date</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{data.manufacturingDate}</span>
            </div>
              <div>
              <span className="text-slate-400 block text-[11px]">Expiration Date</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{data.expiryDate}</span>
            </div>
          </div>

          {/* Workflow Stepper Bar */}
          <div className="pt-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              GMP Workflow Progress State Machine:
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {workflowSteps.map((step, idx) => {
                const currentIdx = workflowSteps.indexOf(data.status);
                const isCurrent = step === data.status;
                const isPast = idx < currentIdx;

                return (
                  <button
                    key={step}
                    onClick={() => handleAdvanceWorkflow(step)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      isCurrent
                        ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-400'
                        : isPast
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 hover:bg-slate-200'
                    }`}
                  >
                    {step}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Duplicate Warning Banner */}
        {data.duplicateCheckResult && (
          <DuplicateWarningBanner
            duplicateInfo={data.duplicateCheckResult}
            onSelectComplaint={onSelectRelatedComplaint}
          />
        )}

        {/* Tab Navigation Controls */}
        <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-semibold overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-t-lg transition-colors border-b-2 ${
              activeTab === 'overview'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            Intake Overview
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2 rounded-t-lg transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'audit'
                ? 'border-purple-600 text-purple-600 dark:text-purple-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-500" />
            Completeness Audit
          </button>

          <button
            onClick={() => setActiveTab('rca')}
            className={`px-4 py-2 rounded-t-lg transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'rca'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5 text-indigo-500" />
            5-Why & Fishbone RCA
          </button>

          <button
            onClick={() => setActiveTab('capa')}
            className={`px-4 py-2 rounded-t-lg transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'capa'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            CAPA Plan
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-t-lg transition-colors border-b-2 ${
              activeTab === 'history'
                ? 'border-slate-800 text-slate-900 dark:text-white bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            Audit Trail ({data.auditTrail?.length || 0})
          </button>
        </div>

        {/* TAB 1: Intake Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                Field Observation Notes & Defect Description
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {data.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                  Sample Retention & Verification
                </h4>
                <div className="text-xs space-y-2 text-slate-700 dark:text-slate-300">
                  <div className="flex items-center justify-between">
                    <span>Physical Sample Received:</span>
                    <span className="font-bold">{data.sampleReceived ? 'Yes (Vault Logged)' : 'No'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Storage Temperature History:</span>
                    <span className="font-bold">{data.sampleStorageTemp || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                  Reporter Information
                </h4>
                <div className="text-xs space-y-2 text-slate-700 dark:text-slate-300">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white block">{data.reporterName}</span>
                    <span className="text-slate-400 text-[11px]">{data.reporterRole}</span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-500">{data.reporterContact}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Completeness Audit */}
        {activeTab === 'audit' && (
          <div className="space-y-6">
            <CompletenessWidget
              audit={data.completenessAudit}
              isLoading={isAuditing}
              onRunAudit={handleRunAudit}
            />

            <RiskMatrixBadge
              severity={data.severity}
              regulatoryUrgent={data.regulatoryReportingUrgent}
            />
          </div>
        )}

        {/* TAB 3: RCA 5-Why & Fishbone */}
        {activeTab === 'rca' && (
          <RcaFishboneView
            rca={data.rca}
            isLoading={isGeneratingRca}
            onGenerateRca={handleRunRca}
          />
        )}

        {/* TAB 4: CAPA Action Plan */}
        {activeTab === 'capa' && (
          <CapaRecommendationCard
            capa={data.capa}
            isLoading={isGeneratingCapa}
            onGenerateCapa={handleRunCapa}
            onToggleCapaItem={handleToggleCapaItem}
          />
        )}

        {/* TAB 5: Audit Trail */}
        {activeTab === 'history' && (
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              21 CFR Part 11 Electronic Audit Log
            </h3>

            <div className="space-y-3 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {data.auditTrail?.map((entry) => (
                <div key={entry.id} className="relative pl-8 text-xs space-y-0.5">
                  <span className="absolute left-2 top-1.5 w-3 h-3 rounded-full bg-blue-600 ring-4 ring-white dark:ring-slate-900" />
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <span>{entry.action}</span>
                    <span className="text-[10px] font-normal text-slate-400">({entry.timestamp})</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{entry.details}</p>
                  <p className="text-[10px] text-slate-400 font-medium">Actor: {entry.actor}</p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Right Column: AI Copilot Drawer */}
      <AiCopilotSidebar
        complaint={data}
        isOpen={isCopilotOpen}
        onToggle={() => setIsCopilotOpen(!isCopilotOpen)}
        onTriggerRca={handleRunRca}
        onTriggerCapa={handleRunCapa}
        onTriggerSummary={handleGenerateSummary}
      />

      {/* Executive Report Modal */}
      <ExecutiveSummaryModal
        complaint={data}
        summaryMarkdown={summaryMarkdown}
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onApproveSignOff={handleApproveSignOff}
        isGenerating={isGeneratingSummary}
      />

    </div>
  );
};
