import { jsx as c } from "react/jsx-runtime";
import x, { useCallback as q, useRef as a, useEffect as R } from "react";
import { L as y } from "./index.vanilla-DHJjz2p0.js";
import { D as A } from "./index.vanilla-DHJjz2p0.js";
function D(n = null) {
  const s = x.useRef(null), f = q((e) => {
    s.current = e, typeof n == "function" ? n(e) : n && (n.current = e);
  }, [n]);
  return { internalRef: s, resolveRef: f };
}
function h({
  className: n,
  style: s,
  children: f,
  backgroundSource: e,
  ref: m,
  ...t
}) {
  const { internalRef: v, resolveRef: L } = D(m), l = a(null), i = a(!0);
  return R(() => {
    const r = v.current;
    if (r)
      return l.current = new y(r, {
        ...t,
        backgroundSource: (e == null ? void 0 : e.current) ?? void 0
      }), () => {
        var u;
        (u = l.current) == null || u.destroy(), l.current = null;
      };
  }, []), R(() => {
    var r;
    if (i.current) {
      i.current = !1;
      return;
    }
    (r = l.current) == null || r.update({
      ...t,
      backgroundSource: (e == null ? void 0 : e.current) ?? void 0
    });
  }, [
    t.mode,
    t.blur,
    t.saturation,
    t.brightness,
    t.displacement,
    t.aberration,
    t.interactive,
    e
  ]), /* @__PURE__ */ c("div", { ref: L, className: n, style: s, children: f });
}
export {
  A as DEFAULTS,
  h as LiquidGlass,
  y as LiquidGlassInstance
};
