import { archiveReplacedDayList } from './dayListArchive.ts'
import { INSTRUMENTS } from './instruments.ts'
import { chartMeta } from './meta.ts'
import { OWNER_ID } from './schema.ts'
import { serviceListTitle } from './serviceListTitle.ts'
import type { Sql } from './sql.ts'
import { SONGS as PREVIOUS } from './sundayList20261206.ts'

const META_KEY = 'sunday_list_2026_12_06_abre_mis_ojos'
const SERVICE_DATE = '2026-12-06'
const LIST_ID = 'servicio-0'

// Cifra en E. semitones -2 la deja en D para el domingo.
const ABRE_MIS_OJOS = {
  id: 'charts/Abre mis ojos - Jesús Adrián Romero',
  semitones: -2,
  sourceText: `{title: Abre mis ojos}
{artist: Jesús Adrián Romero}
{composer: Danilo Montero}
{key: E}
{source: https://www.cifraclub.com/jesus-adrian-romero/abre-mis-ojos/}
{source: https://www.youtube.com/watch?v=MvemL3YAvdM | YouTube (Danilo Montero)}

{comment: Open the Eyes of My Heart en español. Cifra en E de Cifra Club.}

{start_of_verse}
[E5]                [E5]
Abre mis ojos oh Cristo
[B/D#]       [B/D#]
Abre mis ojos Señor
 [A/C#]   [Aadd9]
Yo quiero verte
 [E5]     [Esus4]
Yo quiero verte
{end_of_verse}

{start_of_chorus}
    [Badd9]       [C#m7]
Y contemplar Tu Majestad
 [Aadd9]          [B]
Y el resplandor de Tu Gloria
   [Badd9]       [C#m7]
Derrama Tu amor y poder
 [F#m]     [B7sus4]  [B7]
Sobre tu pueblo padre santo
{end_of_chorus}

{start_of_bridge}
[E5]           [E5]
Santo, Santo, Santo
[B/D#]        [B/D#]
Santo, Santo, Santo
[A/C#]        [Aadd9]
Santo, Santo, Santo
[E5]     [Esus4]
Yo quiero verte
{end_of_bridge}
`,
}

export const SONGS = [...PREVIOUS, ABRE_MIS_OJOS]

async function upsertCatalogSong(sql: Sql, song: { id: string; sourceText: string }): Promise<void> {
  const meta = chartMeta(song.sourceText, song.id)
  const now = new Date().toISOString()
  const existing = await sql.get<{ id: string; catalog_source: string }>(
    `SELECT id, catalog_source FROM songs WHERE id = ?`,
    [song.id],
  )
  if (existing?.catalog_source === song.sourceText) return
  if (!existing) {
    await sql.run(
      `INSERT INTO songs (
        id, title, artist, composer, key_name, source, lyrics_text, origin, catalog_id,
        owner_id, creator_id, shared, hidden, catalog_source, bpm, duration_ms, audio_url, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'catalog', NULL, ?, ?, 0, 0, ?, ?, ?, '', ?, ?)`,
      [
        song.id, meta.title, meta.artist, meta.composer, meta.key, meta.source, meta.lyrics,
        OWNER_ID, OWNER_ID, song.sourceText, meta.bpm, meta.durationMs, now, now,
      ],
    )
  } else {
    await sql.run(
      `UPDATE songs SET title = ?, artist = ?, composer = ?, key_name = ?, source = ?, lyrics_text = ?,
        catalog_source = ?, bpm = ?, duration_ms = ?, updated_at = ?, revision = revision + 1
       WHERE id = ? AND origin = 'catalog'`,
      [
        meta.title, meta.artist, meta.composer, meta.key, meta.source, meta.lyrics,
        song.sourceText, meta.bpm, meta.durationMs, now, song.id,
      ],
    )
  }
  for (const instrument of INSTRUMENTS) {
    await sql.run(
      `INSERT INTO instrument_parts (song_id, instrument, source_text, revision) VALUES (?, ?, ?, 1)
       ON CONFLICT(song_id, instrument) DO UPDATE SET source_text = excluded.source_text, revision = instrument_parts.revision + 1`,
      [song.id, instrument, song.sourceText],
    )
  }
}

export async function applySundayList20261206AbreMisOjos(sql: Sql): Promise<void> {
  for (const song of SONGS) {
    await upsertCatalogSong(sql, song)
  }
  const done = await sql.get<{ value: string }>(`SELECT value FROM app_meta WHERE key = ?`, [META_KEY])
  if (done) return
  await archiveReplacedDayList(sql, { listId: LIST_ID, weekday: 0 })
  await sql.run(`DELETE FROM setlist_items WHERE setlist_id = ?`, [LIST_ID])
  for (let position = 0; position < SONGS.length; position += 1) {
    const item = SONGS[position]!
    await sql.run(
      `INSERT INTO setlist_items (setlist_id, position, song_id, semitones) VALUES (?, ?, ?, ?)`,
      [LIST_ID, position, item.id, item.semitones],
    )
  }
  await sql.run(`UPDATE setlists SET service_date = ?, name = ? WHERE id = ?`, [
    SERVICE_DATE,
    serviceListTitle(0, SERVICE_DATE),
    LIST_ID,
  ])
  await sql.run(`INSERT OR IGNORE INTO app_meta (key, value) VALUES (?, '1')`, [META_KEY])
}
