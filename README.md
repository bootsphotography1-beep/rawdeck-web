# RawDeck Web (Design Reference Frontend)

A high-fidelity web frontend that mirrors the native macOS RawDeck app.
The point is **iteration speed on UI design** — web hot-reload is 100x
faster than rebuilding a SwiftUI app in Xcode, and this lets the design
language be tuned before the SwiftUI port.

The web version is **not a real product**. The real RawDeck is a macOS
native Swift app at `~/projects/RawDeck/`. This web version:

- Reuses the Swift `RDColor` / `RDType` / `RDSpacing` design tokens.
- Mirrors the SwiftUI view hierarchy 1:1 (see `docs/swiftui-port-spec.md`).
- Uses JPEG proxies (browsers can't decode CR3/ARW/NEF — the Mac app does).
- Implements the same keyboard shortcuts as the Swift app.
- Caps concurrent image decodes at 6 and DOM-attached images at 12 —
  the LRU eviction pattern in `src/lib/image-loader.ts` is the web
  equivalent of the Swift `CGImageSourceCreateThumbnailAtIndex` lazy-decode.

## Running

```bash
cd ~/projects/rawdeck-web
npm install                # one-time
npm run dev                # → http://localhost:5173
```

For LAN access (e.g. from your phone or another machine on the network),
the server binds `0.0.0.0:5173` and accepts all hostnames.

## Building

```bash
npm run build              # → dist/
npm run preview            # serve the build on :4173
```

## Sample images

25 generated proxies live in `public/samples/`.`  Each is a 320×213 thumb
+ a 1600×1067 preview synthesized by `scripts/gen-samples.py`.  Run it
again to regenerate (deterministic seed = 42).

`canon-IMG_6971.CR2` is a **real** Canon RAW lifted from your
`~/Downloads/IMG_6971.CR2` so the demo shows a real file metadata shape.

## Image loading — the actual technical bit

The user explicitly asked: *"load in line of succession rather than all
at once to preserve memory and ram."*

The web equivalent lives in `src/lib/image-loader.ts`:

```ts
const MAX_PARALLEL = 6;   // concurrent decode starts
const MAX_DOM      = 12;  // DOM-attached <img> elements with src
```

When a grid cell scrolls into view, `useImageLoad()` enqueues its thumb
URL. The scheduler:

1. Touches the URL on its LRU list.
2. Evicts the least-recently-used DOM image if `MAX_DOM` is exceeded.
3. Pumps the queue — starts up to `MAX_PARALLEL` concurrent decodes.

The status bar shows the live count of decoded images in DOM, so the
user can SEE the cap working.

## Verifying the build

```bash
node scripts/smoke-test.ts
```

Renders the app in headless Chromium, takes 8 screenshots covering the
grid, hover, rating, colorway parser, lightbox, filter, and mobile
viewports. Output lands in `screenshots/`.

## Source-of-truth

| Concern         | Web file                              | Swift file                                         |
|-----------------|---------------------------------------|----------------------------------------------------|
| Tokens          | `src/styles/tokens.css`               | `RawDeck/DesignSystem/DesignSystem.swift`           |
| State           | `src/lib/use-photo-store.ts`          | `RawDeck/PhotoStore.swift`                          |
| Data shape      | `src/lib/photo-types.ts`              | `RawDeck/Models/Photo.swift`                        |
| Toolbar         | `src/features/toolbar/Toolbar.tsx`    | `RawDeck/Views/ToolbarView.swift`                   |
| Grid            | `src/features/grid/*`                 | `RawDeck/Views/PhotoGridView.swift` etc.            |
| Lightbox        | `src/features/lightbox/*`             | `RawDeck/Views/LightboxView.swift`                  |
| Colorway Parser | `src/features/colorway-parser/*`      | `RawDeck/Views/ColorwayParserView.swift`            |

See `docs/swiftui-port-spec.md` for the full mapping and `docs/token-diff.md`
for the design-token parity table.

## License

MIT — same as the upstream RawDeck repo.