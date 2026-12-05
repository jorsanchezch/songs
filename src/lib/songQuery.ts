/** Compare typed names without accents, so "cuan" matches "Cuán". */
export function foldQuery(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es')
}

export function matchesTypedSong(title: string, artist: string, query: string, extra = ''): boolean {
  const needle = foldQuery(query.trim())
  if (!needle) return false
  return foldQuery(`${title} ${artist} ${extra}`).includes(needle)
}
