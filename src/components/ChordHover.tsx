import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { hasInstrumentChord, InstrumentChord } from '@/components/InstrumentCharts'
import type { InstrumentId } from '@/lib/instruments'
import { cn } from '@/lib/utils'

/**
 * Chord name in the chart. Hover, focus, or a tap shows that chord
 * on the instrument the reader has selected.
 */
export function ChordSymbol({
  name,
  shapeName,
  instrument,
  shapeId,
  className,
  children,
}: {
  name: string
  /** Letter spelling used to look up the diagram, including a chosen shape. */
  shapeName: string
  instrument?: InstrumentId
  shapeId?: string
  className?: string
  children?: ReactNode
}) {
  const tooltipId = useId()
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [place, setPlace] = useState<{ left: number; top: number; above: boolean } | null>(null)
  const touched = useRef(false)
  const hideTimer = useRef<number | null>(null)
  const canChart = instrument != null && instrument !== 'drums' && hasInstrumentChord(instrument, shapeName)

  function clearHide() {
    if (hideTimer.current != null) {
      window.clearTimeout(hideTimer.current)
      hideTimer.current = null
    }
  }

  function show(target: HTMLElement) {
    if (!canChart || !instrument) return
    clearHide()
    const rect = target.getBoundingClientRect()
    const width = instrument === 'piano' ? 188 : 120
    const height = instrument === 'piano' ? 120 : 150
    const left = Math.max(width / 2 + 8, Math.min(rect.left + rect.width / 2, window.innerWidth - width / 2 - 8))
    const roomAbove = rect.top - 8
    const roomBelow = window.innerHeight - rect.bottom - 8
    const above = roomAbove >= height || roomAbove >= roomBelow
    setPlace({ left, top: above ? rect.top - 6 : rect.bottom + 6, above })
    setOpen(true)
  }

  function hide() {
    clearHide()
    touched.current = false
    setPinned(false)
    setOpen(false)
  }

  function scheduleHide() {
    clearHide()
    hideTimer.current = window.setTimeout(() => setOpen(false), 80)
  }

  useEffect(() => {
    return () => {
      if (hideTimer.current != null) window.clearTimeout(hideTimer.current)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const close = () => hide()
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open])

  useEffect(() => {
    if (!pinned) return
    const close = (event: PointerEvent) => {
      if (event.target instanceof Element && event.target.closest(`[data-chord-symbol="${tooltipId}"]`)) return
      hide()
    }
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [pinned, tooltipId])

  return (
    <span
      data-chord-symbol={tooltipId}
      className={cn(className, canChart && 'cursor-default focus-visible:ring-2 focus-visible:ring-ring')}
      tabIndex={canChart ? 0 : undefined}
      aria-describedby={open ? tooltipId : undefined}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'mouse' || touched.current) return
        show(event.currentTarget)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse' || pinned || touched.current) return
        scheduleHide()
      }}
      onFocus={(event) => {
        if (event.target !== event.currentTarget) return
        show(event.currentTarget)
      }}
      onBlur={(event) => {
        if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return
        hide()
      }}
      onPointerUp={(event) => {
        if (!canChart || event.pointerType === 'mouse') return
        touched.current = true
        if (event.target instanceof Element && event.target.closest('button')) return
        if (open && pinned) {
          hide()
          return
        }
        show(event.currentTarget)
        setPinned(true)
      }}
    >
      {name}
      {children}
      {open && place && canChart && instrument &&
        createPortal(
          <span
            id={tooltipId}
            role="tooltip"
            style={{
              left: place.left,
              top: place.top,
              transform: place.above ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
            }}
            className="pointer-events-none fixed z-50 rounded-xl border bg-popover px-1.5 pt-1 pb-1.5 shadow-lg"
          >
            <InstrumentChord instrument={instrument} name={shapeName} shapeId={shapeId} size="lg" />
          </span>,
          document.body,
        )}
    </span>
  )
}
