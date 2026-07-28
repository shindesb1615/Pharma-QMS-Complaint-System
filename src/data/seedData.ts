import { Complaint } from '../types/qms';

export const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'CMP-2024-001',
    batchNumber: 'PAR-2024-098',
    productName: 'Paracetamol 500mg Tablets',
    productCode: 'PRD-PAR-500',
    productType: 'FDF (Finished Dosage Form)',
    dosageForm: 'Tablets',
    manufacturingSite: 'Site A - Formulation Unit 2 (Mumbai)',
    manufacturingDate: '2024-03-10',
    expiryDate: '2026-03-09',
    reporterName: 'Dr. Aris Mehta',
    reporterRole: 'Chief Pharmacist',
    reporterContact: 'amehta@cityhealth.org | +91 98201 11223',
    dateReceived: '2024-06-12',
    defectCategory: 'Discoloration / Appearance',
    defectTitle: 'Yellowish-brown speckling and surface discoloration on blistered tablets',
    description: 'Received customer feedback regarding 3 blister cards containing Paracetamol 500mg tablets displaying distinct light brown spots on tablet surface upon opening sealed aluminium blister pocket. Store temperature was recorded at 22°C.',
    sampleReceived: true,
    sampleStorageTemp: '20°C - 25°C Controlled Room Temp',
    patientExposure: false,
    adverseEventReported: false,
    status: 'RCA & CAPA Pending',
    severity: 'Major',
    regulatoryReportingUrgent: false,
    completenessAudit: {
      score: 88,
      missingFields: ['Humidity logs during transport'],
      gmpViolations: [],
      recommendations: ['Collect retention sample humidity log from regional warehouse'],
      isGmpCompliant: true,
    },
    duplicateWarning: {
      isPotentialDuplicate: true,
      matchingComplaintIds: ['CMP-2024-001-B'],
      matchingBatchNumber: 'PAR-2024-098',
      similarityScore: 92,
      similarityReason: 'Matching batch #PAR-2024-098 reported similar discoloration issue by secondary distributor.',
    },
    rca: {
      fiveWhys: [
        { whyNumber: 1, question: 'Why are tablets displaying yellow spots?', answer: 'Traces of starch hydrolysis and oxidation on tablet core surface.' },
        { whyNumber: 2, question: 'Why did starch hydrolysis occur?', answer: 'Moisture ingress occurred prior to blister sealing.' },
        { whyNumber: 3, question: 'Why was moisture present prior to sealing?', answer: 'Dehumidifier in HVAC bay 4 experienced a 2-hour relative humidity spike (RH > 65%).' },
        { whyNumber: 4, question: 'Why did RH spike in bay 4?', answer: 'Desiccant wheel sensor was overdue for quarterly recalibration.' },
        { whyNumber: 5, question: 'Why was recalibration delayed?', answer: 'Preventive maintenance schedule was improperly logged in legacy system.' }
      ],
      fishbone: {
        man: ['Operator did not check RH alarm log prior to sealing start', 'Shift handover missed environmental logger note'],
        machine: ['Desiccant wheel sensor drift in Bay 4 HVAC', 'Blister sealer heater plate temperature fluctuation (+2°C)'],
        material: ['Binder excipient batch #EX-889 contained slightly higher residual moisture (2.4% vs 1.8% target)'],
        method: ['Blister line startup SOP did not enforce mandatory RH stability verification'],
        measurement: ['Bay 4 humidity probe offset by +8% RH'],
        environment: ['High ambient summer humidity during monsoon transition period']
      },
      rootCauseSummary: 'Transient HVAC humidity spike combined with binder excipient moisture sensitivity led to localized tablet core oxidation inside blister pocket.',
      determinedCategory: 'Environment & HVAC Maintenance'
    },
    capa: {
      immediateActions: [
        { id: 'capa-101', task: 'Quarantine remaining stock of Batch #PAR-2024-098 in central warehouse', owner: 'R. Sharma (QA Manager)', dueDate: '2024-06-13', completed: true, type: 'IMMEDIATE_CORRECTIVE' },
        { id: 'capa-102', task: 'Perform accelerated stability & visual check on 100 retain sample blisters', owner: 'V. Patel (QC Lead)', dueDate: '2024-06-15', completed: true, type: 'IMMEDIATE_CORRECTIVE' }
      ],
      preventiveActions: [
        { id: 'capa-103', task: 'Calibrate desiccant wheel RH sensors across all formulation bays and link alarms to SCADA lock', owner: 'M. Rao (Engineering)', dueDate: '2024-06-30', completed: false, type: 'LONG_TERM_PREVENTIVE' },
        { id: 'capa-104', task: 'Revise SOP-PRD-044 to mandate 30-minute RH log check before initiating blister packaging', owner: 'S. Iyer (QA Compliance)', dueDate: '2024-07-05', completed: false, type: 'LONG_TERM_PREVENTIVE' }
      ],
      quarantineRequired: true,
      recallRecommended: false
    },
    qaSignOff: {
      approved: false
    },
    attachments: [
      { id: 'att-1', name: 'Complaint_Photo_Discoloration.jpg', type: 'IMAGE', snippet: 'Photo showing 3 tablets with brown spots on surface' },
      { id: 'att-2', name: 'COA_Batch_PAR-2024-098.pdf', type: 'PDF', snippet: 'Certificate of Analysis showing initial pass result' }
    ],
    auditTrail: [
      { id: 'aud-1', timestamp: '2024-06-12 10:15', action: 'Complaint Logged', actor: 'A. Gupta (Intake Clerk)', details: 'Logged complaint from Dr. Aris Mehta' },
      { id: 'aud-2', timestamp: '2024-06-12 14:30', action: 'AI GMP Completeness Audit Passed', actor: 'QMS AI Engine', details: 'Scored 88% completeness score' },
      { id: 'aud-3', timestamp: '2024-06-13 09:00', action: 'RCA Initiated', actor: 'R. Sharma (QA Manager)', details: 'Assigned 5-Why and Fishbone analysis team' }
    ],
    createdDate: '2024-06-12',
    lastUpdated: '2024-06-14'
  },
  {
    id: 'CMP-2024-002',
    batchNumber: 'AMX-2024-042',
    productName: 'Amoxicillin Trihydrate 250mg Powder for Oral Suspension',
    productCode: 'PRD-AMX-250',
    productType: 'API (Active Pharmaceutical Ingredient)',
    dosageForm: 'Oral Solution',
    manufacturingSite: 'Site B - API Synthesis Plant (Gujarat)',
    manufacturingDate: '2024-02-18',
    expiryDate: '2026-02-17',
    reporterName: 'Elena Rostova',
    reporterRole: 'QC Director, Apex Pharma Ltd',
    reporterContact: 'erostova@apexpharma.com | +44 20 7946 0912',
    dateReceived: '2024-05-20',
    defectCategory: 'Sub-potency / Efficacy',
    defectTitle: 'Assay potency decay (91.2% vs 98.0%-102.0% spec) during receiving QC analysis',
    description: 'Re-assay of API lot #AMX-2024-042 upon arrival at formulation plant yielded 91.2% active potency, breaching release specification of 98.0%-102.0%. Chromatogram shows elevated water content and hydrolysis breakdown peak.',
    sampleReceived: true,
    sampleStorageTemp: 'Desiccated ambient (<25°C)',
    patientExposure: false,
    adverseEventReported: false,
    status: 'Under Investigation',
    severity: 'Major',
    regulatoryReportingUrgent: false,
    completenessAudit: {
      score: 95,
      missingFields: [],
      gmpViolations: [],
      recommendations: ['Verify moisture barrier liner integrity on drum #12 to #18'],
      isGmpCompliant: true
    },
    duplicateWarning: {
      isPotentialDuplicate: false,
      matchingComplaintIds: [],
      similarityScore: 12,
      similarityReason: 'No prior batch complaints recorded for Amoxicillin API lot.'
    },
    rca: {
      fiveWhys: [
        { whyNumber: 1, question: 'Why did API potency drop to 91.2%?', answer: 'Hydrolytic degradation of beta-lactam ring due to excess moisture.' },
        { whyNumber: 2, question: 'Why was moisture ingress elevated?', answer: 'Polyethylene inner liner seal on API fiber drums failed transit integrity.' },
        { whyNumber: 3, question: 'Why did the PE liner seal fail?', answer: 'Heat sealer sealing bar clamp pressure was insufficient during drum packaging.' }
      ],
      fishbone: {
        man: ['Packaging operator did not inspect heat seal seam visual gauge'],
        machine: ['Heat sealer pneumatics lost pressure on line 2'],
        material: ['High density PE drum liner thickness variation'],
        method: ['Packaging SOP lacked seal strength pull test frequency'],
        measurement: ['Pressure gauge on sealer was uncalibrated'],
        environment: ['Transit overseas sea-freight container relative humidity >85%']
      },
      rootCauseSummary: 'Heat sealer pneumatic pressure drop during API drum packaging allowed moisture ingress during maritime transit.',
      determinedCategory: 'Packaging Line Equipment'
    },
    capa: {
      immediateActions: [
        { id: 'capa-201', task: 'Issue hold notice on all drums from API Lot #AMX-2024-042', owner: 'G. Verma', dueDate: '2024-05-21', completed: true, type: 'IMMEDIATE_CORRECTIVE' }
      ],
      preventiveActions: [
        { id: 'capa-202', task: 'Install automated pressure interlock on drum heat sealer line 2', owner: 'H. Trivedi', dueDate: '2024-06-15', completed: false, type: 'LONG_TERM_PREVENTIVE' }
      ],
      quarantineRequired: true,
      recallRecommended: false
    },
    qaSignOff: { approved: false },
    attachments: [
      { id: 'att-201', name: 'HPLC_Assay_Chromatogram.pdf', type: 'LAB_REPORT', snippet: 'HPLC shows degradation product peak at RT 4.2 min' }
    ],
    auditTrail: [
      { id: 'aud-201', timestamp: '2024-05-20 14:00', action: 'Complaint Logged', actor: 'Intake Desk', details: 'API sub-potency logged' }
    ],
    createdDate: '2024-05-20',
    lastUpdated: '2024-05-22'
  },
  {
    id: 'CMP-2024-003',
    batchNumber: 'INS-2024-012',
    productName: 'Regular Recombinant Human Insulin 100IU/ml Vial',
    productCode: 'PRD-INS-100',
    productType: 'FDF (Finished Dosage Form)',
    dosageForm: 'Vial / Injection',
    manufacturingSite: 'Site C - Sterile Biologics Facility (Bangalore)',
    manufacturingDate: '2024-04-02',
    expiryDate: '2025-10-01',
    reporterName: 'Nurse Lead Sarah Jenkins',
    reporterRole: 'Hospital Risk Manager',
    reporterContact: 'sjenkins@stjude-hospital.org | +1 312 555 0199',
    dateReceived: '2024-07-01',
    defectCategory: 'Sterility Failure',
    defectTitle: 'Loose aluminum crimp seal cap & liquid seepage on 10 ml parenteral insulin vial',
    description: 'Hospital ICU staff noticed fluid seepage around the flip-off aluminum cap rim upon removing seal cover. Secondary inspection showed loose crimping and potential breach of sterile barrier. 1 vial administered before defect detection.',
    sampleReceived: true,
    sampleStorageTemp: '2°C - 8°C Cold Chain Maintained',
    patientExposure: true,
    adverseEventReported: true,
    status: 'Completeness Review',
    severity: 'Critical',
    regulatoryReportingUrgent: true, // FDA 15-Day Field Alert Report
    completenessAudit: {
      score: 92,
      missingFields: ['Patient blood sugar response observation notes'],
      gmpViolations: ['21 CFR 211.160 - Sterile container integrity risk'],
      recommendations: ['Initiate immediate FDA 15-day Field Alert Report (FAR)', 'Quarantine entire cold chain lot INS-2024-012'],
      isGmpCompliant: false
    },
    duplicateWarning: {
      isPotentialDuplicate: true,
      matchingComplaintIds: ['CMP-2024-003-DUP'],
      matchingBatchNumber: 'INS-2024-012',
      similarityScore: 98,
      similarityReason: '2nd hospital reported loose crimp seal cap on same batch INS-2024-012.',
    },
    rca: {
      fiveWhys: [
        { whyNumber: 1, question: 'Why was the vial crimp cap loose?', answer: 'Crimp head collet height was misaligned during vial capping.' },
        { whyNumber: 2, question: 'Why was the collet height misaligned?', answer: 'Crimping roller spring tension loosened after batch changeover.' },
        { whyNumber: 3, question: 'Why was spring tension not verified post-changeover?', answer: 'Collet gap gauge was dropped and bent during operator setup.' }
      ],
      fishbone: {
        man: ['Operator skipped crimp force gauge verification'],
        machine: ['Sterile capper crimping collet spring wear'],
        material: ['Rubber stopper hardness batch variance'],
        method: ['In-process crimp pull testing frequency inadequate'],
        measurement: ['Deformed gap gauge used during setup'],
        environment: ['Grade A cleanroom capper station']
      },
      rootCauseSummary: 'Crimping collet spring wear combined with damaged setup tool resulted in suboptimal sealing force on vial rubber stoppers.',
      determinedCategory: 'Sterile Packaging Capper Machinery'
    },
    capa: {
      immediateActions: [
        { id: 'capa-301', task: 'Issue Urgent Class I Batch Recall & Mandatory Quarantine for INS-2024-012', owner: 'QA Executive Director', dueDate: '2024-07-02', completed: true, type: 'IMMEDIATE_CORRECTIVE' },
        { id: 'capa-302', task: 'File FDA 15-Day Field Alert Report (FAR)', owner: 'Regulatory Affairs Head', dueDate: '2024-07-02', completed: true, type: 'IMMEDIATE_CORRECTIVE' }
      ],
      preventiveActions: [
        { id: 'capa-303', task: 'Upgrade capping line with automated 100% vision inspection for crimp height and torque', owner: 'Engineering VP', dueDate: '2024-08-15', completed: false, type: 'LONG_TERM_PREVENTIVE' }
      ],
      quarantineRequired: true,
      recallRecommended: true
    },
    qaSignOff: { approved: false },
    attachments: [
      { id: 'att-301', name: 'Loose_Crimp_Cap_Photo.png', type: 'IMAGE', snippet: 'Image showing gap between aluminum collar and glass neck' },
      { id: 'att-302', name: 'ICU_Incident_Report.pdf', type: 'PDF', snippet: 'Hospital incident report for parenteral safety review' }
    ],
    auditTrail: [
      { id: 'aud-301', timestamp: '2024-07-01 08:30', action: 'Critical Complaint Logged', actor: 'System Emergency Intake', details: 'Flagged Critical Severity & FDA 15-Day FAR Urgent Alert' }
    ],
    createdDate: '2024-07-01',
    lastUpdated: '2024-07-02'
  },
  {
    id: 'CMP-2024-004',
    batchNumber: 'ATO-2024-005',
    productName: 'Atorvastatin Calcium 20mg Film-Coated Tablets',
    productCode: 'PRD-ATO-020',
    productType: 'FDF (Finished Dosage Form)',
    dosageForm: 'Tablets',
    manufacturingSite: 'Site A - Formulation Unit 1 (Mumbai)',
    manufacturingDate: '2024-01-15',
    expiryDate: '2026-01-14',
    reporterName: 'Karan Shah',
    reporterRole: 'Retail Pharmacy Chain QA',
    reporterContact: 'karan.s@medlife-pharmacy.com | +91 99000 44332',
    dateReceived: '2024-04-10',
    defectCategory: 'Packaging Integrity',
    defectTitle: 'Slight foil tearing on corner blister pocket during outer box opening',
    description: 'Pharmacy staff reported 1 carton out of 50 cartons containing a blister pack with a minor micro-tear in the aluminum backing foil on tablet pocket #10. No tablet breakage or chemical degradation observed.',
    sampleReceived: true,
    sampleStorageTemp: 'Ambient 22°C',
    patientExposure: false,
    adverseEventReported: false,
    status: 'QA Review',
    severity: 'Minor',
    regulatoryReportingUrgent: false,
    completenessAudit: {
      score: 98,
      missingFields: [],
      gmpViolations: [],
      recommendations: [],
      isGmpCompliant: true
    },
    duplicateWarning: {
      isPotentialDuplicate: false,
      matchingComplaintIds: [],
      similarityScore: 5,
      similarityReason: 'Isolated minor packaging defect.'
    },
    rca: {
      fiveWhys: [
        { whyNumber: 1, question: 'Why was the blister foil torn?', answer: 'Cartoner pusher arm guide touched the blister edge during insertion into unit box.' }
      ],
      fishbone: {
        man: [], machine: ['Cartoner box feeder guide finger clearance'], material: [], method: [], measurement: [], environment: []
      },
      rootCauseSummary: 'Cartoner machine box pusher finger clearance was slightly narrow, touching the edge of the blister pocket.',
      determinedCategory: 'Cartoning Packaging Line'
    },
    capa: {
      immediateActions: [
        { id: 'capa-401', task: 'Adjust cartoner pusher guide clearance on Line 4', owner: 'L. Nambiar', dueDate: '2024-04-12', completed: true, type: 'IMMEDIATE_CORRECTIVE' }
      ],
      preventiveActions: [
        { id: 'capa-402', task: 'Update cartoner setup checklist to include clearance feeler gauge step', owner: 'P. Joshi', dueDate: '2024-04-20', completed: true, type: 'LONG_TERM_PREVENTIVE' }
      ],
      quarantineRequired: false,
      recallRecommended: false
    },
    qaSignOff: {
      approved: true,
      qaHeadName: 'Dr. Sunita Kulkarni',
      qaHeadRole: 'VP Quality Assurance',
      comments: 'Minor packaging issue investigated and resolved. No quality or safety impact on product.',
      signedDate: '2024-04-25'
    },
    attachments: [
      { id: 'att-401', name: 'Blister_Foil_Tear.jpg', type: 'IMAGE', snippet: '1mm tear on foil backing corner' }
    ],
    auditTrail: [
      { id: 'aud-401', timestamp: '2024-04-10 11:00', action: 'Complaint Logged', actor: 'Intake', details: 'Minor complaint logged' },
      { id: 'aud-402', timestamp: '2024-04-25 16:20', action: 'QA Sign-Off Approved', actor: 'Dr. Sunita Kulkarni', details: 'QA closure signed off' }
    ],
    createdDate: '2024-04-10',
    lastUpdated: '2024-04-25'
  },
  {
    id: 'CMP-2024-005',
    batchNumber: 'MET-2024-033',
    productName: 'Metformin Hydrochloride 850mg Extended Release Tablets',
    productCode: 'PRD-MET-850',
    productType: 'FDF (Finished Dosage Form)',
    dosageForm: 'Tablets',
    manufacturingSite: 'Site A - Formulation Unit 2 (Mumbai)',
    manufacturingDate: '2024-02-28',
    expiryDate: '2027-02-27',
    reporterName: 'David Miller',
    reporterRole: 'Hospital Clinical Pharmacist',
    reporterContact: 'dmiller@metro-health.org | +1 415 555 0188',
    dateReceived: '2024-06-05',
    defectCategory: 'Sub-potency / Efficacy',
    defectTitle: 'Dissolution profile delay at 2-hour sampling point during hospital QA audit',
    description: 'In-house hospital laboratory dissolution testing yielded 18% drug release at 2 hours (specification: 25% - 45%). Extended release polymer matrix appears excessively cross-linked, causing delayed drug liberation.',
    sampleReceived: true,
    sampleStorageTemp: 'Controlled 20°C - 25°C',
    patientExposure: false,
    adverseEventReported: false,
    status: 'Logged',
    severity: 'Major',
    regulatoryReportingUrgent: false,
    completenessAudit: {
      score: 80,
      missingFields: ['Dissolution vessel RPM parameters', 'Dissolution media pH verification log'],
      gmpViolations: [],
      recommendations: ['Request complete 12-hour dissolution curves and chromatograms from reporting hospital lab'],
      isGmpCompliant: true
    },
    duplicateWarning: {
      isPotentialDuplicate: false,
      matchingComplaintIds: [],
      similarityScore: 8,
      similarityReason: 'First reported dissolution anomaly for Metformin ER Batch #MET-2024-033.'
    },
    rca: {
      fiveWhys: [],
      fishbone: { man: [], machine: [], material: [], method: [], measurement: [], environment: [] },
      rootCauseSummary: 'Pending full QC laboratory dissolution re-testing and Hypromellose polymer raw material lot analysis.',
    },
    capa: {
      immediateActions: [
        { id: 'capa-501', task: 'Initiate QC internal re-dissolution testing on 6 retain samples across dissolution media pH 1.2, 4.5, and 6.8', owner: 'QC Analytical Head', dueDate: '2024-06-10', completed: false, type: 'IMMEDIATE_CORRECTIVE' }
      ],
      preventiveActions: [],
      quarantineRequired: false,
      recallRecommended: false
    },
    qaSignOff: { approved: false },
    attachments: [
      { id: 'att-501', name: 'Hospital_Dissolution_Curve.pdf', type: 'LAB_REPORT', snippet: 'Graphs showing dissolution curve lag at 2 hour mark' }
    ],
    auditTrail: [
      { id: 'aud-501', timestamp: '2024-06-05 15:10', action: 'Complaint Logged', actor: 'A. Gupta', details: 'Logged hospital dissolution complaint' }
    ],
    createdDate: '2024-06-05',
    lastUpdated: '2024-06-05'
  }
];
