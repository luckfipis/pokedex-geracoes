import { BrowserRouter } from 'react-router'
import App from './App'

export function Site() {
  // Sem transição, o campo de busca (que vive no endereço) não perde letras enquanto a lista é desenhada.
  return <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')} useTransitions={false}><App /></BrowserRouter>
}
