import type { Spelling } from '@/lib/types'

const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const DEGREE = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7']
const BASE: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
}

const MAJOR_PREFERS_FLATS = [
  false,
  true,
  false,
  true,
  false,
  true,
  false,
  false,
  true,
  false,
  true,
  false,
]

export type ParsedKey = {
  pc: number
  minor: boolean
  valid: boolean
}

export function parseKey(key: string): ParsedKey {
  const match = key.trim().match(/^([A-G])(#|b)?(m)?/)
  if (!match) return { pc: 0, minor: false, valid: false }
  const pc = pitchClass(`${match[1]}${match[2] ?? ''}`)
  if (pc == null) return { pc: 0, minor: false, valid: false }
  return { pc, minor: Boolean(match[3]), valid: true }
}

export function pitchClass(note: string): number | null {
  const match = note.match(/^([A-G])(#|b)?/)
  if (!match || match[1] == null) return null
  const base = BASE[match[1]]
  if (base == null) return null
  const acc = match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0
  return (base + acc + 12) % 12
}

export function prefersFlats(tonic: number, minor: boolean): boolean {
  const majorPc = (tonic + (minor ? 3 : 0)) % 12
  return MAJOR_PREFERS_FLATS[majorPc] ?? false
}

export function spellPitch(pc: number, flats: boolean): string {
  const table = flats ? FLAT : SHARP
  return table[(pc % 12 + 12) % 12] ?? 'C'
}

/** Move a chord symbol by semitones. `flats` follows the destination key. */
export function transposeChordSymbol(raw: string, semitones: number, flats?: boolean): string {
  const steps = mod12(semitones)
  if (steps === 0) return raw.trim()
  const chord = splitChord(raw)
  const rootPc = pitchClass(chord.root)
  if (rootPc == null) return chord.raw
  return letterChord(chord, steps, flats ?? prefersFlats(mod12(rootPc + steps), false))
}

export function transposeKeyName(key: string, semitones: number): string {
  const parsed = parseKey(key)
  if (!parsed.valid) return key.trim() || '—'
  const pc = mod12(parsed.pc + semitones)
  const name = spellPitch(pc, prefersFlats(pc, parsed.minor))
  return parsed.minor ? `${name}m` : name
}

/** Same tonic, the other mode. C becomes Cm; Am becomes A. */
export function parallelKeyName(key: string): string {
  const parsed = parseKey(key)
  if (!parsed.valid) return key.trim()
  const minor = !parsed.minor
  const name = spellPitch(parsed.pc, prefersFlats(parsed.pc, minor))
  return minor ? `${name}m` : name
}

/**
 * Rewrite one chord into the parallel mode of `key`.
 * Scale degrees 3, 6 and 7 move by a semitone; the tonic stays.
 * The chart itself is unchanged — this is only for display.
 */
export function parallelChord(raw: string, key: string): string {
  const parsed = parseKey(key)
  if (!parsed.valid) return raw.trim()
  const chord = splitChord(raw)
  const rootPc = pitchClass(chord.root)
  if (rootPc == null) return chord.raw
  const flats = prefersFlats(parsed.pc, !parsed.minor)
  const newRoot = modeShift(rootPc, parsed.pc, parsed.minor)
  const intervals = qualityIntervals(chord.quality)
  let quality = chord.quality
  if (intervals) {
    const tones = intervals.map((interval) => modeShift(mod12(rootPc + interval), parsed.pc, parsed.minor))
    const relative = tones.map((tone) => mod12(tone - newRoot))
    const matched = qualityByIntervals(relative)
    if (matched != null) quality = matched
  }
  let text = `${spellPitch(newRoot, flats)}${quality}`
  if (chord.bass) {
    const bassPc = pitchClass(chord.bass)
    text +=
      bassPc == null
        ? `/${chord.bass}${chord.bassQuality}`
        : `/${spellPitch(modeShift(bassPc, parsed.pc, parsed.minor), flats)}${chord.bassQuality}`
  }
  return text
}

/** Letters, degrees, and transpose, after an optional parallel-mode rewrite. */
export function displayChord(
  raw: string,
  writtenKey: string,
  parallel: boolean,
  semitones: number,
  spelling: Spelling,
  slashAsDegree = false,
): string {
  const key = parallel ? parallelKeyName(writtenKey) : writtenKey
  const symbol = parallel ? parallelChord(raw, writtenKey) : raw
  return formatChord(symbol, key, semitones, spelling, slashAsDegree)
}

export function displayKeyName(writtenKey: string, parallel: boolean, semitones: number): string {
  return transposeKeyName(parallel ? parallelKeyName(writtenKey) : writtenKey, semitones)
}

/** Major → minor lowers 3, 6 and 7. Minor → major raises b3, b6 and b7. */
function modeShift(pc: number, tonic: number, fromMinor: boolean): number {
  const rel = mod12(pc - tonic)
  if (fromMinor) {
    if (rel === 3 || rel === 8 || rel === 10) return mod12(pc + 1)
    return pc
  }
  if (rel === 4 || rel === 9 || rel === 11) return mod12(pc - 1)
  return pc
}

const QUALITY_INTERVALS: Record<string, number[]> = {
  '': [0, 4, 7],
  m: [0, 3, 7],
  '7': [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  m7b5: [0, 3, 6, 10],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  sus4: [0, 5, 7],
  sus2: [0, 2, 7],
  '5': [0, 7],
  '6': [0, 4, 7, 9],
  m6: [0, 3, 7, 9],
  add9: [0, 2, 4, 7],
  madd9: [0, 2, 3, 7],
  '9': [0, 2, 4, 7, 10],
  maj9: [0, 2, 4, 7, 11],
  m9: [0, 2, 3, 7, 10],
  '7sus4': [0, 5, 7, 10],
  m11: [0, 3, 5, 7, 10],
}

const INTERVAL_QUALITY = new Map<string, string>(
  Object.entries(QUALITY_INTERVALS).map(([quality, intervals]) => [intervalKey(intervals), quality]),
)

function intervalKey(intervals: number[]): string {
  return [...intervals].sort((a, b) => a - b).join(',')
}

function qualityByIntervals(intervals: number[]): string | null {
  return INTERVAL_QUALITY.get(intervalKey(intervals)) ?? null
}

function qualityIntervals(quality: string): number[] | null {
  const name = canonicalQuality(quality)
  if (name == null) return null
  return QUALITY_INTERVALS[name] ?? null
}

function canonicalQuality(quality: string): string | null {
  if (quality === '' || quality === 'maj') return ''
  if (quality === 'm' || quality === 'min') return 'm'
  if (quality === '7') return '7'
  if (quality === '7M' || quality === 'maj7' || quality === 'M7') return 'maj7'
  if (quality === 'm7') return 'm7'
  if (quality === 'm7b5' || quality === 'ø' || quality === 'm7(b5)') return 'm7b5'
  if (quality === 'dim' || quality === '°') return 'dim'
  if (quality === 'aug' || quality === '+') return 'aug'
  if (quality === '4' || quality === 'sus4') return 'sus4'
  if (quality === '2' || quality === 'sus2') return 'sus2'
  if (quality === '5') return '5'
  if (quality === '6') return '6'
  if (quality === 'm6') return 'm6'
  if (quality === 'add9') return 'add9'
  if (quality === 'madd9' || quality === 'm(add9)') return 'madd9'
  if (quality === '9' || quality === '7(9)') return '9'
  if (quality === '7M(9)' || quality === 'maj9') return 'maj9'
  if (quality === 'm9') return 'm9'
  if (quality === '7sus4') return '7sus4'
  if (quality === 'm7(11)' || quality === 'm11') return 'm11'
  return null
}

type SplitChord = {
  raw: string
  root: string
  quality: string
  bass?: string
  bassQuality: string
}

function splitChord(raw: string): SplitChord {
  const trimmed = raw.trim()
  const match = trimmed.match(
    /^([A-G](?:#|b)?)([^/]*)(?:\/([A-G](?:#|b)?)([^/]*))?$/,
  )
  if (!match) {
    return { raw: trimmed, root: trimmed, quality: '', bassQuality: '' }
  }
  return {
    raw: trimmed,
    root: match[1] ?? trimmed,
    quality: match[2] ?? '',
    bass: match[3],
    bassQuality: match[4] ?? '',
  }
}

function degreeQuality(quality: string): string {
  if (quality === '4') return 'sus4'
  if (quality === '7M(9)') return 'maj9'
  if (quality === '7M') return 'maj7'
  if (quality === 'm7(11)') return 'm11'
  return quality
}

function withDigitQuality(degree: string, quality: string): string {
  if (/^\d/.test(quality)) return `${degree}(${quality})`
  return `${degree}${quality}`
}

export function formatChord(
  raw: string,
  key: string,
  semitones: number,
  spelling: Spelling,
  slashAsDegree = false,
): string {
  const parsed = parseKey(key)
  const tonic = mod12(parsed.pc + semitones)
  const flats = prefersFlats(tonic, parsed.minor)
  const chord = splitChord(raw)
  const rootPc = pitchClass(chord.root)
  if (rootPc == null) return chord.raw

  // Guitar Solo grado hides the slash bass. Spelling still writes letters or degrees.
  if (slashAsDegree && chord.bass) {
    chord.bass = undefined
    chord.bassQuality = ''
  }

  const letters = letterChord(chord, semitones, flats)
  if (spelling === 'letters') return letters
  if (spelling === 'degrees') return degreeChord(chord, parsed.pc)

  const bassPc = chord.bass ? pitchClass(chord.bass) : null
  const prefix =
    bassPc == null
      ? (DEGREE[mod12(rootPc - parsed.pc)] ?? '1')
      : `${DEGREE[mod12(rootPc - parsed.pc)] ?? '1'}/${DEGREE[mod12(bassPc - parsed.pc)] ?? '1'}`
  return `${prefix}(${letters})`
}

function letterChord(chord: SplitChord, semitones: number, flats: boolean): string {
  const rootPc = pitchClass(chord.root)
  if (rootPc == null) return chord.raw
  const root = spellPitch(mod12(rootPc + semitones), flats)
  let text = `${root}${chord.quality}`
  if (chord.bass) {
    const bassPc = pitchClass(chord.bass)
    text +=
      bassPc == null
        ? `/${chord.bass}`
        : `/${spellPitch(mod12(bassPc + semitones), flats)}${chord.bassQuality}`
  }
  return text
}

function degreeChord(chord: SplitChord, tonic: number): string {
  const rootPc = pitchClass(chord.root)
  if (rootPc == null) return chord.raw
  const number = DEGREE[mod12(rootPc - tonic)] ?? '1'
  let text = withDigitQuality(number, degreeQuality(chord.quality))
  if (chord.bass) {
    const bassPc = pitchClass(chord.bass)
    text +=
      bassPc == null
        ? `/${chord.bass}`
        : `/${withDigitQuality(DEGREE[mod12(bassPc - tonic)] ?? '1', chord.bassQuality)}`
  }
  return text
}

function mod12(value: number): number {
  return ((value % 12) + 12) % 12
}
