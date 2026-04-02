import { resolveMode } from './core/detect'
import { CssEffect, SvgEffect, WebglEffect, type EffectHandle } from './core/effects'
import type { CoreOptions } from './core/types'
import { DEFAULTS } from './core/defaults'
import { createPointerTracker, type PointerTracker } from './core/pointer'

export class LiquidGlassInstance {
  private readonly el: HTMLElement
  private handle: EffectHandle | null = null
  private options: CoreOptions
  private tracker: PointerTracker | null = null
  private canvas: HTMLCanvasElement | null = null

  constructor(target: string | HTMLElement, options: CoreOptions = {}) {
    if (typeof target === 'string') {
      const found = document.querySelector<HTMLElement>(target)
      if (!found) throw new Error(`LiquidGlassInstance: element not found for selector "${target}"`)
      this.el = found
    } else {
      this.el = target
    }
    this.options = { ...DEFAULTS, ...options }
    this.mount()
  }

  private mount() {
    const mode = resolveMode(this.options.mode)

    if (this.options.interactive) {
      this.tracker = createPointerTracker(this.el)
    }

    if (mode === 'css') {
      this.handle = new CssEffect(this.el, this.options)
      return
    }

    if (mode === 'svg') {
      this.handle = new SvgEffect(
        this.el,
        this.options,
        () => this.tracker?.getPosition() || { x: 0, y: 0 }
      )
      return
    }

    // webgl
    const bg = this.options.backgroundSource
    if (!bg) {
      this.handle = new CssEffect(this.el, this.options)
      return
    }

    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
    if (!this.el.style.position) this.el.style.position = 'relative'
    this.el.style.overflow = 'hidden'
    this.el.prepend(canvas)
    this.canvas = canvas

    const handle = WebglEffect.create(
      canvas,
      this.options,
      () => this.tracker?.getPosition() || { x: 0, y: 0 }
    )
    if (!handle) {
      canvas.remove()
      this.canvas = null
      this.tracker?.destroy()
      this.tracker = null
      this.handle = new CssEffect(this.el, this.options)
    } else {
      this.handle = handle
    }
  }

  update(options: Partial<CoreOptions>) {
    const prevMode = resolveMode(this.options.mode)
    const nextOptions = { ...this.options, ...options }
    const nextMode = resolveMode(nextOptions.mode)

    const needsRemount =
      prevMode !== nextMode ||
      (prevMode === 'svg' &&
        (options.displacement !== undefined || options.aberration !== undefined))

    this.options = nextOptions

    if (needsRemount) {
      this.handle?.destroy()
      this.handle = null
      if (this.canvas) {
        this.canvas.remove()
        this.canvas = null
      }
      this.tracker?.destroy()
      this.tracker = null
      this.mount()
      return
    }

    const wasInteractive = this.tracker !== null
    const isInteractive = this.options.interactive
    if (isInteractive && !wasInteractive) {
      this.tracker = createPointerTracker(this.el)
    } else if (!isInteractive && wasInteractive) {
      this.tracker?.destroy()
      this.tracker = null
    }

    this.handle?.update(this.options)
  }

  destroy() {
    this.handle?.destroy()
    this.handle = null
    if (this.canvas) {
      this.canvas.remove()
      this.canvas = null
    }
    this.tracker?.destroy()
    this.tracker = null
  }
}
