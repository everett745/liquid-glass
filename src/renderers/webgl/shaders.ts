export const VERTEX_SHADER_SOURCE = `
  attribute vec2 a_position;
  varying vec2 v_texCoord;

  void main() {
    v_texCoord = a_position * 0.5 + 0.5;
    v_texCoord.y = 1.0 - v_texCoord.y;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`

export const FRAGMENT_SHADER_SOURCE = `
  precision mediump float;

  uniform sampler2D u_texture;
  uniform float u_displacement;
  uniform float u_aberration;
  uniform float u_time;
  uniform vec2 u_pointer;
  uniform vec2 u_resolution;

  varying vec2 v_texCoord;

  float sdRoundedRect(vec2 p, vec2 halfSize, float radius) {
    vec2 d = abs(p) - halfSize + vec2(radius);
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - radius;
  }

  vec2 glassDistortion(vec2 uv, vec2 pointer, float strength) {
    vec2 centered = uv - 0.5;
    float dist = length(centered);

    // Pointer-reactive lens warp
    vec2 pointerOffset = pointer * 0.5;
    vec2 toPointer = centered - pointerOffset;
    float pointerDist = length(toPointer);
    float pointerFalloff = exp(-pointerDist * pointerDist * 8.0);

    // Wave distortion
    float wave = sin(dist * 12.0 - u_time * 2.0) * 0.5 + 0.5;

    // Edge refraction — stronger at edges
    float edgeFactor = smoothstep(0.0, 0.5, dist);

    vec2 distortion = centered * edgeFactor * wave * strength * 0.02;
    distortion += toPointer * pointerFalloff * strength * 0.015;

    return uv + distortion;
  }

  void main() {
    vec2 uv = v_texCoord;
    float strength = u_displacement / 60.0;
    float ab = u_aberration / 100.0;

    vec2 distUV = glassDistortion(uv, u_pointer, strength);

    // Chromatic aberration — sample R, G, B at slightly offset UVs
    vec2 rOffset = (distUV - 0.5) * (1.0 + ab) + 0.5;
    vec2 gOffset = distUV;
    vec2 bOffset = (distUV - 0.5) * (1.0 - ab) + 0.5;

    float r = texture2D(u_texture, rOffset).r;
    float g = texture2D(u_texture, gOffset).g;
    float b = texture2D(u_texture, bOffset).b;
    float a = texture2D(u_texture, distUV).a;

    gl_FragColor = vec4(r, g, b, a);
  }
`
