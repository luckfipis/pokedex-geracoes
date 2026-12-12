import { useLayoutEffect } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router'
import { DexPage } from './pages/DexPage'
import { NotFound } from './pages/NotFound'
import { PokemonPage } from './pages/PokemonPage'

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
      <Routes>
        <Route path="/" element={<DexPage />} />
        <Route path="/pokemon/:slug" element={<PokemonPage />} />
        <Route path="*" element={<NotFound title="Página não encontrada" />} />
      </Routes>
    </>
  )
}
