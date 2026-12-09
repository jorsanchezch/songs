import { archiveReplacedDayList } from './dayListArchive.ts'
import { INSTRUMENTS } from './instruments.ts'
import { chartMeta } from './meta.ts'
import { OWNER_ID } from './schema.ts'
import { serviceListTitle } from './serviceListTitle.ts'
import type { Sql } from './sql.ts'

const META_KEY = 'wednesday_list_2026_12_09'
const SERVICE_DATE = '2026-12-09'
const LIST_ID = 'servicio-3'

// Cifras en el tono de la fuente. semitones lleva cada una al tono del servicio:
// Gloria Shekinah en B, el miércoles en Bb (−1). Worthy Of It All ya está en D.
// Agnus Dei está en A; el miércoles lo toca en D (+5).
const CHARTS: { id: string; sourceText: string }[] = [
  { id: 'charts/Gloria Shekinah - Conquistando Fronteras', sourceText: "{title: Gloria Shekinah}\n{artist: Conquistando Fronteras}\n{key: B}\n{source: https://www.cifraclub.com/conquistando-fronteras/gloria-shekinah/}\n{source: https://www.youtube.com/watch?v=zDNivXkFG3M | YouTube}\n{bpm: 135}\n{duration_ms: 600000}\n\n{comment: Cifra en B de Cifra Club. Álbum Gozo.}\n\n{start_of_verse}\n[B]\nEspero en ti\n[E]\nEspero en ti\n[G#m]\nEspero en ti\n[F#]\nHabita aquí\n{end_of_verse}\n\n{start_of_verse}\n[B]\nNos rendimos ante tu presencia\n[E]\nDesciende con tu gloria\n[G#m]\nNos rendimos ante tu presencia\n[F#]\nDesciende con tu gloria\n{end_of_verse}\n\n{start_of_chorus}\n[B]   [F#]   [C#m]   [E]\nVen satura de tu Espíritu gloria Shekinah ven hermosa gloria ven\n{end_of_chorus}\n\n{start_of_interlude}\n[B]   [F#]   [C#m]   [E]\n{end_of_interlude}\n\n{start_of_bridge}\n[B]\nDe ti queremos más\n[F#]\nTu voz solo escuchar\n[C#m]\nEn ti queremos vivir\n[E]\nAquí en tu presencia\n{end_of_bridge}\n\n{start_of_chorus}\n[B]   [F#]   [C#m]   [E]\nVen satura de tu Espíritu gloria Shekinah ven hermosa gloria ven\n{end_of_chorus}\n\n{start_of_interlude}\n[B]   [F#]   [C#m]   [E]\n{end_of_interlude}\n\n{start_of_bridge}\n[B]\nYo quiero más de tu Espíritu Santo\n[F#]\nYo quiero más de tu Espíritu Santo\n[C#m]\nYo quiero más de tu Espíritu Santo\n[E]\nQueremos más\n{end_of_bridge}\n\n{start_of_chorus}\n[B]   [F#]   [C#m]   [E]\nVen satura de tu Espíritu gloria Shekinah ven hermosa gloria ven\n{end_of_chorus}\n\n{start_of_tag}\n[B]   [F#]   [C#m]   [E]\nQueremos más, queremos más, queremos más\n[B]   [F#]   [C#m]   [E]\nDe tu presencia\n{end_of_tag}\n\n{start_of_bridge}\n[B]   [F#]\nTu amor rompió las cadenas nos hizo libres gozo nos dio\n[C#m]   [E]\nTu amor rompió las cadenas nos hizo libres gozo nos dio\n{end_of_bridge}\n\n{start_of_solo}\n[B]   [F#]   [C#m]   [E]\n[B]   [F#]   [C#m]   [E]\n{end_of_solo}\n\n{start_of_bridge}\n[B]   [F#]\nEstamos locos, locos, locos por tu presencia\n[C#m]   [E]\nEstamos locos, locos, locos por tu presencia\n{end_of_bridge}\n\n{start_of_chorus}\n[B]   [F#]   [C#m]   [E]\nVen satura de tu Espíritu gloria Shekinah ven hermosa gloria ven\n{end_of_chorus}" },
  { id: 'charts/Worthy Of It All - David Brymer', sourceText: "{title: Worthy Of It All}\n{artist: David Brymer}\n{composer: David Brymer, Ryan Hall}\n{key: D}\n{source: https://nzstudio.wordpress.com/2023/03/24/digno-de-adorar-worthy-of-it-all-d-original/}\n{source: https://www.youtube.com/watch?v=zIZ9H0Vj8vE | YouTube}\n{bpm: 68}\n{duration_ms: 420000}\n\n{comment: Digno de adorar, versión en español de Worthy of It All. Cifra en D.}\n\n{start_of_intro}\n[G]   [A]   [G]   [A]\n{end_of_intro}\n\n{start_of_verse}\n[G]              [A]            [G]                  [A/F#]\nÁngeles y santos se postran ante ti,\n[G]      [A]        [Bm]                    [G]    [A]    [D]\nLos ancianos rinden sus coronas ante ti, oh gran Señor.\n{end_of_verse}\n\n{start_of_chorus}\n             [D]                                  [A]\nEres digno de adorar, tú eres digno de adorar,\n     [G]            [A]          [D]\ntodo viene de ti y todo vuelve a ti, tuya es la gloria.\n{end_of_chorus}\n\n{start_of_bridge}\n[D]                       [A/F#]             [Bm]                       [G]\nDía y noche, noche y día, aviva el altar, día y noche, noche y día, aviva el altar.\n{end_of_bridge}\n\n{start_of_bridge: Puente alternativo}\n[D]                       [A/F]\nDía y noche, noche y día, incienso subirá,\n[Bm]                      [G]\ndía y noche, noche y día, incienso subirá.\n{end_of_bridge}\n\n{start_of_bridge: Puente 2}\n[D]                                          [A/F]\nToda la gloria, toda la gloria, es tuya, es tuya, tuya.\n[Bm]                                         [G]\nToda la gloria, toda la honra, es tuya, es tuya, es tuya.\n{end_of_bridge}" },
]

const LIST: { id: string; semitones: number }[] = [
  { id: 'charts/Gloria Shekinah - Conquistando Fronteras', semitones: -1 },
  { id: 'charts/Worthy Of It All - David Brymer', semitones: 0 },
  { id: 'charts/Agnus Dei - En Espiritu Y En Verdad', semitones: 5 },
]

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

export async function applyWednesdayList20261209(sql: Sql): Promise<void> {
  for (const song of CHARTS) {
    await upsertCatalogSong(sql, song)
  }
  const done = await sql.get<{ value: string }>(`SELECT value FROM app_meta WHERE key = ?`, [META_KEY])
  if (done) return
  await archiveReplacedDayList(sql, { listId: LIST_ID, weekday: 3 })
  await sql.run(`DELETE FROM setlist_items WHERE setlist_id = ?`, [LIST_ID])
  for (let position = 0; position < LIST.length; position += 1) {
    const item = LIST[position]!
    await sql.run(
      `INSERT INTO setlist_items (setlist_id, position, song_id, semitones) VALUES (?, ?, ?, ?)`,
      [LIST_ID, position, item.id, item.semitones],
    )
  }
  await sql.run(`UPDATE setlists SET service_date = ?, name = ? WHERE id = ?`, [
    SERVICE_DATE,
    serviceListTitle(3, SERVICE_DATE),
    LIST_ID,
  ])
  await sql.run(`INSERT OR IGNORE INTO app_meta (key, value) VALUES (?, '1')`, [META_KEY])
}
