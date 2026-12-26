import { INSTRUMENTS } from './instruments.ts'
import { chartMeta } from './meta.ts'
import { PCO_CHARTS } from './pcoCharts.ts'
import { OWNER_ID } from './schema.ts'
import { runBatches, type Sql, type SqlStatement } from './sql.ts'

/** Insert charts imported from the Planning Center 3-year export. Existing songs stay untouched. */
export async function applyPcoCatalog(sql: Sql): Promise<void> {
  const existing = new Set((await sql.all<{ id: string }>(`SELECT id FROM songs`)).map((row) => row.id))
  const deleted = new Set((await sql.all<{ id: string }>(`SELECT id FROM deleted_songs`)).map((row) => row.id))
  const now = new Date().toISOString()
  const statements: SqlStatement[] = []

  for (const song of PCO_CHARTS) {
    if (existing.has(song.id) || deleted.has(song.id)) continue
    const meta = chartMeta(song.sourceText, song.id)
    statements.push({
      sql: `INSERT INTO songs (
        id, title, artist, composer, key_name, source, lyrics_text, origin, catalog_id,
        owner_id, creator_id, shared, hidden, catalog_source, bpm, duration_ms, audio_url, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'catalog', NULL, ?, ?, 0, 0, ?, ?, ?, '', ?, ?)`,
      params: [
        song.id, meta.title, meta.artist, meta.composer, meta.key, meta.source, meta.lyrics,
        OWNER_ID, OWNER_ID, song.sourceText, meta.bpm, meta.durationMs, now, now,
      ],
    })
    for (const instrument of INSTRUMENTS) {
      statements.push({
        sql: `INSERT INTO instrument_parts (song_id, instrument, source_text, revision) VALUES (?, ?, ?, 1)`,
        params: [song.id, instrument, song.sourceText],
      })
    }
  }

  await runBatches(sql, statements)
}
