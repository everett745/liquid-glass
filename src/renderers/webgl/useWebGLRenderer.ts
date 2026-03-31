import type React from 'react'
import { useEffect, useRef } from 'react'
import { VERTEX_SHADER_SOURCE, FRAGMENT_SHADER_SOURCE } from './shaders'
import type { PointerPosition } from '../../hooks/useInteraction'

interface WebGLRendererOptions {
  displacement: number
  aberration: number
  pointer: PointerPosition
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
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

export function useWebGLRenderer(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  backgroundSource: HTMLImageElement | HTMLCanvasElement | undefined,
  options: WebGLRendererOptions
): void {
  const optionsRef = useRef(options)
  optionsRef.current = options

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !backgroundSource) return

    const gl = canvas.getContext('webgl')
    if (!gl) return

    const program = createProgram(gl, VERTEX_SHADER_SOURCE, FRAGMENT_SHADER_SOURCE)
    if (!program) return

    // Full-viewport quad
    const positions = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW)

    const posLoc = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

    // Upload texture
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, backgroundSource)
    } catch {
      // Cross-origin or tainted canvas — abort silently
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      return
    }

    gl.useProgram(program)

    const uTexture = gl.getUniformLocation(program, 'u_texture')
    const uDisplacement = gl.getUniformLocation(program, 'u_displacement')
    const uAberration = gl.getUniformLocation(program, 'u_aberration')
    const uTime = gl.getUniformLocation(program, 'u_time')
    const uPointer = gl.getUniformLocation(program, 'u_pointer')
    const uResolution = gl.getUniformLocation(program, 'u_resolution')

    gl.uniform1i(uTexture, 0)

    let rafId: number
    const startTime = performance.now()

    const draw = () => {
      const { displacement, aberration, pointer } = optionsRef.current
      const t = (performance.now() - startTime) / 1000

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform1f(uDisplacement, displacement)
      gl.uniform1f(uAberration, aberration)
      gl.uniform1f(uTime, t)
      gl.uniform2f(uPointer, pointer.x, pointer.y)
      gl.uniform2f(uResolution, canvas.width, canvas.height)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      canvas.width = entry.contentRect.width
      canvas.height = entry.contentRect.height
    })
    observer.observe(canvas)

    return () => {
      cancelAnimationFrame(rafId)
      observer.disconnect()
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [canvasRef, backgroundSource])
}
