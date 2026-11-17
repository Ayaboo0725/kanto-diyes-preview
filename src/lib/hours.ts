import { useEffect, useState } from 'react'
import type { Slot } from '../data/restaurant'

/** Current time in Saipan (ChST, UTC+10, no DST) */
export function saipanNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Pacific/Saipan',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return { weekday: get('weekday'), minutes: Number(get('hour')) * 60 + Number(get('minute')) }
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

export function fmt(hhmm: string) {
  const mins = toMin(hhmm) % (24 * 60)
  const h = Math.floor(mins / 60)
  const m = mins % 60
  if (hhmm === '24:00') return 'midnight'
  const suffix = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return m ? `${h12}:${String(m).padStart(2, '0')}${suffix}` : `${h12}${suffix}`
}

export function slotsLabel(slots: Slot[]) {
  return slots.map((s) => `${fmt(s.open)}–${fmt(s.close)}`).join(' · ')
}

export type OpenState = { open: boolean; label: string }

export function openState(slots: Slot[], date = new Date()): OpenState {
  const { minutes } = saipanNow(date)
  for (const s of slots) {
    const o = toMin(s.open)
    const c = toMin(s.close)
    if (minutes >= o && minutes < c) {
      const left = c - minutes
      return { open: true, label: left <= 45 ? `Open · closes soon (${fmt(s.close)})` : `Open now · until ${fmt(s.close)}` }
    }
  }
  const next = slots.find((s) => toMin(s.open) > minutes)
  return { open: false, label: next ? `Closed · opens ${fmt(next.open)}` : `Closed · opens ${fmt(slots[0].open)} tomorrow` }
}

export function useOpenState(slots: Slot[]) {
  const [state, setState] = useState(() => openState(slots))
  useEffect(() => {
    const id = window.setInterval(() => setState(openState(slots)), 30_000)
    return () => window.clearInterval(id)
  }, [slots])
  return state
}
