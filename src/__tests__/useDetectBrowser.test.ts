import { renderHook } from '@testing-library/react'
import { useDetectBrowser } from '../hooks/useDetectBrowser'

describe('useDetectBrowser', () => {
  const originalUserAgent = navigator.userAgent

  afterEach(() => {
    Object.defineProperty(navigator, 'userAgent', {
      value: originalUserAgent,
      configurable: true,
    })
  })

  function setUA(ua: string) {
    Object.defineProperty(navigator, 'userAgent', { value: ua, configurable: true })
  }

  it('returns chrome for Chrome UA', () => {
    setUA(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    )
    const { result } = renderHook(() => useDetectBrowser())
    expect(result.current).toBe('chrome')
  })

  it('returns other for Edge UA (contains Chrome but also Edg)', () => {
    setUA(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 Edg/124.0.0.0'
    )
    const { result } = renderHook(() => useDetectBrowser())
    expect(result.current).toBe('other')
  })

  it('returns other for Firefox UA', () => {
    setUA('Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0')
    const { result } = renderHook(() => useDetectBrowser())
    expect(result.current).toBe('other')
  })

  it('returns other for Safari UA', () => {
    setUA(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15'
    )
    const { result } = renderHook(() => useDetectBrowser())
    expect(result.current).toBe('other')
  })
})
