/** A service list already stored, shaped like the body `PUT /api/setlists` accepts. */
export type StoredSetlist = {
  id: string
  name: string
  items: { songId: string; semitones: number }[]
  evergreen?: { weekday?: number; serviceDate?: string | null }
}

/**
 * `PUT /api/setlists` replaces every list. A client that only has one of them
 * (an old tab, a save that started before the others loaded) would otherwise
 * delete the rest. Keep a dated service list when its day is still on and the
 * incoming save does not mention that list.
 */
export function listsForReplace(existing: StoredSetlist[], incoming: StoredSetlist[], days: number[]): StoredSetlist[] {
  const mentionedIds = new Set<string>()
  const mentionedDays = new Set<number>()
  for (const list of incoming) {
    if (!list?.id || !list.name) continue
    mentionedIds.add(list.id)
    const weekday = list.evergreen?.weekday
    if (typeof weekday === 'number') mentionedDays.add(weekday)
  }
  const kept = existing.filter((list) => {
    const weekday = list.evergreen?.weekday
    if (typeof weekday !== 'number' || !days.includes(weekday)) return false
    if (mentionedIds.has(list.id) || mentionedDays.has(weekday)) return false
    return list.items.length > 0
  })
  return [...incoming, ...kept]
}
