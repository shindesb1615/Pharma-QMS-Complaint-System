import React, { useState, useEffect } from 'react';
import { Complaint, CompletenessAudit, Severity } from '../types/qms';
import { CompletenessWidget } from '../components/CompletenessWidget';
import { RiskMatrixBadge } from '../components/RiskMatrixBadge';
import { runAiCompletenessAudit, runAiRiskTriage } from '../services/qmsService';
import { PlusCircle, ArrowLeft, Sparkles, ShieldCheck, AlertCircle, FilePlus, Building2 } from 'lucide-react';

interface NewComplaintFormProps {
  onSubmit: (complaint: Partial<Complaint>) => void;
  onCancel: () => void;
}

export const NewComplaintForm: React.FC<NewComplaintFormProps> = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Complaint>>({
    productName: 'Atorvastatin Calcium 20mg Tablets',
    productCode: 'ATV-20',
    productType: 'FDF (Finished Dosage Form)',
    dosageForm: 'Oral Film-Coated Tablet',
    batchNumber: 'ATV-2025-089',
    manufacturingSite: 'Plant B (Solid Dosage Unit - Hyderabad)',
    manufacturingDate: '2025-02-10',
    expiryDate: '2027-02-09',
    defectCategory: 'Discoloration / Appearance',
    defectTitle: 'Dark speckling and surface discoloration on tablet coating',
    description: 'Pharmacy reported yellow-brown speckled spots on tablet surface after opening blister seal.',
    sampleReceived: true,
    sampleStorageTemp: 'Controlled Room Temp (20-25°C)',
    patientExposure: false,
    adverseEventReported: false,
    reporterName: 'Dr. Michael Vance',
    reporterRole: 'Hospital Clinical Pharmacist',
    reporterContact: 'm.vance@stjude-pharma.org | +1-555-0198',
  });

  const [auditResult, setAuditResult] = useState<CompletenessAudit | undefined>();
  const [isAuditing, setIsAuditing] = useState(false);
  const [triageResult, setTriageResult] = useState<{ severity: Severity; regulatoryReportingUrgent: boolean; reasoning: string } | undefined>();

  // Run live AI audit when key fields change
  useEffect(() => {
    const timer = setTimeout(async () => {
      setIsAuditing(true);
      try {
        const [audit, triage] = await Promise.all([
          runAiCompletenessAudit(formData),
          runAiRiskTriage(formData),
        ]);
        setAuditResult(audit);
        setTriageResult(triage);
      } catch (err) {
        console.error('Live AI audit failed:', err);
      } finally {
        setIsAuditing(false);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [
    formData.batchNumber,
    formData.defectCategory,
    formData.description,
    formData.sampleStorageTemp,
    formData.patientExposure,
    formData.adverseEventReported,
  ]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalComplaint: Partial<Complaint> = {
      ...formData,
      status: 'Logged',
      severity: triageResult?.severity || 'Major',
      regulatoryReportingUrgent: triageResult?.regulatoryReportingUrgent || false,
      completenessAudit: auditResult,
      dateReceived: new Date().toISOString().split('T')[0],
    };
    onSubmit(finalComplaint);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onCancel}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition-colors flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Complaint Repository
        </button>

        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          <ShieldCheck className="w-4 h-4" />
          <span>21 CFR Part 211.198 Intake Portal</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Form Inputs */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
          
          {/* Section 1: Product & Batch Identification */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              1. Product & Batch Identification
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Product Trade Name *
                </label>
                <input
                  type="text"
                  name="productName"
                  value={formData.productName || ''}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Formulation Type
                </label>
                <select
                  name="productType"
                  value={formData.productType || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="FDF (Finished Dosage Form)">FDF (Finished Dosage Form)</option>
                  <option value="API (Active Pharmaceutical Ingredient)">API (Active Pharmaceutical Ingredient)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Batch / Lot Number *
                </label>
                <input
                  type="text"
                  name="batchNumber"
                  value={formData.batchNumber || ''}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 font-mono font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Dosage Form
                </label>
                <input
                  type="text"
                  name="dosageForm"
                  value={formData.dosageForm || ''}
                  onChange={handleChange}
                  placeholder="e.g. Oral Tablet, Parenteral Solution"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Manufacturing Date
                </label>
                <input
                  type="date"
                  name="manufacturingDate"
                  value={formData.manufacturingDate || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Expiration Date
                </label>
                <input
                  type="date"
                  name="expiryDate"
                  value={formData.expiryDate || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Manufacturing Site Location
                </label>
                <input
                  type="text"
                  name="manufacturingSite"
                  value={formData.manufacturingSite || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Defect Details & Observations */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              2. Defect Classification & Description
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Defect Category *
                </label>
                <select
                  name="defectCategory"
                  value={formData.defectCategory || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
                >
                  <option value="Discoloration / Appearance">Discoloration / Appearance</option>
                  <option value="Sub-potency / Efficacy">Sub-potency / Efficacy Loss</option>
                  <option value="Sterility Failure">Sterility Failure / Microbial Growth</option>
                  <option value="Packaging Integrity">Packaging Integrity / Seal Leakage</option>
                  <option value="Dissolution Delay">Dissolution Delay / Bioavailability</option>
                  <option value="Contamination">Foreign Particulate / Contamination</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Defect Title *
                </label>
                <input
                  type="text"
                  name="defectTitle"
                  value={formData.defectTitle || ''}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Detailed Complaint Observation & Field Notes *
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={formData.description || ''}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white leading-relaxed"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Samples & Patient Safety Risk */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              3. Sample Retention & Patient Exposure Flags
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-3">
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    name="sampleReceived"
                    checked={formData.sampleReceived || false}
                    onChange={handleChange}
                    className="w-4 h-4 rounded text-blue-600"
                  />
                  <span>Physical Complaint Sample Received in Vault</span>
                </label>

                {formData.sampleReceived && (
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Sample Storage Temp History
                    </label>
                    <input
                      type="text"
                      name="sampleStorageTemp"
                      value={formData.sampleStorageTemp || ''}
                      onChange={handleChange}
                      placeholder="e.g. Cold Chain (2-8°C)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    name="patientExposure"
                    checked={formData.patientExposure || false}
                    onChange={handleChange}
                    className="w-4 h-4 rounded text-blue-600"
                  />
                  <span>Confirmed Patient Exposure</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    name="adverseEventReported"
                    checked={formData.adverseEventReported || false}
                    onChange={handleChange}
                    className="w-4 h-4 rounded text-rose-600"
                  />
                  <span className="text-rose-600 dark:text-rose-400 font-bold">
                    Adverse Event (AE) Flagged
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 text-xs font-semibold rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 transition-colors flex items-center gap-2"
            >
              <FilePlus className="w-4 h-4" />
              Log & Initialize QMS Workflow
            </button>
          </div>

        </form>

        {/* Right Col: Live AI Completeness & Risk Matrix Triage Preview */}
        <div className="space-y-6">
          <div className="sticky top-20 space-y-6">
            
            {/* Live AI Completeness Gauge Widget */}
            <CompletenessWidget
              audit={auditResult}
              isLoading={isAuditing}
            />

            {/* Live AI Risk Matrix Preview */}
            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>AI Risk Triage Preview</span>
              </div>

              {triageResult ? (
                <RiskMatrixBadge
                  severity={triageResult.severity}
                  regulatoryUrgent={triageResult.regulatoryReportingUrgent}
                  reasoning={triageResult.reasoning}
                />
              ) : (
                <p className="text-xs text-slate-400 italic">
                  Fill in defect category to run live severity assessment...
                </p>
              )}
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
