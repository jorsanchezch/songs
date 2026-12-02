import { archiveReplacedDayList } from './dayListArchive.ts'
import { INSTRUMENTS } from './instruments.ts'
import { chartMeta } from './meta.ts'
import { OWNER_ID } from './schema.ts'
import { serviceListTitle } from './serviceListTitle.ts'
import type { Sql } from './sql.ts'

const META_KEY = 'sunday_list_2026_12_06'
const SERVICE_DATE = '2026-12-06'
const LIST_ID = 'servicio-0'

// Tono de cada cifra, sin transporte de servicio. Las cifras nuevas traen solo progresiones de acordes y enlaces de YouTube.
const SONGS: { id: string; sourceText: string; semitones: number }[] = [
  { id: "charts/Cantaré de tu amor por siempre - Delirious", semitones: 0, sourceText: "{title: Cantaré de tu amor por siempre}\n{artist: Delirious?}\n{key: D}\n{source: https://m.e-chords.com/ukulele/fieles-voces/cantare-de-tu-amor}\n{source: https://www.youtube.com/watch?v=Pr7ZB6MxD48 | YouTube}\n\n{comment: Versión en español de I Could Sing of Your Love Forever (álbum Libertad). Solo progresiones de acordes; falta la letra por línea.}\n\n{start_of_intro}\n[D]   [Em7]   [Bm7]   [A4] [A]\n{end_of_intro}\n\n{start_of_verse}\n[D]   [Em7]   [Bm7]   [A]\n[D]   [Em7]   [Bm7]   [A]\n{end_of_verse}\n\n{start_of_chorus}\n[D]   [Em7]   [G]   [A4] [A]\n[D]   [Em7]   [G]   [A4] [A]\n{end_of_chorus}\n\n{start_of_bridge}\n[Em7]   [Bm7]   [G]   [A4] [A]\n[Em7]   [Bm7]   [G]   [A4] [A]\n[D]   [Em7]   [G]   [A]\n{end_of_bridge}\n\n{start_of_outro}\n[G]   [A4] [A]   [D]   [Em7]\n{end_of_outro}" },
  { id: "charts/Te amo Dios - Jorge Morel", semitones: 0, sourceText: "{title: Te amo Dios}\n{artist: Jorge Morel}\n{key: A}\n{source: https://acordes.lacuerda.net/jorge_morel/te_amo_dios.shtml}\n{source: https://www.youtube.com/watch?v=4LoroLyRPcc | YouTube}\n\n{comment: Álbum Vivir por Fe (2010). Solo progresiones de acordes; falta la letra por línea.}\n\n{start_of_intro}\n[A]   [D]   [F#m]   [E]\n[A]   [D]   [F#m]   [E]\n{end_of_intro}\n\n{start_of_verse}\n[A] [E]   [D]   [A]\n[A] [E]   [D]   [A]\n{end_of_verse}\n\n{start_of_chorus}\n[A] [E]   [D] [E]   [A]\n[E]   [D] [E]   [A]\n{end_of_chorus}" },
  { id: "charts/Yo me rindo a Él - Jesús Adrián Romero", semitones: 0, sourceText: "{title: Yo me rindo a Él}\n{artist: Jesús Adrián Romero}\n{key: E}\n{source: https://acordes.lacuerda.net/jesus_adrian_romero/yo_me_rindo_a_el}\n{source: https://www.youtube.com/watch?v=CBWUkGqECf4 | YouTube}\n\n{comment: Álbum Unidos por la Cruz (1997). Acordes de la versión en E. La misma página trae una versión en C. Solo progresiones; falta la letra por línea.}\n\n{start_of_intro}\n[E9]   [Am/E]   [E9]   [Am/E]\n{end_of_intro}\n\n{start_of_verse}\n[E]   [Bm]   [C#m]   [F#m7]   [B]   [E]\n[A]   [B]   [Bm]   [C#m]   [F#m]   [B]   [E]\n{end_of_verse}\n\n{start_of_chorus}\n[E9]   [F#m7]   [B7]   [E]   [Am/E]\n[E]   [A/F#]   [E/G#]   [A]   [B9]   [E]\n{end_of_chorus}" },
  { id: "charts/Traigo mi perfume - Marcos Brunet", semitones: 0, sourceText: "{title: Traigo mi perfume}\n{artist: Marcos Brunet}\n{key: G}\n{source: https://www.guitartabsexplorer.com/brunet-marcos/traigo-mi-perfume-chords}\n{source: https://www.youtube.com/watch?v=NJvpeP5eGq4 | YouTube}\n\n{comment: Álbum Uniendo Cielo y Tierra (2010). Solo progresiones de acordes, sin etiquetar por sección; falta la letra por línea.}\n\n{start_of_verse}\n[G]   [Am]   [C]   [G]\n[G]   [Am]   [C]   [G]\n[D]   [Am]   [C]   [G]\n[D/F#]   [Em]   [Am]   [C]   [Am]   [C]\n{end_of_verse}\n\n{start_of_chorus}\n[G]   [D/F#]   [Em]   [D]\n[Am]   [G/B]   [D]\n[D/F#]   [Em]   [D/F#]   [Em]\n[Am]   [G/B]   [D/F#]   [Em]   [Am]   [G/B]   [D]\n{end_of_chorus}\n\n{start_of_solo}\n[D/F#]   [Em]   [Am]   [D/F#]\n{end_of_solo}" },
  { id: "charts/Hermoso Dios - Lucas Conslie", semitones: 0, sourceText: "{title: Hermoso Dios}\n{artist: Lucas Conslie}\n{key: D}\n{source: https://acordes.lacuerda.net/lucas_conslie/hermoso}\n{source: https://www.youtube.com/watch?v=MXQ81VmTUPE | YouTube}\n{source: https://www.youtube.com/watch?v=kXqb12zdoK8 | YouTube (Redención Music, en vivo)}\n\n{comment: Hermoso (Most Beautiful) en español, empieza \"Padre amado, amigo fiel\". Solo progresiones de acordes, sin etiquetar por sección; falta la letra por línea.}\n\n{start_of_verse}\n[D]   [G]   [Em]   [G]\n[D]   [D]   [Em7]   [Bm7]   [G]   [D]   [G]\n{end_of_verse}" },
  { id: "charts/Lindo lindo eres tú - Marcos Brunet", semitones: 0, sourceText: "{title: Lindo lindo eres tú}\n{artist: Marcos Brunet}\n{composer: Juliano Son}\n{key: Am}\n{source: https://www.cifraclub.com/marcos-brunet/lindo-lindo-eres-tu/}\n{source: https://www.youtube.com/watch?v=ciV4KR9AbjQ | YouTube}\n{bpm: 130}\n{duration_ms: 533000}\n\n{start_of_intro}\n[Am7]   [F9]   [C]   [G]\n{end_of_intro}\n\n{start_of_chorus}\n   [Am7]                    [F9]\nLindo, lindo, eres tu\n                  [C]       [G]\nGloria, gloria yo te doy, Jesús, Jesús\n     [Am7]                [F9]\nMe llevas delante del trono\n              [C]\nMuestra tu belleza\n               [Em7]\nQuiero ver tu rostro\n{comment: Repeat block above (////)}\n{end_of_chorus}\n\n{start_of_bridge}\n            [Am7]  [F9]\nQueremos conocerte mas\n                   [C]\nQueremos conocerte mas\n                   [Em]\nQueremos conocerte mas\n{comment: Repeat block above (//)}\n{end_of_bridge}\n\n{start_of_chorus}\n     [Am7]                [F9]\nMe llevas delante del trono\n              [C]\nMuestra tu belleza\n               [Em7]\nQuiero ver tu rostro\n{comment: Repeat block above (////)}\n{end_of_chorus}\n\n{start_of_bridge}\n            [Am7]  [F9]\nQueremos conocerte mas\n                   [C]\nQueremos conocerte mas\n                   [Em]\nQueremos conocerte mas\n{comment: Repeat block above (//)}\n{end_of_bridge}\n\n{start_of_outro}\n[Am7]   [F9]   [C]   [G]\n{end_of_outro}" },
  { id: "charts/Agnus Dei - En Espiritu Y En Verdad", semitones: 0, sourceText: "{title: Agnus Dei}\n{artist: En Espiritu Y En Verdad}\n{composer: Michael W. Smith}\n{key: A}\n{source: https://acordes.lacuerda.net/en_espiritu_y_en_verdad/agnus_dei.shtml}\n{source: https://www.youtube.com/watch?v=LxGttpb760U | YouTube}\n{bpm: 129}\n{duration_ms: 437000}\n\n{start_of_verse}\n[A]        [D]\nAleluya, Aleluya\n                           [A]\nNuestro Dios, Poderoso es Rey\n           [D]\nAleluya, Aleluya\n                           [A]\nNuestro Dios, Poderoso es Rey\n    [D]\nAle-lu-u-ya\n{end_of_verse}\n\n{start_of_chorus}\n[D]  [E][A]\nSa - anto, Santo,\n                       [E]\nEres tu Dios Poderoso Rey\n           [D]\nDigno eres Tú, Cordero de Dios\n         [A]\nTú eres Santo\n{end_of_chorus}" },
]

async function upsertCatalogSong(sql: Sql, song: { id: string; sourceText: string }): Promise<void> {
  const meta = chartMeta(song.sourceText, song.id)
  const now = new Date().toISOString()
  const existing = await sql.get<{ id: string }>(`SELECT id FROM songs WHERE id = ?`, [song.id])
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

export async function applySundayList20261206(sql: Sql): Promise<void> {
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
