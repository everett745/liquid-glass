import type { CoreOptions } from '../types'
import { DEFAULTS } from '../defaults'
import { PointerPosition } from '../pointer'
import type { EffectHandle } from './types'

type StyleWithWebkit = CSSStyleDeclaration & { webkitBackdropFilter: string }

let counter = 0
function nextFilterId() {
  return `lg-svg-${++counter}`
}

const NS = 'http://www.w3.org/2000/svg'

function createEl(tag: string): SVGElement {
  return document.createElementNS(NS, tag)
}

function buildBackdropFilter(filterId: string, opts: CoreOptions): string {
  const blur = opts.blur ?? DEFAULTS.blur
  const saturation = opts.saturation ?? DEFAULTS.saturation
  const brightness = opts.brightness ?? DEFAULTS.brightness
  return `url(#${filterId}) blur(${blur}px) saturate(${saturation}) brightness(${brightness})`
}

function createSvgFilter(
  filterId: string,
  displacement: number,
  aberration: number
): { svgEl: SVGSVGElement; turbulenceEl: SVGFETurbulenceElement } {
  const svg = createEl('svg') as SVGSVGElement
  svg.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden')
  svg.setAttribute('aria-hidden', 'true')

  const defs = createEl('defs')
  const filter = createEl('filter')
  filter.setAttribute('id', filterId)
  filter.setAttribute('x', '-10%')
  filter.setAttribute('y', '-10%')
  filter.setAttribute('width', '120%')
  filter.setAttribute('height', '120%')
  filter.setAttribute('color-interpolation-filters', 'sRGB')

  const turbulence = createEl('feTurbulence') as SVGFETurbulenceElement
  turbulence.setAttribute('type', 'fractalNoise')
  turbulence.setAttribute('baseFrequency', '0.015')
  turbulence.setAttribute('numOctaves', '2')
  turbulence.setAttribute('seed', '1')
  turbulence.setAttribute('result', 'noise')
  filter.appendChild(turbulence)

  if (aberration > 0) {
    const dmR = createEl('feDisplacementMap')
    dmR.setAttribute('in', 'SourceGraphic')
    dmR.setAttribute('in2', 'noise')
    dmR.setAttribute('scale', String(displacement + aberration))
    dmR.setAttribute('xChannelSelector', 'R')
    dmR.setAttribute('yChannelSelector', 'G')
    dmR.setAttribute('result', 'displaced_r')

    const dmG = createEl('feDisplacementMap')
    dmG.setAttribute('in', 'SourceGraphic')
    dmG.setAttribute('in2', 'noise')
    dmG.setAttribute('scale', String(displacement))
    dmG.setAttribute('xChannelSelector', 'R')
    dmG.setAttribute('yChannelSelector', 'G')
    dmG.setAttribute('result', 'displaced_g')

    const dmB = createEl('feDisplacementMap')
    dmB.setAttribute('in', 'SourceGraphic')
    dmB.setAttribute('in2', 'noise')
    dmB.setAttribute('scale', String(displacement - aberration))
    dmB.setAttribute('xChannelSelector', 'R')
    dmB.setAttribute('yChannelSelector', 'G')
    dmB.setAttribute('result', 'displaced_b')

    const cmR = createEl('feColorMatrix')
    cmR.setAttribute('in', 'displaced_r')
    cmR.setAttribute('type', 'matrix')
    cmR.setAttribute('values', '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0')
    cmR.setAttribute('result', 'only_r')

    const cmG = createEl('feColorMatrix')
    cmG.setAttribute('in', 'displaced_g')
    cmG.setAttribute('type', 'matrix')
    cmG.setAttribute('values', '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0')
    cmG.setAttribute('result', 'only_g')

    const cmB = createEl('feColorMatrix')
    cmB.setAttribute('in', 'displaced_b')
    cmB.setAttribute('type', 'matrix')
    cmB.setAttribute('values', '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0')
    cmB.setAttribute('result', 'only_b')

    const blendRG = createEl('feBlend')
    blendRG.setAttribute('in', 'only_r')
    blendRG.setAttribute('in2', 'only_g')
    blendRG.setAttribute('mode', 'screen')
    blendRG.setAttribute('result', 'rg')

    const blendFinal = createEl('feBlend')
    blendFinal.setAttribute('in', 'rg')
    blendFinal.setAttribute('in2', 'only_b')
    blendFinal.setAttribute('mode', 'screen')

    filter.append(dmR, dmG, dmB, cmR, cmG, cmB, blendRG, blendFinal)
  } else {
    const dm = createEl('feDisplacementMap')
    dm.setAttribute('in', 'SourceGraphic')
    dm.setAttribute('in2', 'noise')
    dm.setAttribute('scale', String(displacement))
    dm.setAttribute('xChannelSelector', 'R')
    dm.setAttribute('yChannelSelector', 'G')
    filter.appendChild(dm)
  }

  defs.appendChild(filter)
  svg.appendChild(defs)

  return { svgEl: svg, turbulenceEl: turbulence }
}

export class SvgEffect implements EffectHandle {
  readonly #el: HTMLElement
  readonly #filterId: string
  readonly #svgEl: SVGSVGElement
  readonly #turbulenceEl: SVGFETurbulenceElement
  readonly #getPosition: () => PointerPosition
  #rafId: number | null = null
  #frame = 0
  #isInteractive: boolean

  constructor(el: HTMLElement, options: CoreOptions, getPosition: () => PointerPosition) {
    this.#el = el
    this.#getPosition = getPosition
    this.#filterId = nextFilterId()

    const displacement = options.displacement ?? DEFAULTS.displacement
    const aberration = options.aberration ?? DEFAULTS.aberration
    const { svgEl, turbulenceEl } = createSvgFilter(this.#filterId, displacement, aberration)
    this.#svgEl = svgEl
    this.#turbulenceEl = turbulenceEl

    el.appendChild(svgEl)
    if (!el.style.position) el.style.position = 'relative'

    this.#applyBackdropFilter(options)

    this.#isInteractive = options.interactive ?? DEFAULTS.interactive
    if (this.#isInteractive) this.#startAnimation()
  }

  update(opts: CoreOptions) {
    this.#applyBackdropFilter(opts)

    const newInteractive = opts.interactive ?? false
    if (newInteractive && !this.#isInteractive) this.#startAnimation()
    else if (!newInteractive && this.#isInteractive) this.#stopAnimation()
    this.#isInteractive = newInteractive
  }

  destroy() {
    this.#stopAnimation()
    this.#el.style.backdropFilter = ''
    ;(this.#el.style as StyleWithWebkit).webkitBackdropFilter = ''
    this.#svgEl.remove()
  }

  #applyBackdropFilter(opts: CoreOptions) {
    const bf = buildBackdropFilter(this.#filterId, opts)
    this.#el.style.backdropFilter = bf
    ;(this.#el.style as StyleWithWebkit).webkitBackdropFilter = bf
  }

  #startAnimation() {
    if (this.#rafId !== null) return
    const animate = () => {
      this.#frame++
      const base = 0.015
      const time = Math.sin(this.#frame * 0.02) * 0.002
      const pos = this.#getPosition()
      this.#turbulenceEl.setAttribute(
        'baseFrequency',
        `${base + pos.x * 0.003 + time} ${base + pos.y * 0.003 + time}`
      )
      this.#rafId = requestAnimationFrame(animate)
    }
    this.#rafId = requestAnimationFrame(animate)
  }

  #stopAnimation() {
    if (this.#rafId !== null) {
      cancelAnimationFrame(this.#rafId)
      this.#rafId = null
    }
  }
}
