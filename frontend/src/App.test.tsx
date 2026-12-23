import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'
import { api } from './api'
import { mockDetail } from './mock-data'

function mount(path = '/incidents') {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
}
afterEach(cleanup)

describe('NightWatch dashboard', () => {
  it('loads and filters incident records', async () => {
    mount()
    expect(screen.getByRole('status')).toHaveTextContent('Loading operational data')
    expect(await screen.findByText('payments-api')).toBeInTheDocument()
    fireEvent.change(screen.getByRole('textbox', { name: 'Search incidents' }), { target: { value: 'catalog-api' } })
    expect(screen.getByText('catalog-api')).toBeInTheDocument()
    expect(screen.queryByText('payments-api')).not.toBeInTheDocument()
  })

  it('shows advisory report, exact proposal payload, and safe disabled approval in mock mode', async () => {
    mount('/incidents/inc_01')
    expect(await screen.findByText('The recent deployment may have contributed to connection pool exhaustion.')).toBeInTheDocument()
    expect(screen.getByText(/sha256:demo-proposal-digest-v2/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Approve proposal' }))
    const approval = screen.getByRole('dialog', { name: 'Approve this proposal?' })
    expect(approval).toHaveTextContent('Exact parameters')
    expect(approval).toHaveTextContent('Expected effect and risk')
    expect(approval).toHaveTextContent('Expires')
    const closeButton = screen.getByRole('button', { name: 'Close dialog' })
    expect(closeButton).toHaveFocus()
    fireEvent.keyDown(screen.getByRole('button', { name: 'Confirm approval' }), { key: 'Tab' })
    expect(closeButton).toHaveFocus()
    fireEvent.keyDown(closeButton, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Approve proposal' }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirm approval' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Approval is disabled in mock mode')
    expect(screen.getByText(/Simulation does not prove provider permissions/)).toBeInTheDocument()
  })

  it('opens other incident links and displays verification details when present', async () => {
    mount('/incidents/inc_02')
    expect(await screen.findByRole('heading', { name: 'checkout-worker' })).toBeInTheDocument()
    expect(screen.getByText('No execution has been recorded for this incident.')).toBeInTheDocument()
    cleanup()
    mount('/incidents/inc_03')
    expect(await screen.findByRole('heading', { name: 'identity-edge' })).toBeInTheDocument()
    expect(await screen.findByText('Awaiting a fresh monitoring window.')).toBeInTheDocument()
    expect(screen.getByText('Inconclusive')).toBeInTheDocument()
  })

  it('shows contract scope and blocks mock revocation', async () => {
    mount('/automation')
    expect(await screen.findByText('sig_payment_pool_exhaustion')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Revoke contract' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: /Propose contract/ }))
    expect(screen.getByRole('dialog', { name: 'Propose automation contract' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Submit for approval' })).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Failure signature'), { target: { value: 'sig_example' } })
    fireEvent.change(screen.getByLabelText('Account scope'), { target: { value: 'acct_alias' } })
    fireEvent.change(screen.getByLabelText('Resource ID'), { target: { value: 'payments' } })
    fireEvent.change(screen.getByLabelText('Registered action ID'), { target: { value: 'registered.action' } })
    fireEvent.change(screen.getByLabelText('Parameter constraints (JSON object)'), { target: { value: '[]' } })
    fireEvent.change(screen.getByLabelText('Expires at'), { target: { value: '2030-01-01T00:00' } })
    fireEvent.submit(screen.getByRole('dialog', { name: 'Propose automation contract' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Parameter constraints must be a JSON object')
  })

  it('loads audit events and supports actor filtering', async () => {
    mount('/audit')
    expect(await screen.findByText('Incident Detected')).toBeInTheDocument()
    fireEvent.change(screen.getByRole('combobox', { name: 'Filter by actor' }), { target: { value: 'MODEL' } })
    await waitFor(() => expect(screen.queryByText('Approval Recorded')).not.toBeInTheDocument())
    expect(screen.getByText('Investigation Completed')).toBeInTheDocument()
  })

  it('refuses mock approval requests without contacting an API', async () => {
    await expect(api.decide(mockDetail.proposal!, { decision: 'APPROVE' })).rejects.toMatchObject({ code: 'POLICY_DENIED', status: 403 })
  })
})
