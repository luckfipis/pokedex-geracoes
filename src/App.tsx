import { lazy, Suspense, useEffect, useLayoutEffect } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Footer } from './components/Footer'
import { SiteNav } from './components/SiteNav'
import { loadDescriptions, loadDex, loadMeta } from './data/load'
import { MenuPage } from './pages/MenuPage'
import { NotFound } from './pages/NotFound'

/** Pede os dados junto com o código da página. Se falhar, a própria página avisa e tenta de novo. */
const early = (...loads: (() => Promise<unknown>)[]) => loads.forEach((load) => void load().catch(() => {}))

// Cada página baixa só o próprio código.
const pages = {
  dex: () => { early(loadDex); return import('./pages/DexPage') },
  pokemon: () => { early(loadDex, loadDescriptions); return import('./pages/PokemonPage') },
  game: () => { early(loadDex); return import('./pages/GamePage') },
  team: () => { early(loadMeta, loadDex); return import('./pages/TeamPage') },
}
const DexPage = lazy(() => pages.dex().then((m) => ({ default: m.DexPage })))
const PokemonPage = lazy(() => pages.pokemon().then((m) => ({ default: m.PokemonPage })))
const GamePage = lazy(() => pages.game().then((m) => ({ default: m.GamePage })))
const TeamPage = lazy(() => pages.team().then((m) => ({ default: m.TeamPage })))

/** Adianta as outras páginas depois que a primeira já abriu. */
function usePreloadPages() {
  useEffect(() => {
    const timer = setTimeout(() => Object.values(pages).forEach((load) => load().catch(() => {})), 2500)
    return () => clearTimeout(timer)
  }, [])
}

/** Página nova começa no topo; o botão voltar do navegador mantém a posição. */
function ScrollToTop() {
  const { pathname } = useLocation()
  const type = useNavigationType()
  useLayoutEffect(() => { if (type === 'PUSH') window.scrollTo(0, 0) }, [pathname, type])
  return null
}

export default function App() {
  usePreloadPages()
  return (
    <>
      <ScrollToTop />
      <SiteNav />
      <ErrorBoundary>
        <Suspense fallback={<main className="page-wait" />}>
          <Routes>
            <Route path="/" element={<MenuPage />} />
            <Route path="/pokedex" element={<DexPage />} />
            <Route path="/pokemon/:slug" element={<PokemonPage />} />
            <Route path="/jogo" element={<Navigate to="/jogo/classico" replace />} />
            <Route path="/jogo/:modo" element={<GamePage />} />
            <Route path="/times" element={<TeamPage />} />
            <Route path="*" element={<NotFound title="Página não encontrada" />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
      <Footer />
    </>
  )
}
