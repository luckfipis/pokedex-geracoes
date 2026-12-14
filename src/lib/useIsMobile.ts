import { useSyncExternalStore } from 'react'

const QUERY = '(max-width: 760px)'
const supported = () => typeof matchMedia === 'function'

const subscribe = (onChange: () => void) => {
  if (!supported()) return () => {}
  const media = matchMedia(QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/** Tela de celular: troca a estrutura das páginas, não só o tamanho. */
export const useIsMobile = () => useSyncExternalStore(subscribe, () => supported() && matchMedia(QUERY).matches)
