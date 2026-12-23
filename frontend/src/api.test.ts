import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockDetail } from './mock-data'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.resetModules()
})

async function apiMode() {
  vi.stubEnv('VITE_API_MODE', 'api')
  vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test')
  vi.resetModules()
  return import('./api')
}

describe('remote API adapter', () => {
  it('binds an approval request to the displayed proposal version and digest', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)
    const { api } = await apiMode()

    await api.decide(mockDetail.proposal!, { decision: 'APPROVE', comment: 'Reviewed exact scope.' })

    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://api.example.test/api/v1/remediation/proposals/prop_01/approve')
    expect(JSON.parse(String(init.body))).toEqual({
      schema_version: '1.0', decision: 'APPROVE', proposal_version: 2,
      parameter_digest: 'sha256:demo-proposal-digest-v2', comment: 'Reviewed exact scope.',
    })
    expect(String(init.body)).not.toContain('approver_id')
  })

  it('preserves documented API error code and request ID', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: { code: 'CONFLICT', message: 'Proposal version changed.', request_id: 'req_test', retryable: false } }), { status: 409, headers: { 'Content-Type': 'application/json' } }))
    vi.stubGlobal('fetch', fetchMock)
    const { api } = await apiMode()

    await expect(api.incidents()).rejects.toMatchObject({ code: 'CONFLICT', status: 409, requestId: 'req_test', message: 'Proposal version changed.' })
  })

  it('sends a pending contract proposal with schema version and no actor identity', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ schema_version: '1.0', contract_id: 'aut_10', status: 'PENDING_APPROVAL' }), { status: 201, headers: { 'Content-Type': 'application/json' } }))
    vi.stubGlobal('fetch', fetchMock)
    const { api } = await apiMode()

    const result = await api.proposeContract({ schema_version: '1.0', failure_signature: 'sig_known', account_scope: 'acct_alias', resource_scope: [{ provider: 'aws', account_ref: 'acct_alias', region: 'us-east-1', type: 'service', id: 'payments' }], action_id: 'registered.action', parameter_constraints: {}, preconditions: ['service is unhealthy'], starts_at: '2026-12-23T00:00:00Z', expires_at: '2026-12-24T00:00:00Z', max_uses: 1 })

    expect(result.contract_id).toBe('aut_10')
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    const payload = JSON.parse(String(init.body))
    expect(payload.schema_version).toBe('1.0')
    expect(payload.status).toBeUndefined()
    expect(payload.created_by).toBeUndefined()
  })
})
