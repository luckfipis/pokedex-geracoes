export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div className="notice" role="alert">
      <h1>Não foi possível carregar {what}</h1>
      <p>Confira sua conexão e tente outra vez.</p>
      <button className="button" onClick={onRetry}>Tentar de novo</button>
    </div>
  )
}

export function Loading({ what }: { what: string }) {
  return <p className="notice" role="status">Carregando {what}…</p>
}
