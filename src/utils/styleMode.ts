// ── Style module: classic / paper (紙墨編輯風) ──
// Orthogonal to light/dark theme: sets a `data-style` attribute on <html>
// (drives the CSS-variable remap layer in index.css) and dispatches a
// `kanban:style-change` event so color-palette components (GanttPage) can
// re-render with style-aware colors. Classic mode = no attribute = zero
// visual change anywhere.

import { useState, useEffect } from 'react'

export type StyleMode = 'classic' | 'paper'

const STORAGE_KEY = 'kanban_style'
const FONT_LINK_ID = 'kanban-paper-fonts'
// Noto Serif TC for the paper style; injected only while paper is active so
// classic users never pay for it. Offline fallback: Songti TC (macOS system).
const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@400;600;700&display=swap'

export function getStyle(): StyleMode {
  return localStorage.getItem(STORAGE_KEY) === 'paper' ? 'paper' : 'classic'
}

/** Inject/remove the serif webfont link so only paper mode loads it. */
function syncFontLink(paper: boolean): void {
  const existing = document.getElementById(FONT_LINK_ID) as HTMLLinkElement | null
  if (paper && !existing) {
    const link = document.createElement('link')
    link.id = FONT_LINK_ID
    link.rel = 'stylesheet'
    link.href = FONT_HREF
    document.head.appendChild(link)
  } else if (!paper && existing) {
    existing.remove()
  }
}

export function applyStyle(style: StyleMode): void {
  if (style === 'paper') {
    document.documentElement.setAttribute('data-style', 'paper')
  } else {
    document.documentElement.removeAttribute('data-style')
  }
  syncFontLink(style === 'paper')
  window.dispatchEvent(new CustomEvent('kanban:style-change', { detail: style }))
}

export function setStyle(style: StyleMode): void {
  localStorage.setItem(STORAGE_KEY, style)
  applyStyle(style)
}

export function toggleStyle(): void {
  setStyle(getStyle() === 'paper' ? 'classic' : 'paper')
}

// Run ASAP (before first paint) — index.html's pre-paint script already set
// the attribute; this keeps the font link and event consumers in sync.
applyStyle(getStyle())

/** React hook: current style + toggle. Re-renders on style change anywhere. */
export function useStyle(): [StyleMode, () => void] {
  const [style, setStyleState] = useState<StyleMode>(getStyle())
  useEffect(() => {
    const handler = (e: Event) => setStyleState((e as CustomEvent<StyleMode>).detail)
    window.addEventListener('kanban:style-change', handler)
    return () => window.removeEventListener('kanban:style-change', handler)
  }, [])
  return [style, () => toggleStyle()]
}