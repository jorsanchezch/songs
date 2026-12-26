import { INSTRUMENTS } from './instruments.ts'
import { chartMeta } from './meta.ts'
import { PCO_CHARTS } from './pcoCharts.ts'
import { OWNER_ID } from './schema.ts'
import type { Sql } from './sql.ts'

/** Insert charts imported from the Planning Center 3-year export. Existing songs stay untouched. */
export async function applyPcoCatalog(sql: Sql): Promise<void> {
  for (const song of PCO_CHARTS) {
    await insertCatalogSong(sql, song)
  }
}

async function insertCatalogSong(sql: Sql, song: { id: string; sourceText: string }): Promise<void> {
  const existing = await sql.get<{ id: string }>(`SELECT id FROM songs WHERE id = ?`, [song.id])
  if (existing) return
  const meta = chartMeta(song.sourceText, song.id)
  const now = new Date().toISOString()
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
  for (const instrument of INSTRUMENTS) {
    await sql.run(
      `INSERT INTO instrument_parts (song_id, instrument, source_text, revision) VALUES (?, ?, ?, 1)`,
      [song.id, instrument, song.sourceText],
    )
  }
}
