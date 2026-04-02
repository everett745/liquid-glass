# liquid-glass

Liquid glass refraction effect — transparent container that distorts content behind it, like light through real glass. Works as a **React component** or a **vanilla JS class**.

## Install

```bash
npm install liquid-glass
```

React 17+ is a peer dependency (only required for the React API).

## Modes

| Mode | How it works | Browser support |
|------|-------------|-----------------|
| `auto` | `svg` on Chrome, `css` elsewhere | All |
| `svg` | SVG `feDisplacementMap` via `backdrop-filter` | Chrome only |
| `webgl` | WebGL shader reads a provided background element | All |
| `css` | `backdrop-filter: blur/saturate/brightness`, no distortion | All |

`auto` is the default — full refraction on Chrome, frosted-glass fallback everywhere else.

---

## React

```tsx
import { LiquidGlass } from 'liquid-glass'

export default function App() {
  return (
    <div style={{ position: 'relative' }}>
      <img src="background.jpg" style={{ width: '100%' }} />
      <LiquidGlass style={{ position: 'absolute', top: 40, left: 40, padding: '24px 32px' }}>
        <h2>Hello</h2>
      </LiquidGlass>
    </div>
  )
}
```

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `mode` | `'auto' \| 'svg' \| 'webgl' \| 'css'` | `'auto'` | Rendering mode |
| `blur` | `number` | `8` | Blur strength in px |
| `saturation` | `number` | `1.4` | CSS saturation multiplier |
| `brightness` | `number` | `1.05` | CSS brightness multiplier |
| `displacement` | `number` | `60` | Distortion magnitude — `svg` and `webgl` only |
| `aberration` | `number` | `2` | Chromatic aberration — `svg` and `webgl` only |
| `backgroundSource` | `RefObject<HTMLImageElement \| HTMLCanvasElement \| null>` | — | Background source for `webgl` mode |
| `interactive` | `boolean` | `false` | Mouse-reactive deformation |
| `className` | `string` | — | CSS class on root element |
| `style` | `CSSProperties` | — | Inline styles on root element |
| `children` | `ReactNode` | — | Content inside the glass |

### WebGL mode (React)

```tsx
import { useRef } from 'react'
import { LiquidGlass } from 'liquid-glass'

export default function App() {
  const bgRef = useRef<HTMLImageElement>(null)

  return (
    <div style={{ position: 'relative' }}>
      <img ref={bgRef} src="background.jpg" style={{ width: '100%' }} />
      <LiquidGlass
        mode="webgl"
        backgroundSource={bgRef}
        displacement={80}
        aberration={3}
        interactive
        style={{ position: 'absolute', top: 40, left: 40, padding: '24px 32px' }}
      >
        Content
      </LiquidGlass>
    </div>
  )
}
```

---

## Vanilla JS

Import from the `liquid-glass/vanilla` subpath — **no React dependency**.

```js
import { LiquidGlassInstance } from 'liquid-glass/vanilla'
```

Or via CDN / classic `<script>`:

```html
<script type="module">
  import { LiquidGlassInstance } from './node_modules/liquid-glass/dist/liquid-glass.vanilla.js'
</script>
```

### Basic usage

```js
import { LiquidGlassInstance } from 'liquid-glass/vanilla'

// By CSS selector
const glass = new LiquidGlassInstance('#my-card', {
  mode: 'auto',
  blur: 10,
  displacement: 70,
  aberration: 2,
})

// Or by element reference
const el = document.querySelector('.hero-card')
const glass = new LiquidGlassInstance(el, { mode: 'svg', interactive: true })
```

### Update options at runtime

```js
glass.update({ blur: 16, displacement: 100 })
```

### Destroy (remove effect, clean up listeners and DOM)

```js
glass.destroy()
```

### WebGL mode (vanilla)

Pass the background element directly via `backgroundSource`:

```js
const bg = document.querySelector('#hero-image')

const glass = new LiquidGlassInstance('#glass-card', {
  mode: 'webgl',
  backgroundSource: bg,
  displacement: 80,
  aberration: 3,
  interactive: true,
})
```

> **Note:** cross-origin images will throw a WebGL security error. The instance catches this silently and falls back to CSS mode.

### TypeScript

```ts
import { LiquidGlassInstance } from 'liquid-glass/vanilla'
import type { CoreOptions } from 'liquid-glass/vanilla'

const options: CoreOptions = {
  mode: 'svg',
  blur: 8,
  displacement: 60,
}

const glass = new LiquidGlassInstance('#card', options)
```

### `CoreOptions`

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `mode` | `'auto' \| 'svg' \| 'webgl' \| 'css'` | `'auto'` | Rendering mode |
| `blur` | `number` | `8` | Blur strength in px |
| `saturation` | `number` | `1.4` | CSS saturation multiplier |
| `brightness` | `number` | `1.05` | CSS brightness multiplier |
| `displacement` | `number` | `60` | Distortion magnitude — `svg` and `webgl` only |
| `aberration` | `number` | `2` | Chromatic aberration — `svg` and `webgl` only |
| `backgroundSource` | `HTMLImageElement \| HTMLCanvasElement` | — | Background source for `webgl` mode |
| `interactive` | `boolean` | `false` | Mouse-reactive deformation |

---

## Browser notes

- **SVG mode** relies on `backdrop-filter: url(#svg-filter)` — Chrome only. Use `mode="auto"` to fall back to `css` on Firefox/Safari automatically.
- **WebGL mode** works in all modern browsers. Falls back to CSS if the WebGL context cannot be created (disabled hardware acceleration).
- **CSS mode** works in all modern browsers including Safari.

## Bundle size

```
liquid-glass.js          ~9.8 kB  (gzip: ~2.9 kB)  React — ESM
liquid-glass.cjs         ~6.5 kB  (gzip: ~2.5 kB)  React — CJS
liquid-glass.vanilla.js  ~12.6 kB (gzip: ~3.9 kB)  Vanilla — ESM
```

Zero runtime dependencies. React is a peer dependency and is not bundled.

## Development

```bash
npm run dev        # watch build
npm run build      # production build
npm test           # run tests (Vitest)
npm run test:ui    # interactive test UI
npm run lint       # ESLint
npm run format     # Prettier
```
