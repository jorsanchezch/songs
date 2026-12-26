import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  ListMusic,
  Loader2,
  Music,
  Plus,
  RefreshCw,
  Search,
  Shield,
} from 'lucide-react'
import { Kbd, ShortcutLegend } from '@/components/KeyHint'
import { SongMark } from '@/components/SongMark'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { foldQuery } from '@/lib/songQuery'
import { Input } from '@/components/ui/input'
import { Select, type SelectOption } from '@/components/ui/select'
import { UserBadge } from '@/components/UserBadge'
import { useSongs } from '@/hooks/useSongs'
import { useUser } from '@/hooks/useUser'
import { can, isStaff } from '@/lib/access'
import type { Song } from '@/lib/types'

const PAGE_SIZE = 50

type SortOrder = 'title' | 'title-desc' | 'artist' | 'key' | 'relevancy'
type RelevancySourceFilter = '' | 'pco' | 'history' | 'none'
type RelevancyAgeFilter = '' | '90' | '365' | '1095' | 'older' | 'high'

const SORT_OPTIONS: SelectOption<SortOrder>[] = [
  { value: 'title', label: 'Alfabético' },
  { value: 'title-desc', label: 'Alfabético Z–A' },
  { value: 'artist', label: 'Por artista' },
  { value: 'key', label: 'Por tono' },
  { value: 'relevancy', label: 'Más relevantes' },
]

const SOURCE_OPTIONS: SelectOption<RelevancySourceFilter>[] = [
  { value: '', label: 'Toda relevancia' },
  { value: 'pco', label: 'Planning Center' },
  { value: 'history', label: 'Listas guardadas' },
  { value: 'none', label: 'Sin fecha' },
]

const AGE_OPTIONS: SelectOption<RelevancyAgeFilter>[] = [
  { value: '', label: 'Cualquier fecha' },
  { value: '90', label: 'Últimos 90 días' },
  { value: '365', label: 'Último año' },
  { value: '1095', label: 'Últimos 3 años' },
  { value: 'older', label: 'Más de 3 años' },
  { value: 'high', label: 'Puntaje 90+' },
]

/** Exact when picked from the list, partial while typing. */
function artistMatches(name: string, filter: string, known: string[]) {
  if (known.includes(filter)) return name === filter
  return name.toLocaleLowerCase('es').includes(filter.trim().toLocaleLowerCase('es'))
}

export function LibraryView() {
  const navigate = useNavigate()
  const user = useUser()
  const { state, reload, revealHidden } = useSongs()
  const [query, setQuery] = useState('')
  const [artist, setArtist] = useState('')
  const [keyName, setKeyName] = useState('')
  const [relevancySource, setRelevancySource] = useState<RelevancySourceFilter>('')
  const [relevancyAge, setRelevancyAge] = useState<RelevancyAgeFilter>('')
  const [sortOrder, setSortOrder] = useState<SortOrder>('title')
  const [page, setPage] = useState(0)

  const songs = state.status === 'ready' ? state.songs : []
  const artists = useMemo(
    () => [...new Set(songs.map((song) => song.artist).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es')),
    [songs],
  )
  const keys = useMemo(
    () => [...new Set(songs.map((song) => song.key).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es')),
    [songs],
  )

  const visible = useMemo(() => {
    const today = localToday()
    const filtered = songs.filter((song) => {
      if (artist && !artistMatches(song.artist, artist, artists)) return false
      if (keyName && song.key !== keyName) return false
      if (!sourceMatches(song, relevancySource)) return false
      if (!ageMatches(song, relevancyAge, today)) return false
      const needle = foldQuery(query.trim())
      if (!needle) return true
      return foldQuery(songSearchText(song)).includes(needle)
    })
    return [...filtered].sort((a, b) => compareSongs(a, b, sortOrder))
  }, [songs, artist, artists, keyName, query, relevancyAge, relevancySource, sortOrder])

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount - 1)
  const pageSongs = visible.slice(currentPage * PAGE_SIZE, currentPage * PAGE_SIZE + PAGE_SIZE)
  const filtered = Boolean(query.trim() || artist || keyName || relevancySource || relevancyAge)

  useEffect(() => {
    setPage(0)
  }, [query, artist, keyName, relevancyAge, relevancySource, sortOrder])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select')) return
      if (!visible.length) return
      event.preventDefault()
      const song = event.key === 'ArrowRight' ? visible[0] : visible[visible.length - 1]
      if (!song) return
      navigate(`/c/${encodeURIComponent(song.id)}`)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, visible])

  return (
    <div className="min-h-svh pb-10">
      <header className="relative z-40 overflow-visible border-b bg-card/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[52.8rem] items-center gap-3 px-4 py-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Music className="size-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-tight">Songbook</h1>
            <p className="text-sm text-muted-foreground">
              {state.status === 'ready' ? songCounter(songs.length, visible.length, filtered) : 'Acordes para cantar'}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <UserBadge />
            {isStaff(user) && (
              <Button asChild variant="outline">
                <Link to="/admin">
                  <Shield className="size-4" />
                  Admin
                </Link>
              </Button>
            )}
            <Button asChild variant="outline">
              <Link to="/estudio">
                <GraduationCap className="size-4" />
                Estudio
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/listas">
                <ListMusic className="size-4" />
                Listas
              </Link>
            </Button>
            <Button asChild>
              <Link to="/nueva">
                <Plus className="size-4" />
                Agregar
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[52.8rem] px-4 py-4">
        <div className="mb-4 flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/agregar/enlaces">Varios enlaces</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/agregar/sugerencias">Sugerir cifras</Link>
          </Button>
        </div>
        {state.status === 'loading' && (
          <div className="flex flex-col items-center gap-3 py-24 text-muted-foreground" role="status">
            <Loader2 className="size-8 animate-spin" />
            <p>Cargando canciones…</p>
          </div>
        )}

        {state.status === 'error' && (
          <div className="mx-auto max-w-md py-16 text-center">
            <p className="mb-2 font-medium text-destructive">No se pudieron cargar las canciones</p>
            <p className="mb-6 text-sm text-muted-foreground">{state.message}</p>
            <Button onClick={() => void reload()}>
              <RefreshCw className="size-4" />
              Reintentar
            </Button>
          </div>
        )}

        {state.status === 'ready' && (
          <>
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar nombre, artista, letra, fecha o puntaje"
                className="pl-9"
                aria-label="Buscar canciones"
              />
            </div>
            {state.needsSeed && (
              <p className="mb-3 text-sm text-muted-foreground">
                La base no tiene canciones. En local se cargan solas. Con D1, sigue la carga única del README.
              </p>
            )}
            {state.hiddenCount > 0 && can(user, 'update') && (
              <div className="mb-3">
                <Button variant="outline" size="sm" onClick={() => void revealHidden()}>
                  Mostrar ocultas ({state.hiddenCount})
                </Button>
              </div>
            )}
            <div className="mb-4 flex flex-wrap gap-2">
              <Combobox
                value={artist}
                onChange={setArtist}
                suggestions={artists}
                placeholder="Todos los artistas"
                clearLabel="Quitar filtro de artista"
                aria-label="Filtrar por artista"
                className="min-w-40 flex-1"
                inputClassName="text-sm"
              />
              <Select
                value={keyName}
                onValueChange={setKeyName}
                options={[{ value: '', label: 'Todos los tonos' }, ...keys.map((name) => ({ value: name, label: name }))]}
                aria-label="Filtrar por tono"
                className="w-40"
              />
              <Select
                value={relevancySource}
                onValueChange={setRelevancySource}
                options={SOURCE_OPTIONS}
                aria-label="Filtrar por origen de relevancia"
                className="w-44"
              />
              <Select
                value={relevancyAge}
                onValueChange={setRelevancyAge}
                options={AGE_OPTIONS}
                aria-label="Filtrar por fecha o puntaje"
                className="w-44"
              />
              <Select
                value={sortOrder}
                onValueChange={setSortOrder}
                options={SORT_OPTIONS}
                aria-label="Ordenar canciones"
                className="w-40"
              />
            </div>

            {visible.length > 0 && (
              <ShortcutLegend
                className="mb-3"
                items={[
                  {
                    id: 'last',
                    keys: <Kbd>⌘←</Kbd>,
                    label: filtered ? 'Última visible' : 'Última canción',
                  },
                  {
                    id: 'first',
                    keys: <Kbd>⌘→</Kbd>,
                    label: filtered ? 'Primera visible' : 'Primera canción',
                  },
                ]}
              />
            )}

            {visible.length === 0 ? (
              <p className="py-16 text-center text-muted-foreground">Ninguna canción coincide.</p>
            ) : (
              <>
                <ul className="divide-y overflow-hidden rounded-xl border bg-card">
                  {pageSongs.map((song, index) => {
                    const sequence = currentPage * PAGE_SIZE + index + 1
                    return (
                      <li key={song.id}>
                        <Link
                          to={`/c/${encodeURIComponent(song.id)}`}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-accent/60"
                        >
                          <span
                            className="w-7 shrink-0 text-right text-xs tabular-nums text-muted-foreground/70"
                            aria-hidden
                          >
                            {sequence}
                          </span>
                          <SongMark songId={song.id} />
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="font-medium">{song.title}</span>
                              {song.origin === 'catalog' && song.hasCopy ? (
                                <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">
                                  Tienes copia
                                </span>
                              ) : null}
                            </span>
                            <span className="block text-sm text-muted-foreground">{songNote(song, user.id)}</span>
                          </span>
                          {song.lastScheduled ? (
                            <span className="hidden shrink-0 text-right text-xs tabular-nums text-muted-foreground sm:block">
                              {formatScheduled(song.lastScheduled)}
                              {song.relevancyScore ? ` · ${song.relevancyScore}` : ''}
                            </span>
                          ) : null}
                          {song.key && (
                            <span className="rounded-md bg-primary/10 px-2 py-1 text-sm font-semibold text-primary">
                              {song.key}
                            </span>
                          )}
                        </Link>
                      </li>
                    )
                  })}
                </ul>

                {pageCount > 1 && (
                  <div className="mt-3 flex items-center justify-center gap-3 text-sm text-muted-foreground">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={currentPage <= 0}
                      onClick={() => setPage((value) => Math.max(0, value - 1))}
                      aria-label="Página anterior"
                    >
                      <ChevronLeft className="size-4" />
                    </Button>
                    <span className="tabular-nums">
                      {currentPage + 1} / {pageCount}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={currentPage >= pageCount - 1}
                      onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))}
                      aria-label="Página siguiente"
                    >
                      <ChevronRight className="size-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>
    </div>
  )
}

function songCounter(total: number, visible: number, filtered: boolean): string {
  if (filtered && visible !== total) return `${visible} de ${total}`
  return `${total} canciones`
}

function localToday(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function daysBetween(from: string, to: string): number {
  const start = Date.parse(`${from}T00:00:00`)
  const end = Date.parse(`${to}T00:00:00`)
  if (!Number.isFinite(start) || !Number.isFinite(end)) return Number.POSITIVE_INFINITY
  return Math.round((end - start) / 86_400_000)
}

function sourceMatches(song: Song, filter: RelevancySourceFilter): boolean {
  if (!filter) return true
  if (filter === 'none') return !song.lastScheduled
  return song.relevancySource === filter
}

function ageMatches(song: Song, filter: RelevancyAgeFilter, today: string): boolean {
  if (!filter) return true
  if (filter === 'high') return (song.relevancyScore ?? 0) >= 90
  if (!song.lastScheduled) return false
  const days = daysBetween(song.lastScheduled, today)
  if (filter === 'older') return days > 1095
  return days <= Number(filter)
}

function relevancySourceLabel(song: Song): string {
  if (!song.lastScheduled) return ''
  return song.relevancySource === 'history' ? 'lista listas guardadas' : 'Planning Center'
}

function songSearchText(song: Song): string {
  const date = song.lastScheduled ? `${song.lastScheduled} ${formatScheduled(song.lastScheduled)}` : ''
  const score = song.relevancyScore ? String(song.relevancyScore) : ''
  return `${song.title} ${song.artist} ${song.lyricsText} ${date} ${score} ${relevancySourceLabel(song)}`
}

function compareSongs(a: Song, b: Song, order: SortOrder): number {
  if (order === 'title') return a.title.localeCompare(b.title, 'es')
  if (order === 'title-desc') return b.title.localeCompare(a.title, 'es')
  if (order === 'artist') {
    return (
      (a.artist || '').localeCompare(b.artist || '', 'es') || a.title.localeCompare(b.title, 'es')
    )
  }
  if (order === 'relevancy') {
    return (
      (b.relevancyScore ?? 0) - (a.relevancyScore ?? 0) ||
      (b.lastScheduled || '').localeCompare(a.lastScheduled || '') ||
      a.title.localeCompare(b.title, 'es')
    )
  }
  return (a.key || '').localeCompare(b.key || '', 'es') || a.title.localeCompare(b.title, 'es')
}

function formatScheduled(iso: string): string {
  const date = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })
}

function songNote(song: Song, userId: string): string {
  const artist = song.artist || 'Sin artista'
  if (song.origin === 'catalog' || !song.origin) {
    if (!song.lastScheduled) return artist
    const source = song.relevancySource === 'history' ? 'lista' : 'Planning Center'
    return `${artist} · ${formatScheduled(song.lastScheduled)} · ${source}`
  }
  if (song.ownerId === userId) {
    const kind = song.origin === 'copy' ? 'Tu copia' : 'Tuya'
    return song.shared ? `${artist} · ${kind} · Compartida` : `${artist} · ${kind}`
  }
  if (song.shared) return `${artist} · Compartida · ${song.ownerName || 'otra persona'}`
  return `${artist} · Copia de ${song.ownerName || 'otra persona'}`
}
