// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { lazy, Suspense } from 'react'
import { afterEach, expect, test, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary'

afterEach(() => { cleanup(); vi.restoreAllMocks() })

test('página que não baixa mostra aviso com tentar de novo', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const Broken = lazy(() => Promise.reject(new Error('sem rede')))
  render(<ErrorBoundary><Suspense><Broken /></Suspense></ErrorBoundary>)
  expect(await screen.findByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument()
})
