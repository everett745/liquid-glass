var at = (r) => {
  throw TypeError(r);
};
var Z = (r, t, i) => t.has(r) || at("Cannot " + i);
var n = (r, t, i) => (Z(r, t, "read from private field"), i ? i.call(r) : t.get(r)), a = (r, t, i) => t.has(r) ? at("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(r) : t.set(r, i), u = (r, t, i, s) => (Z(r, t, "write to private field"), s ? s.call(r, i) : t.set(r, i), i), _ = (r, t, i) => (Z(r, t, "access private method"), i);
var ct = (r, t, i, s) => ({
  set _(e) {
    u(r, t, e, i);
  },
  get _() {
    return n(r, t, s);
  }
});
function ft() {
  if (typeof navigator > "u") return "other";
  const r = navigator.userAgent;
  return r.includes("Chrome") && !r.includes("Edg") ? "chrome" : "other";
}
function tt(r = "auto") {
  const t = ft();
  return r === "auto" ? t === "chrome" ? "svg" : "css" : r === "svg" || r === "webgl" || r === "css" ? r : "css";
}
const f = {
  mode: "auto",
  blur: 0,
  saturation: 1.4,
  brightness: 1.05,
  displacement: 60,
  aberration: 0,
  interactive: !1
};
var x, L, it;
class et {
  constructor(t, i) {
    a(this, L);
    a(this, x);
    u(this, x, t), _(this, L, it).call(this, i);
  }
  update(t) {
    _(this, L, it).call(this, t);
  }
  destroy() {
    n(this, x).style.backdropFilter = "", n(this, x).style.webkitBackdropFilter = "";
  }
}
x = new WeakMap(), L = new WeakSet(), it = function(t) {
  const i = t.blur ?? f.blur, s = t.saturation ?? f.saturation, e = t.brightness ?? f.brightness, o = `blur(${i}px) saturate(${s}) brightness(${e})`;
  n(this, x).style.backdropFilter = o, n(this, x).style.webkitBackdropFilter = o;
};
let bt = 0;
function mt() {
  return `lg-svg-${++bt}`;
}
const vt = "http://www.w3.org/2000/svg";
function v(r) {
  return document.createElementNS(vt, r);
}
function pt(r, t) {
  const i = t.blur ?? f.blur, s = t.saturation ?? f.saturation, e = t.brightness ?? f.brightness;
  return `url(#${r}) blur(${i}px) saturate(${s}) brightness(${e})`;
}
function At(r, t, i) {
  const s = v("svg");
  s.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden"), s.setAttribute("aria-hidden", "true");
  const e = v("defs"), o = v("filter");
  o.setAttribute("id", r), o.setAttribute("x", "-10%"), o.setAttribute("y", "-10%"), o.setAttribute("width", "120%"), o.setAttribute("height", "120%"), o.setAttribute("color-interpolation-filters", "sRGB");
  const l = v("feTurbulence");
  if (l.setAttribute("type", "fractalNoise"), l.setAttribute("baseFrequency", "0.015"), l.setAttribute("numOctaves", "2"), l.setAttribute("seed", "1"), l.setAttribute("result", "noise"), o.appendChild(l), i > 0) {
    const c = v("feDisplacementMap");
    c.setAttribute("in", "SourceGraphic"), c.setAttribute("in2", "noise"), c.setAttribute("scale", String(t + i)), c.setAttribute("xChannelSelector", "R"), c.setAttribute("yChannelSelector", "G"), c.setAttribute("result", "displaced_r");
    const d = v("feDisplacementMap");
    d.setAttribute("in", "SourceGraphic"), d.setAttribute("in2", "noise"), d.setAttribute("scale", String(t)), d.setAttribute("xChannelSelector", "R"), d.setAttribute("yChannelSelector", "G"), d.setAttribute("result", "displaced_g");
    const h = v("feDisplacementMap");
    h.setAttribute("in", "SourceGraphic"), h.setAttribute("in2", "noise"), h.setAttribute("scale", String(t - i)), h.setAttribute("xChannelSelector", "R"), h.setAttribute("yChannelSelector", "G"), h.setAttribute("result", "displaced_b");
    const b = v("feColorMatrix");
    b.setAttribute("in", "displaced_r"), b.setAttribute("type", "matrix"), b.setAttribute("values", "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"), b.setAttribute("result", "only_r");
    const m = v("feColorMatrix");
    m.setAttribute("in", "displaced_g"), m.setAttribute("type", "matrix"), m.setAttribute("values", "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"), m.setAttribute("result", "only_g");
    const A = v("feColorMatrix");
    A.setAttribute("in", "displaced_b"), A.setAttribute("type", "matrix"), A.setAttribute("values", "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"), A.setAttribute("result", "only_b");
    const B = v("feBlend");
    B.setAttribute("in", "only_r"), B.setAttribute("in2", "only_g"), B.setAttribute("mode", "screen"), B.setAttribute("result", "rg");
    const Q = v("feBlend");
    Q.setAttribute("in", "rg"), Q.setAttribute("in2", "only_b"), Q.setAttribute("mode", "screen"), o.append(c, d, h, b, m, A, B, Q);
  } else {
    const c = v("feDisplacementMap");
    c.setAttribute("in", "SourceGraphic"), c.setAttribute("in2", "noise"), c.setAttribute("scale", String(t)), c.setAttribute("xChannelSelector", "R"), c.setAttribute("yChannelSelector", "G"), o.appendChild(c);
  }
  return e.appendChild(o), s.appendChild(e), { svgEl: s, turbulenceEl: l };
}
var E, P, k, I, G, g, M, y, p, rt, st, nt;
class _t {
  constructor(t, i, s) {
    a(this, p);
    a(this, E);
    a(this, P);
    a(this, k);
    a(this, I);
    a(this, G);
    a(this, g, null);
    a(this, M, 0);
    a(this, y);
    u(this, E, t), u(this, G, s), u(this, P, mt());
    const e = i.displacement ?? f.displacement, o = i.aberration ?? f.aberration, { svgEl: l, turbulenceEl: c } = At(n(this, P), e, o);
    u(this, k, l), u(this, I, c), t.appendChild(l), t.style.position || (t.style.position = "relative"), _(this, p, rt).call(this, i), u(this, y, i.interactive ?? f.interactive), n(this, y) && _(this, p, st).call(this);
  }
  update(t) {
    _(this, p, rt).call(this, t);
    const i = t.interactive ?? !1;
    i && !n(this, y) ? _(this, p, st).call(this) : !i && n(this, y) && _(this, p, nt).call(this), u(this, y, i);
  }
  destroy() {
    _(this, p, nt).call(this), n(this, E).style.backdropFilter = "", n(this, E).style.webkitBackdropFilter = "", n(this, k).remove();
  }
}
E = new WeakMap(), P = new WeakMap(), k = new WeakMap(), I = new WeakMap(), G = new WeakMap(), g = new WeakMap(), M = new WeakMap(), y = new WeakMap(), p = new WeakSet(), rt = function(t) {
  const i = pt(n(this, P), t);
  n(this, E).style.backdropFilter = i, n(this, E).style.webkitBackdropFilter = i;
}, st = function() {
  if (n(this, g) !== null) return;
  const t = () => {
    ct(this, M)._++;
    const i = 0.015, s = Math.sin(n(this, M) * 0.02) * 2e-3, e = n(this, G).call(this);
    n(this, I).setAttribute(
      "baseFrequency",
      `${i + e.x * 3e-3 + s} ${i + e.y * 3e-3 + s}`
    ), u(this, g, requestAnimationFrame(t));
  };
  u(this, g, requestAnimationFrame(t));
}, nt = function() {
  n(this, g) !== null && (cancelAnimationFrame(n(this, g)), u(this, g, null));
};
const gt = `
  attribute vec2 a_position;
  varying vec2 v_texCoord;

  void main() {
    v_texCoord = a_position * 0.5 + 0.5;
    v_texCoord.y = 1.0 - v_texCoord.y;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`, xt = `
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
`;
function lt(r, t, i) {
  const s = r.createShader(t);
  return s ? (r.shaderSource(s, i), r.compileShader(s), r.getShaderParameter(s, r.COMPILE_STATUS) ? s : (console.error("[LiquidGlass] shader compile error:", r.getShaderInfoLog(s)), r.deleteShader(s), null)) : null;
}
function Et(r, t, i) {
  const s = lt(r, r.VERTEX_SHADER, t), e = lt(r, r.FRAGMENT_SHADER, i);
  if (!s || !e) return null;
  const o = r.createProgram();
  return o ? (r.attachShader(o, s), r.attachShader(o, e), r.linkProgram(o), r.deleteShader(s), r.deleteShader(e), r.getProgramParameter(o, r.LINK_STATUS) ? o : (r.deleteProgram(o), null)) : null;
}
const ht = 0.1, yt = 3;
var T, R, O, U, X, F, N, $, q, V, Y, H, W, z, K, j, S, C, w, D, J;
const ut = class ut {
  constructor(t, i, s, e, o, l, c) {
    a(this, T);
    a(this, R);
    a(this, O);
    a(this, U);
    a(this, X);
    a(this, F);
    a(this, N);
    a(this, $);
    a(this, q);
    a(this, V);
    a(this, Y);
    a(this, H);
    a(this, W);
    a(this, z);
    a(this, K);
    a(this, j);
    a(this, S);
    a(this, C);
    a(this, w);
    a(this, D);
    a(this, J, () => {
      const t = n(this, T), {
        displacement: i = f.displacement,
        aberration: s = f.aberration,
        blur: e = f.blur,
        saturation: o = f.saturation,
        brightness: l = f.brightness
      } = n(this, S), c = (performance.now() - n(this, $)) / 1e3, d = n(this, N).call(this);
      if (u(this, w, n(this, w) + (d.x - n(this, w)) * ht), u(this, D, n(this, D) + (d.y - n(this, D)) * ht), t.activeTexture(t.TEXTURE0), t.bindTexture(t.TEXTURE_2D, n(this, U)), n(this, S).backgroundSource)
        try {
          t.texImage2D(
            t.TEXTURE_2D,
            0,
            t.RGBA,
            t.RGBA,
            t.UNSIGNED_BYTE,
            n(this, S).backgroundSource
          );
        } catch {
        }
      t.viewport(0, 0, n(this, R).width, n(this, R).height), t.uniform1f(n(this, q), i * yt), t.uniform1f(n(this, V), s), t.uniform1f(n(this, Y), c), t.uniform2f(n(this, H), n(this, w), n(this, D)), t.uniform2f(n(this, W), n(this, R).width, n(this, R).height), t.uniform1f(n(this, z), e), t.uniform1f(n(this, K), o), t.uniform1f(n(this, j), l), t.drawArrays(t.TRIANGLE_STRIP, 0, 4), u(this, C, requestAnimationFrame(n(this, J)));
    });
    u(this, T, t), u(this, R, i), u(this, O, s), u(this, U, e), u(this, X, o), u(this, N, c), u(this, S, { ...l }), u(this, $, performance.now());
    const d = c();
    u(this, w, d.x), u(this, D, d.y), t.useProgram(s), u(this, q, t.getUniformLocation(s, "u_displacement")), u(this, V, t.getUniformLocation(s, "u_aberration")), u(this, Y, t.getUniformLocation(s, "u_time")), u(this, H, t.getUniformLocation(s, "u_pointer")), u(this, W, t.getUniformLocation(s, "u_resolution")), u(this, z, t.getUniformLocation(s, "u_blur")), u(this, K, t.getUniformLocation(s, "u_saturation")), u(this, j, t.getUniformLocation(s, "u_brightness")), t.activeTexture(t.TEXTURE0), t.bindTexture(t.TEXTURE_2D, e), t.uniform1i(t.getUniformLocation(s, "u_texture"), 0);
    const h = i.getBoundingClientRect();
    h.width > 0 && h.height > 0 && (i.width = h.width, i.height = h.height), u(this, C, requestAnimationFrame(n(this, J))), u(this, F, new ResizeObserver((m) => {
      const A = m[0];
      A && (i.width = A.contentRect.width, i.height = A.contentRect.height);
    })), n(this, F).observe(i);
    let b = i.nextElementSibling;
    for (; b; ) {
      const m = b.style;
      m.position = "relative", m.zIndex = "1", b = b.nextElementSibling;
    }
  }
  static create(t, i, s) {
    const e = t.getContext("webgl");
    if (!e) return null;
    const o = Et(e, gt, xt);
    if (!o) return null;
    const l = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), c = e.createBuffer();
    if (!c)
      return e.deleteProgram(o), null;
    e.bindBuffer(e.ARRAY_BUFFER, c), e.bufferData(e.ARRAY_BUFFER, l, e.STATIC_DRAW);
    const d = e.getAttribLocation(o, "a_position");
    e.enableVertexAttribArray(d), e.vertexAttribPointer(d, 2, e.FLOAT, !1, 0, 0);
    const h = e.createTexture();
    if (!h)
      return e.deleteBuffer(c), e.deleteProgram(o), null;
    if (e.bindTexture(e.TEXTURE_2D, h), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_S, e.CLAMP_TO_EDGE), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_T, e.CLAMP_TO_EDGE), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MIN_FILTER, e.LINEAR), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MAG_FILTER, e.LINEAR), i.backgroundSource)
      try {
        e.texImage2D(e.TEXTURE_2D, 0, e.RGBA, e.RGBA, e.UNSIGNED_BYTE, i.backgroundSource);
      } catch {
        return e.deleteTexture(h), e.deleteBuffer(c), e.deleteProgram(o), null;
      }
    return new ut(e, t, o, h, c, i, s);
  }
  update(t) {
    u(this, S, { ...t });
  }
  destroy() {
    cancelAnimationFrame(n(this, C)), n(this, F).disconnect(), n(this, T).deleteTexture(n(this, U)), n(this, T).deleteBuffer(n(this, X)), n(this, T).deleteProgram(n(this, O));
  }
};
T = new WeakMap(), R = new WeakMap(), O = new WeakMap(), U = new WeakMap(), X = new WeakMap(), F = new WeakMap(), N = new WeakMap(), $ = new WeakMap(), q = new WeakMap(), V = new WeakMap(), Y = new WeakMap(), H = new WeakMap(), W = new WeakMap(), z = new WeakMap(), K = new WeakMap(), j = new WeakMap(), S = new WeakMap(), C = new WeakMap(), w = new WeakMap(), D = new WeakMap(), J = new WeakMap();
let ot = ut;
function dt(r) {
  let t = { x: 0, y: 0 };
  const i = (e) => {
    const o = r.getBoundingClientRect();
    t = {
      x: (e.clientX - o.left) / o.width * 2 - 1,
      y: (e.clientY - o.top) / o.height * 2 - 1
    };
  }, s = () => {
    t = { x: 0, y: 0 };
  };
  return r.addEventListener("pointermove", i), r.addEventListener("pointerleave", s), {
    getPosition: () => t,
    destroy() {
      r.removeEventListener("pointermove", i), r.removeEventListener("pointerleave", s);
    }
  };
}
class Rt {
  constructor(t, i = {}) {
    if (this.handle = null, this.tracker = null, this.canvas = null, typeof t == "string") {
      const s = document.querySelector(t);
      if (!s) throw new Error(`LiquidGlassInstance: element not found for selector "${t}"`);
      this.el = s;
    } else
      this.el = t;
    this.options = { ...f, ...i }, this.mount();
  }
  mount() {
    var o;
    const t = tt(this.options.mode);
    if (this.options.interactive && (this.tracker = dt(this.el)), t === "css") {
      this.handle = new et(this.el, this.options);
      return;
    }
    if (t === "svg") {
      this.handle = new _t(
        this.el,
        this.options,
        () => {
          var l;
          return ((l = this.tracker) == null ? void 0 : l.getPosition()) || { x: 0, y: 0 };
        }
      );
      return;
    }
    if (!this.options.backgroundSource) {
      this.handle = new et(this.el, this.options);
      return;
    }
    const s = document.createElement("canvas");
    s.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none", this.el.style.position || (this.el.style.position = "relative"), this.el.style.overflow = "hidden", this.el.prepend(s), this.canvas = s;
    const e = ot.create(
      s,
      this.options,
      () => {
        var l;
        return ((l = this.tracker) == null ? void 0 : l.getPosition()) || { x: 0, y: 0 };
      }
    );
    e ? this.handle = e : (s.remove(), this.canvas = null, (o = this.tracker) == null || o.destroy(), this.tracker = null, this.handle = new et(this.el, this.options));
  }
  update(t) {
    var d, h, b, m;
    const i = tt(this.options.mode), s = { ...this.options, ...t }, e = tt(s.mode), o = i !== e || i === "svg" && (t.displacement !== void 0 || t.aberration !== void 0);
    if (this.options = s, o) {
      (d = this.handle) == null || d.destroy(), this.handle = null, this.canvas && (this.canvas.remove(), this.canvas = null), (h = this.tracker) == null || h.destroy(), this.tracker = null, this.mount();
      return;
    }
    const l = this.tracker !== null, c = this.options.interactive;
    c && !l ? this.tracker = dt(this.el) : !c && l && ((b = this.tracker) == null || b.destroy(), this.tracker = null), (m = this.handle) == null || m.update(this.options);
  }
  destroy() {
    var t, i;
    (t = this.handle) == null || t.destroy(), this.handle = null, this.canvas && (this.canvas.remove(), this.canvas = null), (i = this.tracker) == null || i.destroy(), this.tracker = null;
  }
}
export {
  f as D,
  Rt as L
};
