import { VERTEX_SHADER_SOURCE, FRAGMENT_SHADER_SOURCE } from '../shaders'
import type { CoreOptions } from '../types'
import { DEFAULTS } from '../defaults'
import { PointerPosition } from '../pointer'
import type { EffectHandle } from './types'

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('[LiquidGlass] shader compile error:', gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function createProgram(
  gl: WebGLRenderingContext,
  vertSrc: string,
  fragSrc: string
): WebGLProgram | null {
  const vert = compileShader(gl, gl.VERTEX_SHADER, vertSrc)
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc)
  if (!vert || !frag) return null

  const program = gl.createProgram()
  if (!program) return null
  gl.attachShader(program, vert)
  gl.attachShader(program, frag)
  gl.linkProgram(program)
  gl.deleteShader(vert)
  gl.deleteShader(frag)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  return program
}

const LERP_FACTOR = 0.1
const DISPLACEMENT_MULTIPLIER = 3

export class WebglEffect implements EffectHandle {
  readonly #gl: WebGLRenderingContext
  readonly #canvas: HTMLCanvasElement
  readonly #program: WebGLProgram
  readonly #texture: WebGLTexture
  readonly #buffer: WebGLBuffer
  readonly #observer: ResizeObserver
  readonly #getPosition: () => PointerPosition
  readonly #startTime: number
  readonly #uDisplacement: WebGLUniformLocation | null
  readonly #uAberration: WebGLUniformLocation | null
  readonly #uTime: WebGLUniformLocation | null
  readonly #uPointer: WebGLUniformLocation | null
  readonly #uResolution: WebGLUniformLocation | null
  readonly #uBlur: WebGLUniformLocation | null
  readonly #uSaturation: WebGLUniformLocation | null
  readonly #uBrightness: WebGLUniformLocation | null
  #currentOptions: CoreOptions
  #rafId: number
  #smoothX: number
  #smoothY: number

  private constructor(
    gl: WebGLRenderingContext,
    canvas: HTMLCanvasElement,
    program: WebGLProgram,
    texture: WebGLTexture,
    buffer: WebGLBuffer,
    options: CoreOptions,
    getPosition: () => PointerPosition
  ) {
    this.#gl = gl
    this.#canvas = canvas
    this.#program = program
    this.#texture = texture
    this.#buffer = buffer
    this.#getPosition = getPosition
    this.#currentOptions = { ...options }
    this.#startTime = performance.now()

    const initialPointer = getPosition()
    this.#smoothX = initialPointer.x
    this.#smoothY = initialPointer.y

    gl.useProgram(program)
    this.#uDisplacement = gl.getUniformLocation(program, 'u_displacement')
    this.#uAberration = gl.getUniformLocation(program, 'u_aberration')
    this.#uTime = gl.getUniformLocation(program, 'u_time')
    this.#uPointer = gl.getUniformLocation(program, 'u_pointer')
    this.#uResolution = gl.getUniformLocation(program, 'u_resolution')
    this.#uBlur = gl.getUniformLocation(program, 'u_blur')
    this.#uSaturation = gl.getUniformLocation(program, 'u_saturation')
    this.#uBrightness = gl.getUniformLocation(program, 'u_brightness')

    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.uniform1i(gl.getUniformLocation(program, 'u_texture'), 0)

    const rect = canvas.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      canvas.width = rect.width
      canvas.height = rect.height
    }

    this.#rafId = requestAnimationFrame(this.#draw)

    this.#observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      canvas.width = entry.contentRect.width
      canvas.height = entry.contentRect.height
    })
    this.#observer.observe(canvas)

    let sibling = canvas.nextElementSibling
    while (sibling) {
      const style = (sibling as HTMLElement).style
      style.position = 'relative'
      style.zIndex = '1'
      sibling = sibling.nextElementSibling
    }
  }

  static create(
    canvas: HTMLCanvasElement,
    options: CoreOptions,
    getPosition: () => PointerPosition
  ): WebglEffect | null {
    const gl = canvas.getContext('webgl')
    if (!gl) return null

    const program = createProgram(gl, VERTEX_SHADER_SOURCE, FRAGMENT_SHADER_SOURCE)
    if (!program) return null

    const positions = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])
    const buffer = gl.createBuffer()
    if (!buffer) { gl.deleteProgram(program); return null }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW)

    const posLoc = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

    const texture = gl.createTexture()
    if (!texture) { gl.deleteBuffer(buffer); gl.deleteProgram(program); return null }
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

    if (options.backgroundSource) {
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, options.backgroundSource)
      } catch {
        gl.deleteTexture(texture)
        gl.deleteBuffer(buffer)
        gl.deleteProgram(program)
        return null
      }
    }

    return new WebglEffect(gl, canvas, program, texture, buffer, options, getPosition)
  }

  update(opts: CoreOptions) {
    this.#currentOptions = { ...opts }
  }

  destroy() {
    cancelAnimationFrame(this.#rafId)
    this.#observer.disconnect()
    this.#gl.deleteTexture(this.#texture)
    this.#gl.deleteBuffer(this.#buffer)
    this.#gl.deleteProgram(this.#program)
  }

  readonly #draw = () => {
    const gl = this.#gl
    const {
      displacement = DEFAULTS.displacement,
      aberration = DEFAULTS.aberration,
      blur = DEFAULTS.blur,
      saturation = DEFAULTS.saturation,
      brightness = DEFAULTS.brightness,
    } = this.#currentOptions
    const t = (performance.now() - this.#startTime) / 1000
    const pointer = this.#getPosition()
    this.#smoothX += (pointer.x - this.#smoothX) * LERP_FACTOR
    this.#smoothY += (pointer.y - this.#smoothY) * LERP_FACTOR

    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.#texture)

    if (this.#currentOptions.backgroundSource) {
      try {
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          this.#currentOptions.backgroundSource
        )
      } catch {
        // backgroundSource not ready yet — render with previous texture data
      }
    }

    gl.viewport(0, 0, this.#canvas.width, this.#canvas.height)
    gl.uniform1f(this.#uDisplacement, displacement * DISPLACEMENT_MULTIPLIER)
    gl.uniform1f(this.#uAberration, aberration)
    gl.uniform1f(this.#uTime, t)
    gl.uniform2f(this.#uPointer, this.#smoothX, this.#smoothY)
    gl.uniform2f(this.#uResolution, this.#canvas.width, this.#canvas.height)
    gl.uniform1f(this.#uBlur, blur)
    gl.uniform1f(this.#uSaturation, saturation)
    gl.uniform1f(this.#uBrightness, brightness)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

    this.#rafId = requestAnimationFrame(this.#draw)
  }
}
