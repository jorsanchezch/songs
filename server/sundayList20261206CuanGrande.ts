import { archiveReplacedDayList } from './dayListArchive.ts'
import { INSTRUMENTS } from './instruments.ts'
import { chartMeta } from './meta.ts'
import { OWNER_ID } from './schema.ts'
import { serviceListTitle } from './serviceListTitle.ts'
import type { Sql } from './sql.ts'
import { SONGS as PREVIOUS } from './sundayList20261206AbreMisOjos.ts'

const META_KEY = 'sunday_list_2026_12_06_cuan_grande'
const SERVICE_DATE = '2026-12-06'
const LIST_ID = 'servicio-0'

// Cifra en C de Cifra Club. El domingo la toca en ese tono.
const CUAN_GRANDE = {
  id: 'charts/Cuán Grande Es Dios - En Espiritu Y En Verdad',
  semitones: 0,
  sourceText: "{title: Cuán Grande Es Dios}\n{artist: En Espiritu Y En Verdad}\n{composer: Jesse Reeves, Chris Tomlin y Ed Cash}\n{key: C}\n{source: https://www.cifraclub.com/en-espiritu-en-verdad/cuan-grande-es-dios/}\n{source: https://www.youtube.com/watch?v=drFvhcWYS3U | YouTube}\n{bpm: 144}\n{duration_ms: 594000}\n\n{start_of_intro}\n[C]\n{end_of_intro}\n\n{start_of_verse: Primera Parte}\n   [C]                   [G/B]\nEl esplendor de un Rey\n    [Am]\nVestido en majestad\n                    [F]\nLa Tierra alegre está\n                    [G]\nLa Tierra alegre está\n    [C]                [G/B]\nCubierto está de luz\n     [Am]\nVenció a la oscuridad\n                [F]\nY tiembla a su voz\n              [G]\nTiembla a su voz\n{end_of_verse}\n\n{start_of_chorus: Coro}\n       [C]\nCuán grande es Dios\n      [G/B]       [Am]\nCántale, cuán grande es Dios\n              [F]\nY todos lo verán\n       [G]         [C]\nCuán grande es Dios\n{end_of_chorus}\n\n{start_of_verse: Primera Parte}\n   [C]                   [G/B]\nEl esplendor de un Rey\n    [Am]\nVestido en majestad\n                    [F]\nLa Tierra alegre está\n                    [G]\nLa Tierra alegre está\n    [C]                [G/B]\nCubierto está de luz\n     [Am]\nVenció a la oscuridad\n                [F]\nY tiembla a su voz\n              [G]\nTiembla a su voz\n{end_of_verse}\n\n{start_of_chorus}\n       [C]\nCuán grande es Dios\n      [G/B]       [Am]\nCántale, cuán grande es Dios\n              [F]\nY todos lo verán\n       [G]         [C]\nCuán grande es Dios\n       [C]\nCuán grande es Dios\n      [G/B]       [Am]\nCántale, cuán grande es Dios\n              [F]\nY todos lo verán\n       [G]         [C]\nCuán grande es Dios\n{end_of_chorus}\n\n{start_of_verse: Segunda Parte}\n [C]                [G/B]\nDía a día El está\n       [Am]\nY el tiempo está en El\n                [F]\nPrincipio y el fin\n                [G]\nPrincipio y el fin\n     [C]              [G/B]\nLa Trinidad en Dios\n    [Am]\nEl Padre, Hijo, Espíritu\n               [F]\nCordero y el León\n               [G]\nCordero y el León\n{end_of_verse}\n\n{start_of_chorus}\n       [C]\nCuán grande es Dios\n      [G/B]       [Am]\nCántale, cuán grande es Dios\n              [F]\nY todos lo verán\n       [G]         [C]\nCuán grande es Dios\n       [C]\nCuán grande es Dios\n      [G/B]       [Am]\nCántale, cuán grande es Dios\n              [F]\nY todos lo verán\n       [G]         [C]\nCuán grande es Dios\n{end_of_chorus}\n\n{start_of_verse: Tercera Parte}\n              [C]\nTu Nombre sobre todo es\n[G/B]   [Am]\nEres digno de alabar\n      [F]\nY mi ser dirá\n       [G]        [C]\nCuan grande es Dios\n              [C]\nTu Nombre sobre todo es\n[G/B]   [Am]\nEres Digno de alabar\n      [F]\nY mi ser dirá\n       [G]        [C]\nCuan grande es Dios\n{end_of_verse}\n\n{start_of_chorus}\n       [C]\nCuán grande es Dios\n      [G/B]       [Am]\nCántale, cuán grande es Dios\n              [F]\nY todos lo verán\n       [G]         [C]\nCuán grande es Dios\n       [C]\nCuán grande es Dios\n      [G/B]       [Am]\nCántale, cuán grande es Dios\n              [F]\nY todos lo verán\n       [G]         [C]\nCuán grande es Dios\n       [C]\nCuán grande es Dios\n      [G/B]       [Am]\nCántale, cuán grande es Dios\n              [F]\nY todos lo verán\n       [G]         [C]\nCuán grande es Dios\n{end_of_chorus}\n",
}

const SONGS = [...PREVIOUS, CUAN_GRANDE]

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

export async function applySundayList20261206CuanGrande(sql: Sql): Promise<void> {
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
