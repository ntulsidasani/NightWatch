import { mockAudit, mockContracts, mockDetail, mockIncidents } from './mock-data'
import type { ApprovalInput, AuditEvent, Contract, ContractProposalInput, Incident, IncidentDetail, Proposal } from './types'

const base = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
export const dataMode = import.meta.env.VITE_API_MODE === 'api' ? 'api' : 'mock'

export class ApiError extends Error {
  constructor(message: string, readonly code = 'INTERNAL_ERROR', readonly status?: number, readonly requestId?: string) { super(message); this.name = 'ApiError' }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${base}/api/v1${path}`, { ...init, headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}), ...init?.headers } })
  } catch { throw new ApiError('The NightWatch API could not be reached.', 'PROVIDER_UNAVAILABLE') }
  const payload = await response.json().catch(() => null) as { error?: { code?: string; message?: string; request_id?: string } } | null
  if (!response.ok) throw new ApiError(payload?.error?.message || `Request failed (${response.status}).`, payload?.error?.code || 'INTERNAL_ERROR', response.status, payload?.error?.request_id)
  return payload as T
}
const pause = () => new Promise(resolve => setTimeout(resolve, 180))

export const api = {
  async incidents(): Promise<Incident[]> { if (dataMode === 'mock') { await pause(); return mockIncidents }; return (await request<{ items: Incident[] }>('/incidents')).items },
  async incident(id: string): Promise<IncidentDetail> { if (dataMode === 'mock') { await pause(); if (id === mockDetail.incident.incident_id) return mockDetail; const incident = mockIncidents.find(item => item.incident_id === id); if (!incident) throw new ApiError('Incident is not present in the local scenario.', 'NOT_FOUND', 404); return { incident, timeline: [], evidence: [], executions: [], ...(incident.status === 'VERIFYING' ? { verification: { verification_id: 'ver_02', execution_id: 'exe_02', incident_id: incident.incident_id, status: 'INCONCLUSIVE' as const, checked_at: incident.updated_at, checks: [{ name: 'Authentication error rate', status: 'PENDING', evidence_refs: [] }], attempt: 1, deadline: new Date(Date.now() + 5 * 60_000).toISOString(), summary: 'Awaiting a fresh monitoring window.', escalation_required: false } } : {}) } }; return request<IncidentDetail>(`/incidents/${encodeURIComponent(id)}`) },
  async contracts(): Promise<Contract[]> { if (dataMode === 'mock') { await pause(); return mockContracts }; return (await request<{ items: Contract[] }>('/automation/contracts')).items },
  async proposeContract(input: ContractProposalInput): Promise<Contract> { if (dataMode === 'mock') { await pause(); throw new ApiError('Contract proposals require an authenticated API; no local authorization was created.', 'POLICY_DENIED', 403) }; return request<Contract>('/automation/contracts/propose', { method: 'POST', body: JSON.stringify(input) }) },
  async revokeContract(id: string, version: number): Promise<void> { if (dataMode === 'mock') { await pause(); throw new ApiError(`Contract ${id} is display-only in mock mode.`, 'POLICY_DENIED', 403) }; await request(`/automation/contracts/${encodeURIComponent(id)}/revoke`, { method: 'POST', body: JSON.stringify({ version }) }) },
  async audit(): Promise<AuditEvent[]> { if (dataMode === 'mock') { await pause(); return mockAudit }; return (await request<{ items: AuditEvent[] }>('/audit')).items },
  async decide(proposal: Proposal, input: ApprovalInput): Promise<void> { if (dataMode === 'mock') { await pause(); throw new ApiError('Approval is disabled in mock mode; no infrastructure action was performed.', 'POLICY_DENIED', 403) }; await request(`/remediation/proposals/${encodeURIComponent(proposal.proposal_id)}/${input.decision === 'APPROVE' ? 'approve' : 'reject'}`, { method: 'POST', body: JSON.stringify({ schema_version: '1.0', decision: input.decision, proposal_version: proposal.proposal_version, parameter_digest: proposal.parameter_digest, comment: input.comment }) }) },
}
