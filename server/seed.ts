import { INSTRUMENTS } from './instruments.ts'
import { chartMeta } from './meta.ts'
import { OWNER_ID, OWNER_NAME, OWNER_USERNAME, SCHEMA } from './schema.ts'
import { applySaturdayList20261107 } from './saturdayList20261107.ts'
import { applyWednesdayList20261111 } from './wednesdayList20261111.ts'
import { applyWednesdayList20261125 } from './wednesdayList20261125.ts'
import { applyWednesdayList20261209 } from './wednesdayList20261209.ts'
import { applyWednesdayList20261223 } from './wednesdayList20261223.ts'
import { applyPcoCatalog } from './pcoCatalog.ts'
import { applySongRelevancy } from './songRelevancy.ts'
import { applySundayList20261206 } from './sundayList20261206.ts'
import { applySundayList20261206AbreMisOjos } from './sundayList20261206AbreMisOjos.ts'
import { applySundayList20261206CuanGrande } from './sundayList20261206CuanGrande.ts'
import { applySaturdayList20261205 } from './saturdayList20261205.ts'
import { serviceListTitle } from './serviceListTitle.ts'
import { transposedKeyName } from './songKey.ts'
import type { CatalogFile } from './catalog.ts'
import type { Sql, SqlValue } from './sql.ts'

const SERVICE_LISTS = [
  { id: 'servicio-3', weekday: 3 },
  { id: 'servicio-6', weekday: 6 },
  { id: 'servicio-0', weekday: 0 },
]

const PARTS_TABLE = `CREATE TABLE instrument_parts_next (
  song_id TEXT NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  instrument TEXT NOT NULL CHECK (instrument IN ('electric_guitar', 'guitar', 'bass', 'drums', 'piano')),
  source_text TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (song_id, instrument)
)`

export async function ensureSchema(sql: Sql): Promise<void> {
  await sql.exec(SCHEMA)
  await addColumn(sql, `ALTER TABLE songs ADD COLUMN revision INTEGER NOT NULL DEFAULT 1`)
  await addColumn(sql, `ALTER TABLE instrument_parts ADD COLUMN revision INTEGER NOT NULL DEFAULT 1`)
  await addColumn(sql, `ALTER TABLE users ADD COLUMN password_hash TEXT`)
  await addColumn(sql, `ALTER TABLE users ADD COLUMN username TEXT`)
  await addColumn(sql, `ALTER TABLE songs ADD COLUMN bpm INTEGER`)
  await addColumn(sql, `ALTER TABLE songs ADD COLUMN duration_ms INTEGER`)
  await addColumn(sql, `ALTER TABLE songs ADD COLUMN audio_url TEXT NOT NULL DEFAULT ''`)
  await addColumn(sql, `ALTER TABLE songs ADD COLUMN playback TEXT NOT NULL DEFAULT '{}'`)
  await addColumn(sql, `ALTER TABLE songs ADD COLUMN creator_id TEXT`)
  await addColumn(sql, `ALTER TABLE songs ADD COLUMN last_scheduled TEXT NOT NULL DEFAULT ''`)
  await addColumn(sql, `ALTER TABLE songs ADD COLUMN relevancy_score INTEGER NOT NULL DEFAULT 0`)
  await addColumn(sql, `ALTER TABLE songs ADD COLUMN relevancy_source TEXT NOT NULL DEFAULT ''`)
  await addColumn(sql, `ALTER TABLE user_prefs ADD COLUMN parallel TEXT NOT NULL DEFAULT '{}'`)
  await addColumn(sql, `ALTER TABLE day_list_history_items ADD COLUMN key_name TEXT NOT NULL DEFAULT ''`)
  await backfillHistoryKeys(sql)
  await allowElectricGuitar(sql)
  await backfillElectricGuitar(sql)
  await ensureOwnerAccount(sql)
  await backfillUsernames(sql)
  try {
    await sql.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username ON users(username)`)
  } catch {
    // Older rows may still collide briefly; create/update checks keep new usernames unique.
  }
  await backfillCreators(sql)
  await sql.exec(`CREATE INDEX IF NOT EXISTS idx_songs_creator ON songs(creator_id)`)
  await seedServices(sql)
  await applySaturdayList20261107(sql)
  await applyWednesdayList20261111(sql)
  await applyWednesdayList20261125(sql)
  await applySundayList20261206(sql)
  await applySaturdayList20261205(sql)
  await applySundayList20261206AbreMisOjos(sql)
  await applySundayList20261206CuanGrande(sql)
  await applyWednesdayList20261209(sql)
  await applyWednesdayList20261223(sql)
  await applyPcoCatalog(sql)
  await applySongRelevancy(sql)
  await syncEvergreenListTitles(sql)
}

/** Rename evergreen lists to `Miércoles (11 nov 2026)` from weekday + service_date. */
async function syncEvergreenListTitles(sql: Sql): Promise<void> {
  const rows = await sql.all<{ id: string; weekday: number; service_date: string | null }>(
    `SELECT id, evergreen_weekday AS weekday, service_date FROM setlists WHERE evergreen_weekday IS NOT NULL`,
  )
  const today = new Date()
  for (const row of rows) {
    const name = serviceListTitle(Number(row.weekday), row.service_date, today)
    await sql.run(`UPDATE setlists SET name = ? WHERE id = ?`, [name, row.id])
  }
}

/**
 * The owner always exists with its username. Its password is never in the code:
 * set it in the database with `npm run db:set-password -- jsanchezch`.
 */
async function ensureOwnerAccount(sql: Sql): Promise<void> {
  await sql.run(
    `INSERT OR IGNORE INTO users (id, name, username, role) VALUES (?, ?, ?, 'owner')`,
    [OWNER_ID, OWNER_NAME, OWNER_USERNAME],
  )
  await sql.run(`UPDATE users SET username = ? WHERE id = ? AND (username IS NULL OR TRIM(username) = '')`, [
    OWNER_USERNAME,
    OWNER_ID,
  ])
}

async function backfillUsernames(sql: Sql): Promise<void> {
  const missing = await sql.all<{ id: string }>(
    `SELECT id FROM users WHERE username IS NULL OR TRIM(username) = ''`,
  )
  for (const person of missing) {
    let username = person.id
    let n = 2
    while (
      await sql.get(
        `SELECT id FROM users WHERE username = ? COLLATE NOCASE AND id != ?`,
        [username, person.id],
      )
    ) {
      username = `${person.id}-${n}`
      n += 1
    }
    await sql.run(`UPDATE users SET username = ? WHERE id = ?`, [username, person.id])
  }
}

/** Catalog rows came from seed, import, or scripts, so they belong to the owner. Copies and own songs keep the person who made them. */
async function backfillCreators(sql: Sql): Promise<void> {
  await sql.run(
    `UPDATE songs SET creator_id = CASE
       WHEN origin = 'catalog' THEN ?
       WHEN EXISTS (SELECT 1 FROM users u WHERE u.id = songs.owner_id) THEN owner_id
       ELSE ?
     END
     WHERE creator_id IS NULL OR creator_id = ''`,
    [OWNER_ID, OWNER_ID],
  )
}

async function allowElectricGuitar(sql: Sql): Promise<void> {
  const pending = await sql.get<{ name: string }>(
    `SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'instrument_parts_next'`,
  )
  if (pending) {
    const currentRows = await sql.get<{ n: number }>(`SELECT COUNT(*) AS n FROM instrument_parts`)
    const savedRows = await sql.get<{ n: number }>(`SELECT COUNT(*) AS n FROM instrument_parts_next`)
    if (Number(savedRows?.n ?? 0) > 0 && Number(currentRows?.n ?? 0) === 0) {
      await sql.exec(`DROP TABLE instrument_parts`)
      await sql.exec(`ALTER TABLE instrument_parts_next RENAME TO instrument_parts`)
    } else {
      await sql.exec(`DROP TABLE instrument_parts_next`)
    }
  }
  const row = await sql.get<{ definition: string }>(
    `SELECT sql AS definition FROM sqlite_master WHERE type = 'table' AND name = 'instrument_parts'`,
  )
  if (row?.definition?.includes('electric_guitar')) return
  await sql.transaction(async (tx) => {
    await tx.exec(PARTS_TABLE)
    await tx.exec(
      `INSERT INTO instrument_parts_next (song_id, instrument, source_text, revision)
       SELECT song_id, instrument, source_text, revision FROM instrument_parts`,
    )
    await tx.exec(`DROP TABLE instrument_parts`)
    await tx.exec(`ALTER TABLE instrument_parts_next RENAME TO instrument_parts`)
  })
}

async function backfillElectricGuitar(sql: Sql): Promise<void> {
  await sql.run(
    `INSERT INTO instrument_parts (song_id, instrument, source_text, revision)
     SELECT s.id, 'electric_guitar',
       COALESCE(
         (SELECT g.source_text FROM instrument_parts g WHERE g.song_id = s.id AND g.instrument = 'guitar'),
         s.catalog_source,
         ''
       ),
       1
     FROM songs s
     WHERE NOT EXISTS (
       SELECT 1 FROM instrument_parts e
       WHERE e.song_id = s.id AND e.instrument = 'electric_guitar'
     )`,
  )
}

/** Older snapshots stored only the transpose. Fill the key from the chart as it is now. */
async function backfillHistoryKeys(sql: Sql): Promise<void> {
  const rows = await sql.all<{ history_id: string; position: number; song_id: string; semitones: number }>(
    `SELECT history_id, position, song_id, semitones FROM day_list_history_items WHERE key_name = ''`,
  )
  for (const row of rows) {
    const song = await sql.get<{ key_name: string }>(`SELECT key_name FROM songs WHERE id = ?`, [row.song_id])
    const key = song?.key_name ? transposedKeyName(song.key_name, Number(row.semitones) || 0) : ''
    if (!key || key === '—') continue
    await sql.run(`UPDATE day_list_history_items SET key_name = ? WHERE history_id = ? AND position = ?`, [
      key,
      row.history_id,
      row.position,
    ])
  }
}

async function addColumn(sql: Sql, statement: string): Promise<void> {
  try {
    await sql.run(statement)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (/duplicate column/i.test(message)) return
    throw error
  }
}

export async function seedCatalog(sql: Sql, files: CatalogFile[]): Promise<number> {
  await ensureSchema(sql)
  const now = new Date().toISOString()
  let added = 0
  for (const file of files) {
    const removed = await sql.get(`SELECT id FROM deleted_songs WHERE id = ?`, [file.id])
    if (removed) continue
    const meta = chartMeta(file.sourceText, file.id)
    const inserted = await insertIgnore(sql, `INSERT OR IGNORE INTO songs (
      id, title, artist, composer, key_name, source, lyrics_text, origin, catalog_id,
      owner_id, creator_id, shared, hidden, catalog_source, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'catalog', NULL, ?, ?, 0, 0, ?, ?, ?)`, [
      file.id,
      meta.title,
      meta.artist,
      meta.composer,
      meta.key,
      meta.source,
      meta.lyrics,
      OWNER_ID,
      OWNER_ID,
      file.sourceText,
      now,
      now,
    ])
    if (inserted) added += 1
    for (const instrument of INSTRUMENTS) {
      await sql.run(
        `INSERT OR IGNORE INTO instrument_parts (song_id, instrument, source_text) VALUES (?, ?, ?)`,
        [file.id, instrument, file.sourceText],
      )
    }
  }
  await seedServices(sql)
  await applySongRelevancy(sql)
  return added
}

async function seedServices(sql: Sql): Promise<void> {
  const flag = await sql.get<{ value: string }>(`SELECT value FROM app_meta WHERE key = 'services_seeded'`)
  if (flag) return
  let position = 0
  const today = new Date()
  for (const list of SERVICE_LISTS) {
    await sql.run(`INSERT OR IGNORE INTO service_days (weekday) VALUES (?)`, [list.weekday])
    await sql.run(
      `INSERT OR IGNORE INTO setlists (id, name, evergreen_weekday, service_date, position) VALUES (?, ?, ?, NULL, ?)`,
      [list.id, serviceListTitle(list.weekday, null, today), list.weekday, position],
    )
    position += 1
  }
  await sql.run(`INSERT OR IGNORE INTO app_meta (key, value) VALUES ('services_seeded', '1')`)
}

async function insertIgnore(sql: Sql, statement: string, params: SqlValue[]): Promise<boolean> {
  const before = await sql.get<{ n: number }>(`SELECT COUNT(*) AS n FROM songs`)
  await sql.run(statement, params)
  const after = await sql.get<{ n: number }>(`SELECT COUNT(*) AS n FROM songs`)
  return (after?.n ?? 0) > (before?.n ?? 0)
}

export function quote(value: string): string {
  return `'${value.replace(/'/g, "''")}'`
}

/** Leaves creator_id out so the file also runs on a D1 that predates the column; the Worker backfills it on boot. */
export function renderSeedSql(files: CatalogFile[]): string {
  const now = new Date().toISOString()
  const lines = [SCHEMA.trim(), '']
  lines.push(
    `INSERT OR IGNORE INTO users (id, name, username, role) VALUES (${quote(OWNER_ID)}, ${quote(OWNER_NAME)}, ${quote(OWNER_USERNAME)}, 'owner');`,
  )
  for (const file of files) {
    const meta = chartMeta(file.sourceText, file.id)
    lines.push(`INSERT OR IGNORE INTO songs (
      id, title, artist, composer, key_name, source, lyrics_text, origin, catalog_id,
      owner_id, shared, hidden, catalog_source, created_at, updated_at
    ) SELECT
      ${quote(file.id)}, ${quote(meta.title)}, ${quote(meta.artist)}, ${quote(meta.composer)},
      ${quote(meta.key)}, ${quote(meta.source)}, ${quote(meta.lyrics)}, 'catalog', NULL,
      ${quote(OWNER_ID)}, 0, 0, ${quote(file.sourceText)}, ${quote(now)}, ${quote(now)}
    WHERE NOT EXISTS (SELECT 1 FROM deleted_songs WHERE id = ${quote(file.id)});`)
    for (const instrument of INSTRUMENTS) {
      lines.push(
        `INSERT OR IGNORE INTO instrument_parts (song_id, instrument, source_text) SELECT ${quote(file.id)}, ${quote(instrument)}, ${quote(file.sourceText)} WHERE NOT EXISTS (SELECT 1 FROM deleted_songs WHERE id = ${quote(file.id)});`,
      )
    }
  }
  const today = new Date()
  SERVICE_LISTS.forEach((list, position) => {
    lines.push(`INSERT OR IGNORE INTO service_days (weekday) VALUES (${list.weekday});`)
    lines.push(
      `INSERT OR IGNORE INTO setlists (id, name, evergreen_weekday, service_date, position) VALUES (${quote(list.id)}, ${quote(serviceListTitle(list.weekday, null, today))}, ${list.weekday}, NULL, ${position});`,
    )
  })
  lines.push(`INSERT OR IGNORE INTO app_meta (key, value) VALUES ('services_seeded', '1');`)
  lines.push('')
  return lines.join('\n')
}
