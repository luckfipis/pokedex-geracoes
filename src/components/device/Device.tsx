import { useRef, useState, type ComponentType, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import type { Pokemon } from '../../data/types'
import { dexNumber } from '../../lib/dexNumber'
import { cryUrl, eraImage, type Look } from '../../lib/era'
import { REGIONS } from '../../lib/regions'
import { TypeBadge } from '../TypeBadge'
import { Alola } from './Alola'
import { Galar } from './Galar'
import { Hoenn } from './Hoenn'
import { Johto } from './Johto'
import { Kalos } from './Kalos'
import { Kanto } from './Kanto'
import { Paldea } from './Paldea'
import { Sinnoh } from './Sinnoh'
import { Unova } from './Unova'

/** As peças que toda carcaça recebe. Cada região decide onde encaixar. */
export interface ShellProps {
  screen: ReactNode
  title: ReactNode
  types: ReactNode
  description: ReactNode
  previous: ReactNode
  next: ReactNode
  sound: ReactNode
  imageSwitch: ReactNode
  status: ReactNode
}

const SHELLS: Record<number, { name: string; Shell: ComponentType<ShellProps> }> = {
  1: { name: 'kanto', Shell: Kanto },
  2: { name: 'johto', Shell: Johto },
  3: { name: 'hoenn', Shell: Hoenn },
  4: { name: 'sinnoh', Shell: Sinnoh },
  5: { name: 'unova', Shell: Unova },
  6: { name: 'kalos', Shell: Kalos },
  7: { name: 'alola', Shell: Alola },
  8: { name: 'galar', Shell: Galar },
  9: { name: 'paldea', Shell: Paldea },
}

const IMAGE_KEY = 'pokedex:imagem'

function readImageStyle(): Look {
  try { return localStorage.getItem(IMAGE_KEY) === 'atual' ? 'atual' : 'epoca' } catch { return 'epoca' }
}

interface Props { pokemon: Pokemon; previous?: Pokemon; next?: Pokemon; boot: boolean; description: ReactNode }

export function Device({ pokemon, previous, next, boot, description }: Props) {
  const { name, Shell } = SHELLS[pokemon.generation]
  const { state } = useLocation()
  const [animated] = useState(boot)
  const [style, setStyle] = useState(readImageStyle)
  const [failed, setFailed] = useState(false)
  const [soundFailed, setSoundFailed] = useState(false)
  const cry = useRef<HTMLAudioElement | null>(null)

  const choose = (value: Look) => {
    setStyle(value)
    setFailed(false)
    void playCry(value)
    try { localStorage.setItem(IMAGE_KEY, value) } catch { /* vale só para esta página */ }
  }

  const playCry = async (look: Look) => {
    cry.current?.pause()
    const audio = new Audio(cryUrl(pokemon, look))
    audio.volume = 0.4
    cry.current = audio
    try {
      await audio.play()
      setSoundFailed(false)
    } catch (error) {
      // Apertar de novo interrompe o som anterior, o que não é uma falha.
      if ((error as Error).name !== 'AbortError') setSoundFailed(true)
    }
  }

  const arrow = (label: string, target?: Pokemon) => target
    ? <Link className={`arrow arrow-${label === 'Anterior' ? 'left' : 'right'}`} to={`/pokemon/${target.slug}`} state={state} aria-label={`${label}: ${target.name}`} />
    : <span className={`arrow arrow-off arrow-${label === 'Anterior' ? 'left' : 'right'}`} aria-hidden="true" />

  return (
    <section className={`device device-${name}`} aria-label={`Pokédex de ${REGIONS[pokemon.generation - 1].name}`} data-boot={animated ? 'on' : 'off'}>
      <Shell
        screen={failed ? (
          <div className="device-failed" role="alert">
            <p>A imagem não carregou.</p>
            <button type="button" onClick={() => setFailed(false)}>Tentar de novo</button>
          </div>
        ) : (
          <img key={style} className={`device-image image-${style}`} src={style === 'epoca' ? eraImage(pokemon) : pokemon.image}
            alt={pokemon.name} onError={() => setFailed(true)} />
        )}
        title={<><p className="device-number">{dexNumber(pokemon.id)}</p><h1 className={pokemon.name.length > 10 ? 'long' : undefined}>{pokemon.name}</h1></>}
        types={<ul className="device-types" aria-label="Tipos">{pokemon.types.map((t) => <li key={t}><TypeBadge type={t} /></li>)}</ul>}
        description={<div className="device-description">{description}</div>}
        previous={arrow('Anterior', previous)}
        next={arrow('Próximo', next)}
        sound={<button type="button" className="sound" onClick={() => playCry(style)}>Som</button>}
        imageSwitch={(
          <div className="image-switch" role="group" aria-label="Imagem">
            <button type="button" aria-pressed={style === 'epoca'} onClick={() => choose('epoca')}>Época</button>
            <button type="button" aria-pressed={style === 'atual'} onClick={() => choose('atual')}>Atual</button>
          </div>
        )}
        status={<p className="device-status" role="status">{soundFailed && 'O som não tocou'}</p>}
      />
    </section>
  )
}
