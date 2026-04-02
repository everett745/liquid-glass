import type { CoreOptions } from '../types'
import { DEFAULTS } from '../defaults'
import type { EffectHandle } from './types'

type StyleWithWebkit = CSSStyleDeclaration & { webkitBackdropFilter: string }

export class CssEffect implements EffectHandle {
  readonly #el: HTMLElement

  constructor(el: HTMLElement, options: CoreOptions) {
    this.#el = el
    this.#applyStyles(options)
  }

  update(opts: CoreOptions) {
    this.#applyStyles(opts)
  }

  destroy() {
    this.#el.style.backdropFilter = ''
    ;(this.#el.style as StyleWithWebkit).webkitBackdropFilter = ''
  }

  #applyStyles(opts: CoreOptions) {
    const blur = opts.blur ?? DEFAULTS.blur
    const saturation = opts.saturation ?? DEFAULTS.saturation
    const brightness = opts.brightness ?? DEFAULTS.brightness
    const filter = `blur(${blur}px) saturate(${saturation}) brightness(${brightness})`
    this.#el.style.backdropFilter = filter
    ;(this.#el.style as StyleWithWebkit).webkitBackdropFilter = filter
  }
}
