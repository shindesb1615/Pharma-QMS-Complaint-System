import { Complaint, CompletenessAudit, DuplicateCheckResult, RcaData, CapaData } from '../types/qms';

export async function fetchAllComplaints(): Promise<Complaint[]> {
  const res = await fetch('/api/complaints');
  if (!res.ok) throw new Error('Failed to fetch complaints');
  return res.json();
}

export async function fetchComplaintById(id: string): Promise<Complaint> {
  const res = await fetch(`/api/complaints/${id}`);
  if (!res.ok) throw new Error(`Complaint ${id} not found`);
  return res.json();
}

export async function createComplaint(complaint: Partial<Complaint>): Promise<Complaint> {
  const res = await fetch('/api/complaints', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(complaint),
  });
  if (!res.ok) throw new Error('Failed to create complaint record');
  return res.json();
}

export async function updateComplaint(id: string, updates: Partial<Complaint> & { lastActionName?: string; lastActor?: string; lastActionDetails?: string }): Promise<Complaint> {
  const res = await fetch(`/api/complaints/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error(`Failed to update complaint ${id}`);
  return res.json();
}

export async function resetDatabase(): Promise<{ message: string; complaints: Complaint[] }> {
  const res = await fetch('/api/seed/reset', { method: 'POST' });
  if (!res.ok) throw new Error('Failed to reset seed database');
  return res.json();
}

// AI Service API Calls
export async function runAiCompletenessAudit(complaint: Partial<Complaint>): Promise<CompletenessAudit> {
  const res = await fetch('/api/ai/completeness-check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(complaint),
  });
  if (!res.ok) throw new Error('Failed to run AI completeness audit');
  return res.json();
}

export async function runAiRiskTriage(complaint: Partial<Complaint>): Promise<{ severity: 'Critical' | 'Major' | 'Minor'; regulatoryReportingUrgent: boolean; reasoning: string }> {
  const res = await fetch('/api/ai/risk-triage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(complaint),
  });
  if (!res.ok) throw new Error('Failed to run AI risk triage');
  return res.json();
}

export async function runAiDuplicateCheck(complaint: Partial<Complaint>): Promise<DuplicateCheckResult> {
  const res = await fetch('/api/ai/duplicate-check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(complaint),
  });
  if (!res.ok) throw new Error('Failed to run duplicate check');
  return res.json();
}

export async function runAiRcaFishbone(complaint: Partial<Complaint>): Promise<RcaData> {
  const res = await fetch('/api/ai/rca-fishbone', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(complaint),
  });
  if (!res.ok) throw new Error('Failed to generate RCA Fishbone');
  return res.json();
}

export async function runAiCapaGenerate(complaint: Partial<Complaint>, rca?: RcaData): Promise<CapaData> {
  const res = await fetch('/api/ai/capa-generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ complaint, rca }),
  });
  if (!res.ok) throw new Error('Failed to generate CAPA recommendations');
  return res.json();
}

export async function runAiExecutiveSummary(complaint: Complaint): Promise<{ summaryMarkdown: string }> {
  const res = await fetch('/api/ai/executive-summary', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(complaint),
  });
  if (!res.ok) throw new Error('Failed to generate Executive Summary');
  return res.json();
}
