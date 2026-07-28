export type DosageForm = 
  | 'Tablets' 
  | 'Capsules' 
  | 'Vial / Injection' 
  | 'Ointment / Cream' 
  | 'Oral Solution' 
  | 'Eye/Ear Drops';

export type ProductType = 
  | 'API (Active Pharmaceutical Ingredient)' 
  | 'FDF (Finished Dosage Form)';

export type DefectCategory = 
  | 'Packaging Integrity' 
  | 'Contamination' 
  | 'Sub-potency / Efficacy' 
  | 'Discoloration / Appearance' 
  | 'Labeling Error' 
  | 'Foreign Matter' 
  | 'Adverse Event' 
  | 'Sterility Failure';

export type Severity = 'Critical' | 'Major' | 'Minor';

export type WorkflowStatus = 
  | 'Logged' 
  | 'Completeness Review' 
  | 'Under Investigation' 
  | 'RCA & CAPA Pending' 
  | 'QA Review' 
  | 'Closed';

export interface FiveWhyItem {
  whyNumber: number;
  question: string;
  answer: string;
}

export interface FishboneCategories {
  man: string[];
  machine: string[];
  material: string[];
  method: string[];
  measurement: string[];
  environment: string[];
}

export interface RcaData {
  fiveWhys: FiveWhyItem[];
  fishbone: FishboneCategories;
  rootCauseSummary: string;
  determinedCategory?: string;
}

export interface CapaItem {
  id: string;
  task: string;
  owner: string;
  dueDate: string;
  completed: boolean;
  type: 'IMMEDIATE_CORRECTIVE' | 'LONG_TERM_PREVENTIVE';
}

export interface CapaData {
  immediateActions: CapaItem[];
  preventiveActions: CapaItem[];
  quarantineRequired: boolean;
  recallRecommended: boolean;
}

export interface CompletenessAudit {
  score: number; // 0 to 100
  missingFields: string[];
  gmpViolations: string[];
  recommendations: string[];
  isGmpCompliant: boolean;
}

export interface DuplicateCheckResult {
  isPotentialDuplicate: boolean;
  matchingComplaintIds: string[];
  matchingBatchNumber?: string;
  similarityScore: number; // 0 - 100
  similarityReason: string;
}

export interface QaSignOff {
  qaHeadName?: string;
  qaHeadRole?: string;
  comments?: string;
  signedDate?: string;
  approved: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  type: 'PDF' | 'IMAGE' | 'TEXT' | 'LAB_REPORT';
  size?: string;
  url?: string;
  snippet?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  details: string;
}

export interface Complaint {
  id: string;
  batchNumber: string;
  productName: string;
  productCode?: string;
  productType?: ProductType | string;
  dosageForm?: DosageForm | string;
  manufacturingSite: string;
  manufacturingDate?: string;
  expiryDate?: string;
  reporterName?: string;
  reporterRole?: string;
  reporterContact?: string;
  dateReceived?: string;
  defectCategory: DefectCategory | string;
  defectTitle: string;
  description: string;
  sampleReceived?: boolean;
  sampleStorageTemp?: string;
  patientExposure?: boolean;
  adverseEventReported?: boolean;
  status: WorkflowStatus;
  severity: Severity;
  regulatoryReportingUrgent?: boolean; // e.g. FDA 15-day FAR
  completenessAudit?: CompletenessAudit;
  duplicateWarning?: DuplicateCheckResult;
  duplicateCheckResult?: DuplicateCheckResult;
  rca?: RcaData;
  capa?: CapaData;
  qaSignOff?: QaSignOff;
  attachments?: Attachment[];
  auditTrail: AuditLogEntry[];
  createdDate?: string;
  lastUpdated?: string;
}

export interface AiCopilotMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  suggestedActions?: { label: string; actionType: string }[];
}
