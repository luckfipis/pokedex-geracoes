import '@fontsource/dela-gothic-one/latin-400.css'
import '@fontsource/dela-gothic-one/latin-ext-400.css'
import '@fontsource/dotgothic16/latin-400.css'
import '@fontsource/dotgothic16/latin-ext-400.css'
import '@fontsource/zen-maru-gothic/latin-500.css'
import '@fontsource/zen-maru-gothic/latin-700.css'
import '@fontsource/zen-maru-gothic/latin-900.css'
import './styles/main.css'
import './styles/devices.css'
import './styles/finish.css'
import './styles/mobile.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Site } from './Site'

createRoot(document.getElementById('root')!).render(
  <StrictMode><Site /></StrictMode>,
)
