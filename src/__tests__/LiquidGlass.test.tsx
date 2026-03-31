import React from 'react'
import { render, screen } from '@testing-library/react'
import { LiquidGlass } from '../LiquidGlass'

// Mock useDetectBrowser so tests are deterministic regardless of test env UA
vi.mock('../hooks/useDetectBrowser', () => ({
  useDetectBrowser: () => 'chrome',
}))

describe('LiquidGlass', () => {
  it('renders children in css mode', () => {
    render(<LiquidGlass mode="css">Hello</LiquidGlass>)
    expect(screen.getByText('Hello')).toBeInTheDocument()
  })

  it('renders children in svg mode', () => {
    render(<LiquidGlass mode="svg">SVG content</LiquidGlass>)
    expect(screen.getByText('SVG content')).toBeInTheDocument()
  })

  it('renders children in webgl mode', () => {
    render(<LiquidGlass mode="webgl">WebGL content</LiquidGlass>)
    expect(screen.getByText('WebGL content')).toBeInTheDocument()
  })

  it('applies className to root element in css mode', () => {
    const { container } = render(
      <LiquidGlass mode="css" className="my-glass">
        content
      </LiquidGlass>
    )
    expect(container.firstChild).toHaveClass('my-glass')
  })

  it('applies border-radius from radius prop in css mode', () => {
    const { container } = render(
      <LiquidGlass mode="css" radius={30}>
        content
      </LiquidGlass>
    )
    const el = container.firstChild as HTMLElement
    expect(el.style.borderRadius).toBe('30px')
  })

  it('renders SVG filter defs in svg mode', () => {
    const { container } = render(
      <LiquidGlass mode="svg">content</LiquidGlass>
    )
    expect(container.querySelector('svg')).toBeInTheDocument()
    expect(container.querySelector('filter')).toBeInTheDocument()
  })

  it('auto mode resolves to svg on chrome', () => {
    const { container } = render(
      <LiquidGlass mode="auto">content</LiquidGlass>
    )
    // chrome → svg mode → SVG should be in DOM
    expect(container.querySelector('svg')).toBeInTheDocument()
  })
})
