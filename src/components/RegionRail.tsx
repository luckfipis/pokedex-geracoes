import { REGIONS } from '../lib/regions'
import { DeviceIcon } from './device/DeviceIcon'

/** Atalhos da lista: um aparelho por região. */
export function RegionRail() {
  const jump = (generation: number) => {
    const heading = document.getElementById(`regiao-${generation}`)
    heading?.closest('section')?.scrollIntoView()
    heading?.focus({ preventScroll: true })
  }
  return (
    <div className="region-rail" role="group" aria-label="Ir para uma região">
      {REGIONS.map((r) => (
        <button key={r.generation} type="button" aria-label={`Ir para ${r.name}`} onClick={() => jump(r.generation)}>
          <DeviceIcon generation={r.generation} /><span>{r.name}</span>
        </button>
      ))}
    </div>
  )
}
