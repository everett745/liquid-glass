import type { Mode } from './types'

export type BrowserType = 'chrome' | 'other'

export function detectBrowser(): BrowserType {
  if (typeof navigator === 'undefined') return 'other'
  const ua = navigator.userAgent
  return ua.includes('Chrome') && !ua.includes('Edg') ? 'chrome' : 'other'
}

export function resolveMode(mode: Mode = 'auto'): 'svg' | 'webgl' | 'css' {
  const browser = detectBrowser()

  if (mode === 'auto') return browser === 'chrome' ? 'svg' : 'css'
  if (mode === 'svg' || mode === 'webgl' || mode === 'css') return mode
  return 'css'
}
