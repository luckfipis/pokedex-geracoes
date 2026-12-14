// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { clearDataCache } from './data/load'
import { Site } from './Site'

const BASE = '/pokedex-geracoes/'

beforeEach(() => {
  localStorage.clear()
  window.scrollTo = vi.fn() as typeof window.scrollTo
  vi.stubEnv('BASE_URL', BASE)
  vi.stubGlobal('fetch', async (url: string) =>
    url.startsWith(BASE) ? new Response(readFileSync(`public/${url.slice(BASE.length)}`, 'utf8')) : new Response('', { status: 404 }))
})
afterEach(() => { cleanup(); clearDataCache(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); window.history.replaceState(null, '', '/') })

test('funciona em uma subpasta, como no GitHub Pages', async () => {
  const user = userEvent.setup()
  window.history.replaceState(null, '', `${BASE}pokemon/pikachu`)
  render(<Site />)
  expect(await screen.findByRole('heading', { level: 1, name: 'Pikachu' })).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Próximo: Raichu' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Raichu' })).toBeInTheDocument()
  expect(window.location.pathname).toBe(`${BASE}pokemon/raichu`)
  await user.click(screen.getByRole('link', { name: 'Menu' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Por onde começar?' })).toBeInTheDocument()
})
