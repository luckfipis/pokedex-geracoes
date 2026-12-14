import { useLayoutEffect } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router'
import { Footer } from './components/Footer'
import { SiteNav } from './components/SiteNav'
import { DexPage } from './pages/DexPage'
import { GamePage } from './pages/GamePage'
import { MenuPage } from './pages/MenuPage'
import { NotFound } from './pages/NotFound'
import { PokemonPage } from './pages/PokemonPage'
import { TeamPage } from './pages/TeamPage'

/** Página nova começa no topo; o botão voltar do navegador mantém a posição. */
function ScrollToTop() {
  const { pathname } = useLocation()
  const type = useNavigationType()
  useLayoutEffect(() => { if (type === 'PUSH') window.scrollTo(0, 0) }, [pathname, type])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <SiteNav />
      <Routes>
        <Route path="/" element={<MenuPage />} />
        <Route path="/pokedex" element={<DexPage />} />
        <Route path="/pokemon/:slug" element={<PokemonPage />} />
        <Route path="/jogo" element={<Navigate to="/jogo/classico" replace />} />
        <Route path="/jogo/:modo" element={<GamePage />} />
        <Route path="/times" element={<TeamPage />} />
        <Route path="*" element={<NotFound title="Página não encontrada" />} />
      </Routes>
      <Footer />
    </>
  )
}
