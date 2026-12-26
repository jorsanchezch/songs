/**
 * One-shot import: Planning Center songs scheduled in the last 3 years.
 * Reads the Songs CSV from Downloads, writes missing .cho charts, and
 * emits Worker upsert + relevancy maps. Does not copy the CSV into git.
 */
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chartToCho } from '../src/lib/importChart.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const csvPath =
  process.env.PCO_SONGS_CSV ??
  '/Users/jsanchez/Downloads/Planning Center Services - Songs Export 2026-12-19.csv'
const chartsDir = path.join(root, 'public', 'songs', 'charts')
const asOf = '2026-12-19'
const cutoff = '2023-12-19'
const sourceLabel = 'Planning Center Services Songs Export 2026-12-19'

type CsvRow = Record<string, string>

type CatalogSong = { id: string; title: string; artist: string }

type PcoSong = {
  id: string
  title: string
  last: string
  artist: string
  key: string
  bpm: string
  chart: string
  arrangement: string
}

const ALIASES: Record<string, string> = {
  'dame a cristo give me jesus': 'authored/dame-a-cristo',
  'dame a cristo': 'authored/dame-a-cristo',
  'nothing else nada mas': 'charts/Nada Más (Nothing Else) - Cody Carnes',
  'nada mas nothing else': 'charts/Nada Más (Nothing Else) - Cody Carnes',
  'ven descansa upperr': 'charts/Ven Descanza - UPPERROOM',
  'ven descansa': 'charts/Ven Descanza - UPPERROOM',
  'make room espacio te hare': 'charts/Espacio Te Haré (Make Room) - Meredith Andrews',
  'herrmoso dios most beautiful': 'charts/Hermoso Dios - Lucas Conslie',
  'hermoso dios most beautiful': 'charts/Hermoso Dios - Lucas Conslie',
  'hoy te rindo mi ser': 'charts/Este es mi deseo - Claudio Freidzon',
  'glorioso dia': 'authored/glorioso-dia',
  'living hope': 'authored/living-hope',
  'raise a hallelujah': 'authored/raise-a-hallelujah',
  'digno es el senor': 'authored/digno-es-el-senor',
  'siempre me sostienes': 'charts/Siempre me sostiene - Gateway Worship',
  'siempre me sostiene': 'charts/Siempre me sostiene - Gateway Worship',
  'holy spirit santo espiritu': 'charts/Holy Spirit - Kari Jobe',
  'en el nombre de jesus': 'charts/El Nombre de Jesús - Elevation Worship',
  'el nombre de jesus': 'charts/El Nombre de Jesús - Elevation Worship',
  'cuan grande es dios': 'charts/Cuán Grande Es Dios - En Espiritu Y En Verdad',
  'nuestro dios': 'charts/Nuestro Dios - Chris Tomlin',
  'our god nuestro dios': 'charts/Nuestro Dios - Chris Tomlin',
  'noche de paz santa la noche': 'charts/Noche de Paz - Tradicional',
  'o holy night santa la noche hillsong': 'charts/Santa la Noche - Tradicional',
  'eres mi respirar': 'charts/Tu Eres Mi Respirar - Ingrid Rosario',
  'el es digno is he worthy': 'charts/Is He Worthy - Chris Tomlin',
  'cordero y leon the lion and the lamb': 'charts/Cordero y León - TWICE',
  'no mas esclavos no longer slaves': 'charts/Ya No Soy Esclavo - Julio Melgar',
  'take it all': 'charts/Tómalo - Hillsong UNITED',
  'tomalo': 'charts/Tómalo - Hillsong UNITED',
}

const GENERIC_ARRANGEMENT =
  /^(default arrangement|general|juan|bilingue|bilingual|blingue|espanol juan|coro y verso|default.*)$/i

const SECTION =
  /^(intro|verso|verse|coro|chorus|refr[aá]n|puente|bridge|pre[- ]?coro|pre[- ]?chorus|pre[- ]?estribillo|instrumental|interludio|interlude|solo|final|outro|tag|vamp|coda|salida|introducci[oó]n|primera parte|segunda parte)\b/i

const FALLBACKS: Record<
  string,
  { title: string; artist: string; key: string; source: string; composer?: string; bpm?: string; comment?: string; body: string }
> = {
  'hay poder': {
    title: 'Hay Poder',
    artist: 'Generación 12',
    key: 'G',
    source: 'https://www.cifraclub.com/generacion-12/hay-poder/',
    composer: 'Lorena Castellanos, Johan Manjarres, Anthony Catacoli',
    bpm: '68',
    comment: 'Cifra Club en formas de G, tono real B con capo 4. El export no traía cifra.',
    body: `[Intro]
[Em] [G] [C]

{start_of_verse}
[Em]              [C]
Soy redimido y mis pecados
[G]            [D]
Tú llevaste en esa cruz
[Em]            [C]
Hoy nos postramos ante el cordero
[G]            [D]
Que nos salvó, nos santificó
{end_of_verse}

{start_of_chorus}
[C]         [Am]
Hay poder, hay poder
[G]
En tu sangre Jesús
[D]              [C]
Las cadenas rotas son y la enfermedad llevó
[Am]
Hay poder, hay poder
[G]
En tu sangre Jesús
[D]              [C]
Todo ciego verá y todos confesarán
{end_of_chorus}

{start_of_interlude}
[Am] [G] [Em] [D]
{end_of_interlude}

{start_of_bridge}
[Am]    [G]     [Em]  [D]
Mi Cristo, Cordero, tu sangre me salvó
{end_of_bridge}`,
  },
  resucito: {
    title: 'Resucitó',
    artist: 'Gateway Worship Español',
    key: 'C',
    source: 'https://www.cifraclub.com/gateway-worship-espanol/resucito-part-josh-morales-y-miel-san-marcos/',
    composer: 'Josh Morales, Becky Collazos, Zac Rowe',
    bpm: '127',
    comment: 'Cifra Club publica tono A en la ficha, con acordes en C. El export no traía cifra.',
    body: `{start_of_intro}
[C] [Dm] [F] [C]
{end_of_intro}

{start_of_verse}
[C]
Herido fue por mi dolor
[Dm]
Mis culpas todas Él pagó
[F]              [C]
Mi pecado Él borró en la cruz
{end_of_verse}

{start_of_verse}
[C]
Él cargó todo temor
[Dm]
Sufrió por darme sanidad
[F]              [C]
Mi vergüenza en la tumba sepultó
{end_of_verse}

{start_of_prechorus}
[Dm]        [Em]  [F]
Pero al tercer día
[Am]           [G]
La piedra fue movida
{end_of_prechorus}

{start_of_chorus}
[C]         [Dm]
Resucitó, resucitó
[F]
La tumba vacía ahora está
[C]
Resucitó
[C]            [Dm]
Se levantó, se levantó
[F]
Con gloria y poder Él vivo está
[C]
Resucitó
{end_of_chorus}

{start_of_bridge}
[F]     [C/E]  [Am]  [G]
Él reina por siempre
Él reina mi Cristo
Reina
Aleluya, aleluya
{end_of_bridge}`,
  },
  'take it all': {
    title: 'Tómalo',
    artist: 'Hillsong UNITED',
    key: 'B',
    source: 'https://www.cifraclub.com/hillsong-united/tomalo/',
    composer: 'Matt Crocker, Scott Ligertwood',
    bpm: '150',
    comment: 'Take It All en español. El export no traía cifra.',
    body: `{start_of_intro}
[B] [Bbm] [D#m]
{end_of_intro}

{start_of_verse}
[B]
De todo lugar los perdidos vendrán
[Bbm]           [D#m]
En libertad a Ti clamarán
[B]              [Bbm]  [D#m]
Llevaste la cruz, moriste y vivo estás
[G#m]            [E]
Mi Dios, a ti mi vida te daré
{end_of_verse}

{start_of_chorus}
[B]            [F#]
Jesús, por ti yo viviré
[G#m]              [E]
De ti nunca me avergonzaré
[B]            [F#]
Te doy todo lo que soy
[C#m]
Toma, tómalo
{end_of_chorus}

{start_of_bridge}
[C#m]    [G#m]  [F#]  [E]
Eres el que vista al ciego das
[C#m]    [G#m]  [F#]
Brillas en la oscuridad
[C#m]    [G#m]  [F#]  [E]  [B]
La salvación del mundo en tus manos está
{end_of_bridge}`,
  },
  'mi padre me ama juan luis guerra': {
    title: 'Mi Padre Me Ama',
    artist: 'Juan Luis Guerra 4.40',
    key: 'C',
    source: 'https://www.cifraclub.com/juan-luis-guerra/mi-padre-me-ama/',
    composer: 'Juan Luis Guerra',
    comment: 'El export no traía cifra.',
    body: `{start_of_intro}
[G] [F] [C]
{end_of_intro}

{start_of_verse}
[G]        [F]
Mi Padre me ama tanto que
[C]        [G]
Su hijo dio por mí
[F]         [C]  [G]
Por siempre las gracias le daré
{end_of_verse}

{start_of_chorus}
[G]  [Am]
Mi Padre me ama tanto
[F]        [C]
Su amor es eterno y santo
[G]  [Am]  [F]  [C]
Tan grande que no puedo entender
{end_of_chorus}`,
  },
  'el poderoso de israel': {
    title: 'El Poderoso de Israel',
    artist: 'Miel San Marcos',
    key: 'Dm',
    source: 'https://www.cifraclub.com/juan-carlos-alvarado/el-poderoso-de-israel/',
    composer: 'Juan Carlos Alvarado',
    comment: 'Cifra de Juan Carlos Alvarado en Dm. El export no traía cifra.',
    body: `{start_of_intro}
[Dm] [Bb] [Dm] [Bb] [A]
{end_of_intro}

{start_of_verse}
[Dm]  [Dm7]
Y de noche cantaremos
Celebrando Su poder
[A]
Con alegría de corazón
Como el que va con la flauta
Al monte de Jehová
[Gm]
Celebraremos Su poder
{end_of_verse}

{start_of_chorus}
[C]  [Dm]
Él es el Poderoso de Israel
[A]
El Poderoso de Israel
Su voz se oirá, nadie Lo detendrá
[Gm]
Al Poderoso de Israel
{end_of_chorus}`,
  },
  'yo te busco': {
    title: 'Yo te busco',
    artist: 'Marcos Witt',
    key: 'D',
    source: 'https://www.cifraclub.com/marcos-witt/yo-te-busco/',
    composer: 'David Bell',
    comment: 'El export no traía cifra.',
    body: `{start_of_verse}
[D]  [G/D]  [D]  [G/D]
Yo te busco, yo te busco
[D/F#] [G]  [Em]  [D]
Con fuego en mi corazón
[D]  [G/D]  [D]  [G/D]
Yo te busco, yo te busco
[G]        [D]
Recibe mi adoración
{end_of_verse}

{start_of_chorus}
[D/F#] [G]  [A]  [Bm]  [A]
Te anhelo, te necesito
[D/F#] [G]  [Em]  [D]
Te amo más que a mi ser
{end_of_chorus}`,
  },
  'me multiplicare': {
    title: 'Me multiplicaré',
    artist: 'Chanel Novas',
    key: 'Em',
    source: 'https://www.cifraclub.com.br/chanel-nova/me-multiplicare/',
    composer: 'Chanel Novas',
    comment: 'El export no traía cifra.',
    body: `{start_of_verse}
[Em]           [C]
Levántate y resplandece
[G]
Porque la mano de Jehová
[Bm]
Sobre ti amanecerá
[Em]
Aunque tinieblas cubran la tierra
[C]
Y las naciones oscuridad
[G]
Sobre ti su gloria se verá
[Bm]
Su gloria se verá
{end_of_verse}

{start_of_chorus}
[Em]
Mientras más me opriman
Me multiplicaré
[C]
Mientras más me opriman
Me multiplicaré
[G]  [Bm]
Yo veré lo que me prometiste a mí
{end_of_chorus}`,
  },
  'nadie como tu none like you': {
    title: 'Nadie Como Tú',
    artist: 'Vertical Worship',
    key: 'B',
    source: 'https://essentialworship.com/songs/vertical-worship/none-like-you/',
    composer: 'Andi Rozier, Jacob Sooter, Jeffrey Tyler Miller, Jon Guerra',
    bpm: '76',
    comment: 'La cifra pública está en inglés (None Like You), tono B. El export no traía cifra.',
    body: `{start_of_verse}
[F#]              [B]              [G#m]
Who wore the heavens as royal robes
[E]                        [B]
Fashioned the morning and the heavenly hosts
[F#]                       [G#m]
Who gave the word when all things were new
[E]        [B]        [F#]
Oh God it's You, it's You
{end_of_verse}

{start_of_chorus}
[E]     [B]     [F#]    [G#m]
Holy, Holy Lord Almighty
[E]       [B]             [F#]       [C#m]
God of Glory there is none like You
{end_of_chorus}

{start_of_bridge}
[B/D#] [E]      [G#m]       [F#]
Jesus, crucified, raised to life
[B/D#] [E]   [G#m]             [F#]
Jesus, lift Him high, lift Him high
{end_of_bridge}`,
  },
}

function parseCsv(text: string): CsvRow[] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]!
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"'
          i += 1
        } else quoted = false
      } else cell += ch
      continue
    }
    if (ch === '"') quoted = true
    else if (ch === ',') {
      row.push(cell)
      cell = ''
    } else if (ch === '\n') {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else if (ch !== '\r') cell += ch
  }
  if (cell || row.length) {
    row.push(cell)
    rows.push(row)
  }
  const header = rows[0] ?? []
  return rows.slice(1).filter((item) => item.some((value) => value.trim())).map((item) => {
    const out: CsvRow = {}
    header.forEach((key, index) => {
      out[key] = item[index] ?? ''
    })
    return out
  })
}

function parsePcoDate(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  const date = new Date(`${trimmed} UTC`)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}

function fold(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function safeFile(value: string): string {
  return value.replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim()
}

function artistOf(row: CsvRow): string {
  for (const key of ['Arrangement 1 Name', 'Arrangement 2 Name', 'Arrangement 3 Name']) {
    const name = (row[key] ?? '').trim()
    if (name && !GENERIC_ARRANGEMENT.test(name)) return name
  }
  return ''
}

function pickChart(row: CsvRow): { chart: string; key: string; bpm: string; arrangement: string } {
  for (const n of [1, 2, 3]) {
    const chart = (row[`Arrangement ${n} Chord Chart`] ?? '').trim()
    if (!chart) continue
    return {
      chart,
      key: (row[`Arrangement ${n} Chord Chart Key`] ?? '').trim() || firstKey(row[`Arrangement ${n} Keys`] ?? ''),
      bpm: (row[`Arrangement ${n} BPM`] ?? '').trim(),
      arrangement: (row[`Arrangement ${n} Name`] ?? '').trim(),
    }
  }
  return {
    chart: '',
    key: firstKey(row['Arrangement 1 Keys'] ?? ''),
    bpm: (row['Arrangement 1 BPM'] ?? '').trim(),
    arrangement: (row['Arrangement 1 Name'] ?? '').trim(),
  }
}

function firstKey(keys: string): string {
  return keys.split(',')[0]?.trim().split('-')[0]?.trim() ?? ''
}

function isChordishToken(token: string): boolean {
  const clean = token.replace(/^[|(]+|[|).]+$/g, '')
  if (!clean || clean === '-' || /^\*\d+$/.test(clean) || /^\d+$/.test(clean)) return true
  return /^[A-G](?:#|b)?[A-Za-z0-9#b()/+°ø-]*$/.test(clean)
}

function isChordishLine(line: string): boolean {
  const tokens = line.trim().split(/\s+/).filter(Boolean)
  if (!tokens.length) return false
  const meaningful = tokens.filter((token) => !/^[-|*()\d]+$/.test(token) && !/^\*\d+$/.test(token))
  if (!meaningful.length) return false
  return meaningful.every(isChordishToken) && meaningful.some((token) => /^[A-G]/.test(token.replace(/^[|(]+/, '')))
}

function wrapChordishLine(line: string): string {
  return line.replace(/(^|[\s|(-])([A-G](?:#|b)?[A-Za-z0-9#b()/+°ø-]*)/g, (all, prefix: string, chord: string) => {
    if (!isChordishToken(chord) || chord.startsWith('[')) return all
    return `${prefix}[${chord}]`
  })
}

function prepareChart(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => {
      const trimmed = line.trim()
      if (!trimmed) return ''
      if (SECTION.test(trimmed) && trimmed.length < 60) return `[${trimmed}]`
      if (trimmed.includes('|')) {
        const tokens = trimmed.split('|').map((part) => part.trim()).filter(Boolean)
        if (tokens.length && tokens.every((token) => token.split(/\s+/).every(isChordishToken))) {
          return tokens.join(' ')
        }
      }
      return line
    })
    .join('\n')
}

function finishCho(text: string): string {
  return text
    .split('\n')
    .map((line) => {
      if (/^\{/.test(line.trim())) return line
      if (isChordishLine(line)) return wrapChordishLine(line)
      return line
    })
    .join('\n')
}

function choFromFallback(item: (typeof FALLBACKS)[string]): string {
  return [
    `{title: ${item.title}}`,
    `{artist: ${item.artist}}`,
    item.composer ? `{composer: ${item.composer}}` : '',
    `{key: ${item.key}}`,
    `{source: ${item.source}}`,
    item.bpm ? `{bpm: ${item.bpm}}` : '',
    item.comment ? `{comment: ${item.comment}}` : '',
    '',
    item.body.trim(),
    '',
  ]
    .filter((line, index, all) => line || all[index - 1])
    .join('\n')
}

async function readCatalog(): Promise<CatalogSong[]> {
  const songs: CatalogSong[] = []
  async function walk(dir: string, base = '') {
    const entries = await readdir(dir, { withFileTypes: true })
    for (const entry of entries) {
      const rel = base ? `${base}/${entry.name}` : entry.name
      if (entry.isDirectory()) await walk(path.join(dir, entry.name), rel)
      else if (/\.(cho|chopro|song\.md)$/i.test(entry.name) && !entry.name.startsWith('_')) {
        const text = await readFile(path.join(dir, entry.name), 'utf8')
        const title =
          text.match(/\{title:\s*([^}]+)\}/i)?.[1]?.trim() ||
          text.match(/^title:\s*"?([^"\n]+)"?/m)?.[1]?.trim() ||
          entry.name
        const artist =
          text.match(/\{artist:\s*([^}]+)\}/i)?.[1]?.trim() ||
          text.match(/^artist:\s*"?([^"\n]+)"?/m)?.[1]?.trim() ||
          ''
        songs.push({ id: rel.replace(/\.(song\.md|chopro|cho)$/i, ''), title, artist })
      }
    }
  }
  await walk(path.join(root, 'public', 'songs'))
  return songs
}

function matchCatalog(title: string, catalog: CatalogSong[]): CatalogSong | undefined {
  const folded = fold(title)
  if (ALIASES[folded]) return catalog.find((song) => song.id === ALIASES[folded])
  const exact = catalog.find((song) => fold(song.title) === folded)
  if (exact) return exact
  const stripped = fold(title.replace(/\([^)]*\)/g, ' '))
  if (stripped && stripped !== folded) {
    if (ALIASES[stripped]) return catalog.find((song) => song.id === ALIASES[stripped])
    return catalog.find((song) => fold(song.title) === stripped)
  }
  return undefined
}

async function main() {
  const csv = parseCsv(await readFile(csvPath, 'utf8'))
  const catalog = await readCatalog()
  const originalIds = new Set(catalog.map((song) => song.id))
  const byTitle = new Map<string, PcoSong>()

  for (const row of csv) {
    const title = (row.Title ?? '').trim()
    if (!title) continue
    const picked = pickChart(row)
    const song: PcoSong = {
      id: (row.Id ?? '').trim(),
      title,
      last: parsePcoDate(row['Last Scheduled Date'] ?? ''),
      artist: artistOf(row),
      key: picked.key,
      bpm: picked.bpm && picked.bpm !== '0' ? picked.bpm : '',
      chart: picked.chart,
      arrangement: picked.arrangement,
    }
    const key = fold(title)
    const previous = byTitle.get(key)
    if (!previous) {
      byTitle.set(key, song)
      continue
    }
    const newer = (song.last || '') > (previous.last || '')
    const betterChart = !previous.chart && Boolean(song.chart)
    byTitle.set(key, {
      ...(newer ? song : previous),
      last: newer ? song.last : previous.last,
      chart: betterChart ? song.chart : previous.chart || song.chart,
      key: (betterChart ? song.key : previous.key) || song.key,
      bpm: (betterChart ? song.bpm : previous.bpm) || song.bpm,
      artist: (newer ? song.artist : previous.artist) || song.artist || previous.artist,
    })
  }

  await mkdir(chartsDir, { recursive: true })
  const added: { id: string; sourceText: string }[] = []
  const relevancy: { songId: string; lastScheduled: string; pcoId: string; pcoTitle: string }[] = []
  const unmatchedExisting: string[] = []
  let skippedExisting = 0
  let fromExport = 0
  let fromWeb = 0
  let missingChart = 0

  const inRange = [...byTitle.values()].filter((song) => song.last && song.last >= cutoff)
  inRange.sort((a, b) => a.title.localeCompare(b.title, 'es'))

  for (const song of inRange) {
    const existing = matchCatalog(song.title, catalog.filter((item) => originalIds.has(item.id)))
    if (existing) {
      skippedExisting += 1
      relevancy.push({ songId: existing.id, lastScheduled: song.last, pcoId: song.id, pcoTitle: song.title })
      continue
    }

    const folded = fold(song.title)
    const fallback = FALLBACKS[folded] ?? FALLBACKS[fold(song.title.replace(/\([^)]*\)/g, ' '))]
    let sourceText = ''
    let artist = song.artist
    let title = song.title.replace(/\s+/g, ' ').trim()
    if (song.chart) {
      const prepared = `${title}\n${prepareChart(song.chart)}`
      sourceText = finishCho(chartToCho(prepared, sourceLabel))
      sourceText = sourceText
        .replace(/\{title: [^}]*\}/, `{title: ${title}}`)
        .replace(/\{artist: [^}]*\}/, `{artist: ${artist}}`)
        .replace(/\{key: [^}]*\}/, `{key: ${song.key}}`)
      if (song.bpm) sourceText = sourceText.replace(/\{key: [^}]*\}/, `{key: ${song.key}}\n{bpm: ${song.bpm}}`)
      fromExport += 1
    } else if (fallback) {
      sourceText = choFromFallback(fallback)
      title = fallback.title
      artist = fallback.artist
      fromWeb += 1
    } else {
      missingChart += 1
      console.warn(`No chart for ${song.title}`)
      continue
    }

    const fileArtist = artist || 'Sin artista'
    const id = `charts/${safeFile(`${title} - ${fileArtist}`)}`
    const filePath = path.join(root, 'public', 'songs', `${id}.cho`)
    await writeFile(filePath, sourceText.endsWith('\n') ? sourceText : `${sourceText}\n`)
    added.push({ id, sourceText })
    catalog.push({ id, title, artist })
    relevancy.push({ songId: id, lastScheduled: song.last, pcoId: song.id, pcoTitle: song.title })
  }

  for (const song of catalog) {
    if (relevancy.some((row) => row.songId === song.id)) continue
    const pco = [...byTitle.values()].find((item) => matchCatalog(item.title, [song]))
    if (pco?.last) {
      relevancy.push({ songId: song.id, lastScheduled: pco.last, pcoId: pco.id, pcoTitle: pco.title })
    } else unmatchedExisting.push(song.id)
  }

  const chartsModule = `/** Generated by scripts/import-pco-3yr.ts. Worker upserts these charts on boot. */
export const PCO_CHARTS: { id: string; sourceText: string }[] = ${JSON.stringify(added, null, 2)}
`
  const relevancyModule = `/** Generated by scripts/import-pco-3yr.ts. Last scheduled dates from the Songs export. */
export const PCO_EXPORT_AS_OF = ${JSON.stringify(asOf)}
export const PCO_RELEVANCY: { songId: string; lastScheduled: string; pcoId: string; pcoTitle: string }[] = ${JSON.stringify(relevancy, null, 2)}
`
  await writeFile(path.join(root, 'server', 'pcoCharts.ts'), chartsModule)
  await writeFile(path.join(root, 'server', 'pcoRelevancyData.ts'), relevancyModule)

  console.log(
    JSON.stringify(
      {
        inRange: inRange.length,
        skippedExisting,
        added: added.length,
        fromExport,
        fromWeb,
        missingChart,
        relevancy: relevancy.length,
        unmatchedExisting,
      },
      null,
      2,
    ),
  )
}

await main()
