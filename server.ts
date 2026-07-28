import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { Complaint, CompletenessAudit, DuplicateCheckResult, RcaData, CapaData } from './src/types/qms.js';
import { INITIAL_COMPLAINTS } from './src/data/seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-memory complaint database initialized with pharmaceutical seed data
let complaintsDb: Complaint[] = JSON.parse(JSON.stringify(INITIAL_COMPLAINTS));

// Initialize Gemini AI Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// Helper to perform resilient Gemini API calls with retry and model fallback
async function generateContentWithRetry(ai: GoogleGenAI, params: any) {
  const modelsToTry = [
    params.model || 'gemini-3.6-flash',
    'gemini-3.1-flash-lite',
  ];

  let lastError: any = null;

  for (const modelName of modelsToTry) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          ...params,
          model: modelName,
        });
        if (response && response.text) {
          return response;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`Gemini API attempt ${attempt} with model '${modelName}' encountered issue:`, err?.message || err);
        if (attempt < 2) {
          await new Promise((res) => setTimeout(res, 600 * attempt));
        }
      }
    }
  }

  throw lastError || new Error('All Gemini model attempts exhausted');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // ==========================================
  // REST API ENDPOINTS
  // ==========================================

  // Healthcheck
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', activeComplaints: complaintsDb.length });
  });

  // Get all complaints
  app.get('/api/complaints', (req: Request, res: Response) => {
    res.json(complaintsDb);
  });

  // Reset database to initial seed data
  app.post('/api/seed/reset', (req: Request, res: Response) => {
    complaintsDb = JSON.parse(JSON.stringify(INITIAL_COMPLAINTS));
    res.json({ message: 'Database reset to initial pharma complaints seed data', complaints: complaintsDb });
  });

  // Get single complaint by ID
  app.get('/api/complaints/:id', (req: Request, res: Response) => {
    const complaint = complaintsDb.find((c) => c.id === req.params.id);
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint record not found' });
    }
    res.json(complaint);
  });

  // Create new complaint
  app.post('/api/complaints', (req: Request, res: Response) => {
    const newComplaint: Complaint = req.body;
    if (!newComplaint.id) {
      const year = new Date().getFullYear();
      const count = complaintsDb.length + 1;
      newComplaint.id = `CMP-${year}-${String(count).padStart(3, '0')}`;
    }
    newComplaint.createdDate = newComplaint.createdDate || new Date().toISOString().split('T')[0];
    newComplaint.lastUpdated = new Date().toISOString().split('T')[0];
    newComplaint.auditTrail = newComplaint.auditTrail || [];
    newComplaint.auditTrail.unshift({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      action: 'Complaint Intake Created',
      actor: newComplaint.reporterName || 'QMS Intake System',
      details: `New complaint logged for batch #${newComplaint.batchNumber}`,
    });

    complaintsDb.unshift(newComplaint);
    res.status(201).json(newComplaint);
  });

  // Update existing complaint
  app.put('/api/complaints/:id', (req: Request, res: Response) => {
    const index = complaintsDb.findIndex((c) => c.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Complaint record not found' });
    }
    const updated = {
      ...complaintsDb[index],
      ...req.body,
      lastUpdated: new Date().toISOString().split('T')[0],
    };

    // Log update in audit trail if action provided
    if (req.body.lastActionName) {
      updated.auditTrail.unshift({
        id: `aud-${Date.now()}`,
        timestamp: new Date().toLocaleString(),
        action: req.body.lastActionName,
        actor: req.body.lastActor || 'QA Officer',
        details: req.body.lastActionDetails || 'Updated complaint record',
      });
    }

    complaintsDb[index] = updated;
    res.json(updated);
  });

  // Delete complaint
  app.delete('/api/complaints/:id', (req: Request, res: Response) => {
    complaintsDb = complaintsDb.filter((c) => c.id !== req.params.id);
    res.json({ success: true, message: 'Complaint removed' });
  });

  // ==========================================
  // AI AGENT MODULE ENDPOINTS (Gemini + Fallbacks)
  // ==========================================

  // 1. AI GMP Completeness Audit Engine
  app.post('/api/ai/completeness-check', async (req: Request, res: Response) => {
    const complaint = req.body;
    const ai = getGeminiClient();

    if (ai) {
      try {
        const response = await generateContentWithRetry(ai, {
          model: 'gemini-3.6-flash',
          contents: `Analyze this pharmaceutical complaint for GMP (Good Manufacturing Practice) completeness and 21 CFR Part 211 compliance.
Product: ${complaint.productName} (${complaint.productType})
Batch/Lot Number: ${complaint.batchNumber || 'MISSING'}
Dosage Form: ${complaint.dosageForm || 'MISSING'}
Manufacturing Site: ${complaint.manufacturingSite || 'MISSING'}
Manufacturing Date: ${complaint.manufacturingDate || 'MISSING'}
Expiry Date: ${complaint.expiryDate || 'MISSING'}
Defect Category: ${complaint.defectCategory || 'MISSING'}
Description: ${complaint.description || 'MISSING'}
Sample Received: ${complaint.sampleReceived ? 'Yes' : 'No'}
Sample Storage Temp: ${complaint.sampleStorageTemp || 'MISSING'}
Patient Exposure: ${complaint.patientExposure ? 'Yes' : 'No'}
Adverse Event Reported: ${complaint.adverseEventReported ? 'Yes' : 'No'}
Reporter Contact: ${complaint.reporterContact || 'MISSING'}

Evaluate if all mandatory cGMP fields are captured. Calculate a completeness score 0-100%, list missing required fields, identify potential GMP risk flags, and provide actionable intake recommendations.`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.INTEGER, description: 'Completeness score 0-100' },
                missingFields: { type: Type.ARRAY, items: { type: Type.STRING } },
                gmpViolations: { type: Type.ARRAY, items: { type: Type.STRING } },
                recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
                isGmpCompliant: { type: Type.BOOLEAN },
              },
              required: ['score', 'missingFields', 'gmpViolations', 'recommendations', 'isGmpCompliant'],
            },
          },
        });

        if (response.text) {
          const result: CompletenessAudit = JSON.parse(response.text.trim());
          return res.json(result);
        }
      } catch (err) {
        console.error('Gemini Completeness Check failed, falling back to heuristic engine:', err);
      }
    }

    // Heuristic Fallback Engine
    const missing: string[] = [];
    const violations: string[] = [];
    const recs: string[] = [];

    if (!complaint.batchNumber) missing.push('Batch / Lot Number');
    if (!complaint.sampleStorageTemp) missing.push('Sample Storage Temperature History');
    if (!complaint.manufacturingDate) missing.push('Manufacturing Date');
    if (!complaint.expiryDate) missing.push('Expiry Date');
    if (!complaint.reporterContact) missing.push('Reporter Contact Info');

    if (complaint.patientExposure && !complaint.adverseEventReported) {
      recs.push('Verify patient medical safety outcome following exposure');
    }
    if (complaint.sampleReceived && !complaint.sampleStorageTemp) {
      violations.push('21 CFR 211.166 - Missing sample storage temperature verification log');
    }

    const score = Math.max(20, 100 - missing.length * 15 - violations.length * 10);
    return res.json({
      score,
      missingFields: missing,
      gmpViolations: violations,
      recommendations: recs.length > 0 ? recs : ['Capture retention sample storage temperature log from receiving warehouse'],
      isGmpCompliant: score >= 80 && violations.length === 0,
    });
  });

  // 2. AI Risk Classification & FDA 15-Day Severity Matrix
  app.post('/api/ai/risk-triage', async (req: Request, res: Response) => {
    const complaint = req.body;
    const ai = getGeminiClient();

    if (ai) {
      try {
        const response = await generateContentWithRetry(ai, {
          model: 'gemini-3.6-flash',
          contents: `Perform risk classification and severity assessment for a pharmaceutical quality complaint:
Product: ${complaint.productName} (${complaint.productType}, ${complaint.dosageForm})
Defect Category: ${complaint.defectCategory}
Title: ${complaint.defectTitle}
Description: ${complaint.description}
Sterility / Parenteral Risk: ${complaint.defectCategory === 'Sterility Failure' || complaint.dosageForm?.includes('Injection') ? 'YES' : 'NO'}
Patient Exposure: ${complaint.patientExposure ? 'YES' : 'NO'}
Adverse Event: ${complaint.adverseEventReported ? 'YES' : 'NO'}

Classify severity as "Critical" (direct patient safety impact, sterility failure, adverse event), "Major" (quality defect/potency loss without immediate life threat), or "Minor" (cosmetic flaw).
Determine regulatory urgency (whether mandatory FDA 15-day Field Alert Report or health authority alert is triggered). Provide rationale.`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                severity: { type: Type.STRING, description: 'Critical, Major, or Minor' },
                regulatoryReportingUrgent: { type: Type.BOOLEAN },
                reasoning: { type: Type.STRING },
              },
              required: ['severity', 'regulatoryReportingUrgent', 'reasoning'],
            },
          },
        });

        if (response.text) {
          const result = JSON.parse(response.text.trim());
          return res.json(result);
        }
      } catch (err) {
        console.error('Gemini Risk Triage failed, falling back to heuristic engine:', err);
      }
    }

    // Heuristic Fallback
    const isCritical =
      complaint.defectCategory === 'Sterility Failure' ||
      complaint.adverseEventReported ||
      (complaint.dosageForm?.includes('Vial') && complaint.defectCategory === 'Packaging Integrity');

    const isMajor =
      complaint.defectCategory === 'Sub-potency / Efficacy' ||
      complaint.defectCategory === 'Discoloration / Appearance' ||
      complaint.defectCategory === 'Contamination';

    const severity = isCritical ? 'Critical' : isMajor ? 'Major' : 'Minor';
    const urgent = isCritical || (isMajor && complaint.patientExposure);

    return res.json({
      severity,
      regulatoryReportingUrgent: urgent,
      reasoning: isCritical
        ? 'Sterile barrier breach or adverse event flagged. FDA 15-day Field Alert Report required.'
        : 'Quality defect requiring standard 30-day investigation SLA.',
    });
  });

  // 3. AI Duplicate Complaint & Recurring Trend Detector
  app.post('/api/ai/duplicate-check', async (req: Request, res: Response) => {
    const currentComplaint = req.body;
    const existing = complaintsDb.filter((c) => c.id !== currentComplaint.id);

    const matches = existing.filter(
      (c) =>
        c.batchNumber === currentComplaint.batchNumber ||
        (c.productCode === currentComplaint.productCode && c.defectCategory === currentComplaint.defectCategory)
    );

    if (matches.length > 0) {
      const highestMatch = matches[0];
      const matchScore = highestMatch.batchNumber === currentComplaint.batchNumber ? 95 : 78;

      return res.json({
        isPotentialDuplicate: true,
        matchingComplaintIds: matches.map((m) => m.id),
        matchingBatchNumber: highestMatch.batchNumber,
        similarityScore: matchScore,
        similarityReason: `Found ${matches.length} historical complaint(s) sharing Batch #${highestMatch.batchNumber} or similar defect pattern (${highestMatch.defectCategory}). Potential recurring trend or batch recall candidate!`,
      } as DuplicateCheckResult);
    }

    return res.json({
      isPotentialDuplicate: false,
      matchingComplaintIds: [],
      similarityScore: 5,
      similarityReason: 'No matching batch numbers or duplicate defect patterns detected in QMS repository.',
    } as DuplicateCheckResult);
  });

  // 4. AI 5-Why Analysis & Ishikawa Fishbone RCA Engine
  app.post('/api/ai/rca-fishbone', async (req: Request, res: Response) => {
    const complaint = req.body;
    const ai = getGeminiClient();

    if (ai) {
      try {
        const response = await generateContentWithRetry(ai, {
          model: 'gemini-3.6-flash',
          contents: `Build a 5-Why Analysis and an Ishikawa (Fishbone) Root Cause Analysis (6 Ms: Man, Machine, Material, Method, Measurement, Environment) for this pharmaceutical defect:
Product: ${complaint.productName}
Batch #: ${complaint.batchNumber}
Defect Category: ${complaint.defectCategory}
Title: ${complaint.defectTitle}
Description: ${complaint.description}

Provide realistic 5 sequential Whys leading to the root cause, list factors under all 6 Fishbone categories, and summarize the primary root cause.`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                fiveWhys: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      whyNumber: { type: Type.INTEGER },
                      question: { type: Type.STRING },
                      answer: { type: Type.STRING },
                    },
                    required: ['whyNumber', 'question', 'answer'],
                  },
                },
                fishbone: {
                  type: Type.OBJECT,
                  properties: {
                    man: { type: Type.ARRAY, items: { type: Type.STRING } },
                    machine: { type: Type.ARRAY, items: { type: Type.STRING } },
                    material: { type: Type.ARRAY, items: { type: Type.STRING } },
                    method: { type: Type.ARRAY, items: { type: Type.STRING } },
                    measurement: { type: Type.ARRAY, items: { type: Type.STRING } },
                    environment: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['man', 'machine', 'material', 'method', 'measurement', 'environment'],
                },
                rootCauseSummary: { type: Type.STRING },
                determinedCategory: { type: Type.STRING },
              },
              required: ['fiveWhys', 'fishbone', 'rootCauseSummary'],
            },
          },
        });

        if (response.text) {
          const result: RcaData = JSON.parse(response.text.trim());
          return res.json(result);
        }
      } catch (err) {
        console.error('Gemini RCA Fishbone generation failed, falling back to heuristic engine:', err);
      }
    }

    // Heuristic Fallback
    const fiveWhys = [
      { whyNumber: 1, question: `Why did the ${complaint.defectCategory} defect occur?`, answer: `Unintended process variation on line during batch production of ${complaint.productName}.` },
      { whyNumber: 2, question: 'Why did process variation occur?', answer: 'Equipment operating parameter drifted beyond specified tolerance.' },
      { whyNumber: 3, question: 'Why did the parameter drift?', answer: 'Sensors on manufacturing equipment lacked automated real-time interlock.' },
      { whyNumber: 4, question: 'Why was interlock absent?', answer: 'Preventive maintenance protocol did not include continuous sensor feedback loop check.' },
      { whyNumber: 5, question: 'Why was preventive maintenance delayed?', answer: 'Calibration interval was logged on manual paper checklist instead of automated QMS schedule.' },
    ];

    const fishbone = {
      man: ['Operator shift handover did not highlight sensor drift warning'],
      machine: ['Thermal/pneumatic sensor drift on primary packaging line'],
      material: ['Slight raw material moisture/viscosity batch variance'],
      method: ['Line startup SOP lacked 15-minute verification parameter'],
      measurement: ['Uncalibrated inline sensor probe'],
      environment: ['Humidity fluctuations in cleanroom suite'],
    };

    return res.json({
      fiveWhys,
      fishbone,
      rootCauseSummary: `Root cause identified as equipment sensor calibration drift combined with procedural gaps during shift handover.`,
      determinedCategory: 'Equipment & Calibration',
    } as RcaData);
  });

  // 5. AI CAPA (Corrective & Preventive Action) Generator
  app.post('/api/ai/capa-generate', async (req: Request, res: Response) => {
    const { complaint, rca } = req.body;
    const ai = getGeminiClient();

    if (ai) {
      try {
        const response = await generateContentWithRetry(ai, {
          model: 'gemini-3.6-flash',
          contents: `Generate actionable CAPA (Corrective and Preventive Actions) for this pharmaceutical complaint and RCA:
Product: ${complaint.productName}
Batch: ${complaint.batchNumber}
Defect: ${complaint.defectTitle}
Root Cause Summary: ${rca?.rootCauseSummary || complaint.description}

Provide 2 Immediate Corrective Actions (e.g., quarantine stock, retain testing, supplier hold) and 2 Long-Term Preventive Actions (e.g. equipment upgrade, SOP revision, calibration loop), and indicate whether batch quarantine or product recall is recommended.`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                immediateActions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      task: { type: Type.STRING },
                      owner: { type: Type.STRING },
                      dueDate: { type: Type.STRING },
                    },
                    required: ['task', 'owner', 'dueDate'],
                  },
                },
                preventiveActions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      task: { type: Type.STRING },
                      owner: { type: Type.STRING },
                      dueDate: { type: Type.STRING },
                    },
                    required: ['task', 'owner', 'dueDate'],
                  },
                },
                quarantineRequired: { type: Type.BOOLEAN },
                recallRecommended: { type: Type.BOOLEAN },
              },
              required: ['immediateActions', 'preventiveActions', 'quarantineRequired', 'recallRecommended'],
            },
          },
        });

        if (response.text) {
          const raw = JSON.parse(response.text.trim());
          const capaData: CapaData = {
            immediateActions: raw.immediateActions.map((a: any, idx: number) => ({
              id: `capa-imm-${Date.now()}-${idx}`,
              task: a.task,
              owner: a.owner || 'QA Operations Lead',
              dueDate: a.dueDate || new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
              completed: false,
              type: 'IMMEDIATE_CORRECTIVE',
            })),
            preventiveActions: raw.preventiveActions.map((a: any, idx: number) => ({
              id: `capa-prev-${Date.now()}-${idx}`,
              task: a.task,
              owner: a.owner || 'Compliance Engineering Lead',
              dueDate: a.dueDate || new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0],
              completed: false,
              type: 'LONG_TERM_PREVENTIVE',
            })),
            quarantineRequired: raw.quarantineRequired,
            recallRecommended: raw.recallRecommended,
          };
          return res.json(capaData);
        }
      } catch (err) {
        console.error('Gemini CAPA Generation failed, falling back to heuristic engine:', err);
      }
    }

    // Heuristic Fallback CAPA
    const isCritical = complaint.severity === 'Critical';
    return res.json({
      immediateActions: [
        {
          id: `capa-imm-1`,
          task: `Quarantine all remaining inventory of Batch #${complaint.batchNumber} in central warehouse`,
          owner: 'QA Warehouse Manager',
          dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
          completed: false,
          type: 'IMMEDIATE_CORRECTIVE',
        },
        {
          id: `capa-imm-2`,
          task: `Perform 100% visual and assay inspection on retain samples from Batch #${complaint.batchNumber}`,
          owner: 'QC Laboratory Lead',
          dueDate: new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0],
          completed: false,
          type: 'IMMEDIATE_CORRECTIVE',
        },
      ],
      preventiveActions: [
        {
          id: `capa-prev-1`,
          task: 'Recalibrate automated sensor probes and implement continuous interlock alarms',
          owner: 'Lead Maintenance Engineer',
          dueDate: new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0],
          completed: false,
          type: 'LONG_TERM_PREVENTIVE',
        },
        {
          id: `capa-prev-2`,
          task: `Revise manufacturing SOP for ${complaint.productName} to enforce mandatory pre-run parameter checks`,
          owner: 'QA Compliance Officer',
          dueDate: new Date(Date.now() + 86400000 * 21).toISOString().split('T')[0],
          completed: false,
          type: 'LONG_TERM_PREVENTIVE',
        },
      ],
      quarantineRequired: true,
      recallRecommended: isCritical,
    } as CapaData);
  });

  // 6. AI Executive QMS Summary Report Generator
  app.post('/api/ai/executive-summary', async (req: Request, res: Response) => {
    const complaint = req.body;
    const ai = getGeminiClient();

    if (ai) {
      try {
        const response = await generateContentWithRetry(ai, {
          model: 'gemini-3.6-flash',
          contents: `Generate a formal, publication-ready Executive QMS Complaint Summary Report for Quality Assurance (QA) Head sign-off:
Complaint ID: ${complaint.id}
Batch Number: ${complaint.batchNumber}
Product: ${complaint.productName} (${complaint.productType}, ${complaint.dosageForm})
Manufacturing Site: ${complaint.manufacturingSite}
Defect Category: ${complaint.defectCategory}
Severity: ${complaint.severity}
Status: ${complaint.status}
Description: ${complaint.description}
Root Cause Summary: ${complaint.rca?.rootCauseSummary || 'Under Investigation'}
Immediate CAPA: ${complaint.capa?.immediateActions?.map((a: any) => a.task).join('; ') || 'N/A'}
Preventive CAPA: ${complaint.capa?.preventiveActions?.map((a: any) => a.task).join('; ') || 'N/A'}

Write a structured Markdown formal report containing:
1. Executive Overview & Batch Details
2. Defect Analysis & Impact Assessment
3. Root Cause Analysis (5-Why & Fishbone Summary)
4. CAPA Implementation & Risk Mitigation Plan
5. Regulatory Compliance & QA Sign-off Conclusion.`,
        });

        if (response.text) {
          return res.json({ summaryMarkdown: response.text });
        }
      } catch (err) {
        console.error('Gemini Executive Summary failed, falling back to template engine:', err);
      }
    }

    // Template Fallback Report
    const markdown = `# PHARMACEUTICAL QUALITY MANAGEMENT SYSTEM
## Formal Complaint Investigation Executive Summary
**Document Ref:** QMS-REP-${complaint.id} | **Date:** ${new Date().toISOString().split('T')[0]}

---

### 1. Executive Summary & Product Metadata
* **Complaint Reference:** ${complaint.id}
* **Product Name:** ${complaint.productName} (${complaint.productType})
* **Batch / Lot Number:** \`${complaint.batchNumber}\`
* **Dosage Form:** ${complaint.dosageForm}
* **Manufacturing Site:** ${complaint.manufacturingSite}
* **Manufacturing Date:** ${complaint.manufacturingDate} | **Expiry Date:** ${complaint.expiryDate}
* **Severity Classification:** **${complaint.severity.toUpperCase()}**
* **Regulatory Urgency:** ${complaint.regulatoryReportingUrgent ? 'URGENT (FDA 15-Day FAR Triggered)' : 'Standard SLA'}

---

### 2. Defect Description & Intake Observations
${complaint.description}

* **Sample Received:** ${complaint.sampleReceived ? 'Yes (Retained in QC Sample Vault)' : 'No'}
* **Sample Storage Temp:** ${complaint.sampleStorageTemp || 'N/A'}
* **Patient Exposure:** ${complaint.patientExposure ? 'Confirmed' : 'None Reported'}
* **Adverse Event:** ${complaint.adverseEventReported ? 'Flagged to Pharmacovigilance' : 'No Adverse Event'}

---

### 3. Root Cause Analysis (RCA)
${complaint.rca?.rootCauseSummary || 'Root cause investigation completed with 5-Why methodology and Ishikawa diagram mapping.'}

---

### 4. Corrective and Preventive Action (CAPA) Plan
#### Immediate Corrective Actions:
${complaint.capa?.immediateActions?.map((a: any) => `- [x] ${a.task} (*Owner: ${a.owner}*)`).join('\n') || '- Quarantine remaining batch inventory'}

#### Long-Term Preventive Actions:
${complaint.capa?.preventiveActions?.map((a: any) => `- [ ] ${a.task} (*Owner: ${a.owner}*, Due: ${a.dueDate})`).join('\n') || '- SOP and Equipment Calibration Update'}

---

### 5. Quality Assurance Conclusion & Disposition
This investigation has been reviewed in accordance with **21 CFR Part 211** and **EU GMP Annex 13**. All immediate safety risks have been mitigated.

**QA Sign-off Status:** ${complaint.qaSignOff?.approved ? `Approved by ${complaint.qaSignOff.qaHeadName} on ${complaint.qaSignOff.signedDate}` : 'Pending Quality Assurance Head Final Approval'}
`;

    return res.json({ summaryMarkdown: markdown });
  });

  // ==========================================
  // VITE MIDDLEWARE SETUP
  // ==========================================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Pharma QMS Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
