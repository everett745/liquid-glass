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
  uniform float u_blur;
  uniform float u_saturation;
  uniform float u_brightness;

  varying vec2 v_texCoord;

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

  vec4 sampleBlurred(vec2 uv) {
    vec2 texel = 1.0 / max(u_resolution, vec2(1.0));
    float r = u_blur * 0.5;
    vec4 sum = vec4(0.0);
    sum += texture2D(u_texture, uv + vec2(-r, -r) * texel);
    sum += texture2D(u_texture, uv + vec2( 0.0, -r) * texel);
    sum += texture2D(u_texture, uv + vec2( r, -r) * texel);
    sum += texture2D(u_texture, uv + vec2(-r,  0.0) * texel);
    sum += texture2D(u_texture, uv);
    sum += texture2D(u_texture, uv + vec2( r,  0.0) * texel);
    sum += texture2D(u_texture, uv + vec2(-r,  r) * texel);
    sum += texture2D(u_texture, uv + vec2( 0.0,  r) * texel);
    sum += texture2D(u_texture, uv + vec2( r,  r) * texel);
    return sum / 9.0;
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

    float r = sampleBlurred(rOffset).r;
    float g = sampleBlurred(gOffset).g;
    float b = sampleBlurred(bOffset).b;
    float a = sampleBlurred(distUV).a;

    vec3 color = vec3(r, g, b);

    // Brightness
    color *= u_brightness;

    // Saturation
    float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
    color = mix(vec3(luma), color, u_saturation);

    gl_FragColor = vec4(color, a);
  }
`
