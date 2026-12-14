const KEY = 'pokedex:som'

export function isSoundOn(): boolean {
  try { return localStorage.getItem(KEY) !== 'desligado' } catch { return true }
}

export function saveSound(on: boolean): void {
  try { localStorage.setItem(KEY, on ? 'ligado' : 'desligado') } catch { /* vale só para esta página */ }
}

interface Note { pitch: number; at: number; length: number }

// Melodias próprias, feitas na hora pelo navegador: não há arquivo para baixar.
const TUNES = {
  acerto: { wave: 'square', volume: 0.05, notes: [
    { pitch: 523, at: 0, length: 0.1 }, { pitch: 659, at: 0.1, length: 0.1 }, { pitch: 784, at: 0.2, length: 0.1 },
    { pitch: 1047, at: 0.32, length: 0.14 }, { pitch: 784, at: 0.46, length: 0.09 }, { pitch: 1047, at: 0.56, length: 0.42 },
  ] },
  erro: { wave: 'triangle', volume: 0.14, notes: [{ pitch: 233, at: 0, length: 0.13 }, { pitch: 165, at: 0.14, length: 0.26 }] },
  embaralhar: { wave: 'triangle', volume: 0.05, notes: Array.from({ length: 16 }, (_, i) => ({ pitch: 300 + ((i * 137) % 420), at: i * 0.085, length: 0.05 })) },
  ligado: { wave: 'square', volume: 0.04, notes: [{ pitch: 784, at: 0, length: 0.08 }] },
} satisfies Record<string, { wave: OscillatorType; volume: number; notes: Note[] }>

let context: AudioContext | null = null

export function playTune(name: keyof typeof TUNES): void {
  if (typeof AudioContext === 'undefined') return
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume()
    const { wave, volume, notes } = TUNES[name]
    for (const { pitch, at, length } of notes) {
      const start = context.currentTime + at
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = wave
      oscillator.frequency.setValueAtTime(pitch, start)
      gain.gain.setValueAtTime(volume, start)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + length) // some aos poucos, sem estalo
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(start)
      oscillator.stop(start + length)
    }
  } catch { /* sem áudio o jogo continua igual */ }
}
