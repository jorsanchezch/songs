const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const BASE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const MAJOR_PREFERS_FLATS = [false, true, false, true, false, true, false, false, true, false, true, false]

/** The chart key moved by semitones, spelled the way the list shows it. */
export function transposedKeyName(key: string, semitones: number): string {
  const match = key.trim().match(/^([A-G])(#|b)?(m)?/)
  const letter = match?.[1]
  if (!letter) return ''
  const base = BASE[letter]
  if (base == null) return ''
  const acc = match?.[2] === '#' ? 1 : match?.[2] === 'b' ? -1 : 0
  const pc = (base + acc + 12) % 12
  const minor = Boolean(match?.[3])
  const next = mod12(pc + semitones)
  const majorPc = mod12(next + (minor ? 3 : 0))
  const name = (MAJOR_PREFERS_FLATS[majorPc] ? FLAT : SHARP)[next] ?? 'C'
  return minor ? `${name}m` : name
}

function mod12(value: number): number {
  return ((value % 12) + 12) % 12
}
