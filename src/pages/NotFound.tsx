import { Link } from 'react-router'
import { useTitle } from '../lib/useTitle'

export function NotFound({ title }: { title: string }) {
  useTitle(title)
  return (
    <main className="notice">
      <h1>{title}</h1>
      <p>O endereço pode estar errado. Procure pelo nome na Pokédex.</p>
      <Link className="button" to="/pokedex">Abrir a Pokédex</Link>
    </main>
  )
}
