import { churchToday } from './dayListArchive.ts'
import { PCO_RELEVANCY } from './pcoRelevancyData.ts'
import { runBatches, type Sql, type SqlStatement } from './sql.ts'

const THREE_YEARS_DAYS = 365 * 3

export function relevancyScore(lastScheduled: string, asOf = churchToday()): number {
  if (!lastScheduled) return 0
  const days = daysBetween(lastScheduled, asOf)
  if (days <= 0) return 100
  if (days >= THREE_YEARS_DAYS) return 1
  return Math.max(1, Math.round(100 * (1 - days / THREE_YEARS_DAYS)))
}

/**
 * Recency uses the later of the Planning Center last-scheduled date and the
 * church's own saved lists. New songs and list changes recompute from that history.
 */
export async function applySongRelevancy(sql: Sql, asOf = churchToday()): Promise<void> {
  const pcoBySong = new Map<string, string>()
  for (const row of PCO_RELEVANCY) {
    const previous = pcoBySong.get(row.songId)
    if (!previous || row.lastScheduled > previous) pcoBySong.set(row.songId, row.lastScheduled)
  }

  const history = await sql.all<{ song_id: string; service_date: string }>(
    `SELECT i.song_id, h.service_date
     FROM day_list_history_items i
     JOIN day_list_history h ON h.id = i.history_id
     UNION ALL
     SELECT i.song_id, s.service_date
     FROM setlist_items i
     JOIN setlists s ON s.id = i.setlist_id
     WHERE s.service_date IS NOT NULL AND s.service_date != ''`,
  )
  const historyBySong = new Map<string, string>()
  for (const row of history) {
    const previous = historyBySong.get(row.song_id)
    if (!previous || row.service_date > previous) historyBySong.set(row.song_id, row.service_date)
  }

  const songs = await sql.all<{
    id: string
    last_scheduled: string
    relevancy_score: number
    relevancy_source: string
  }>(`SELECT id, last_scheduled, relevancy_score, relevancy_source FROM songs`)
  const updates: SqlStatement[] = []
  for (const song of songs) {
    const pcoDate = pcoBySong.get(song.id) ?? ''
    const historyDate = historyBySong.get(song.id) ?? ''
    const lastScheduled = laterDate(pcoDate, historyDate)
    const source = !lastScheduled ? '' : historyDate && historyDate >= pcoDate ? 'history' : 'pco'
    const score = relevancyScore(lastScheduled, asOf)
    if (
      song.last_scheduled === lastScheduled &&
      Number(song.relevancy_score) === score &&
      song.relevancy_source === source
    ) {
      continue
    }
    updates.push({
      sql: `UPDATE songs SET last_scheduled = ?, relevancy_score = ?, relevancy_source = ? WHERE id = ?`,
      params: [lastScheduled, score, source, song.id],
    })
  }
  await runBatches(sql, updates)
}

function laterDate(a: string, b: string): string {
  if (!a) return b
  if (!b) return a
  return a >= b ? a : b
}

function daysBetween(from: string, to: string): number {
  const start = Date.parse(`${from}T00:00:00Z`)
  const end = Date.parse(`${to}T00:00:00Z`)
  if (!Number.isFinite(start) || !Number.isFinite(end)) return THREE_YEARS_DAYS
  return Math.round((end - start) / 86_400_000)
}
