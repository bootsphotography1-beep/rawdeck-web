# RawDeck Web → SwiftUI Port Spec

This document maps every component in `~/projects/rawdeck-web/` (the web
design reference) to its SwiftUI equivalent in `~/projects/RawDeck/RawDeck/`.
The goal is that someone porting the design back to the native app can
treat the web version as a pixel-and-behavior spec.

## Design system: token parity

Both versions use the same color/type/spacing values. The Swift side
defines them in `RawDeck/DesignSystem/DesignSystem.swift` as
`RDColor`, `RDType`, `RDSpacing` enums. The web side defines them in
`src/styles/tokens.css` as CSS custom properties AND in
`src/lib/tokens.ts` as a TypeScript export of the same names.

| Token name (Swift)  | Web CSS var              | Web Tailwind class           |
|---------------------|--------------------------|------------------------------|
| `RDColor.surfaceBase`     | `--rd-surface-base`     | `bg-rd-surface-base`         |
| `RDColor.surfaceRaised`   | `--rd-surface-raised`   | `bg-rd-surface-raised`       |
| `RDColor.surfaceElevated` | `--rd-surface-elevated` | `bg-rd-surface-elevated`     |
| `RDColor.stageBlack`      | `--rd-stage-black`      | `bg-rd-stage-black`          |
| `RDColor.hairline`        | `--rd-hairline`         | `border-rd-hairline`         |
| `RDColor.textPrimary`     | `--rd-text-primary`     | `text-rd-text-primary`       |
| `RDColor.textSecondary`   | `--rd-text-secondary`   | `text-rd-text-secondary`     |
| `RDColor.accentPrimary`   | `--rd-accent-primary`   | `text-rd-accent-primary`     |
| `RDColor.starActive`      | `--rd-star-active`      | `text-rd-star-active`        |
| `RDColor.destructive`     | `--rd-destructive`      | `text-rd-destructive`        |
| `RDSpacing.s1`            | `--rd-s-1`              | `p-1` / `gap-1`              |
| `RDSpacing.s2`            | `--rd-s-2`              | `p-2` / `gap-2`              |
| `RDSpacing.s4`            | `--rd-s-4`              | `p-4` / `gap-4`              |

**Port rule:** when porting a component, do NOT hard-code a hex value or
px size in the SwiftUI side. Read the token name from this table, use
`RDColor.<token>` / `RDSpacing.<token>` / `RDType.<token>`. The web
version must already be doing the same — if it isn't, the web version
is wrong, not the Swift side.

## Component mapping

| Web component (rawdeck-web)                       | SwiftUI view (RawDeck)             |
|---------------------------------------------------|------------------------------------|
| `src/app/App.tsx`                                 | `RawDeckApp.swift` + `Views/ContentView.swift` |
| `src/features/toolbar/Toolbar.tsx`                | `Views/ToolbarView.swift`          |
| `src/features/toolbar/FilterBar.tsx`              | `Views/FilterBarView.swift`        |
| `src/features/toolbar/StatusBar.tsx`              | bottom strip inside `ContentView`  |
| `src/features/grid/PhotoGrid.tsx`                 | `Views/PhotoGridView.swift`        |
| `src/features/grid/ThumbnailCell.tsx`             | `Views/ThumbnailCell.swift`        |
| `src/features/grid/DropZone.tsx`                  | `Views/DropZoneView.swift`         |
| `src/features/lightbox/PhotoLightbox.tsx`         | `Views/LightboxView.swift`         |
| `src/features/lightbox/ThumbnailStrip.tsx`        | thumbnail HStack in `LightboxView` |
| `src/features/colorway-parser/ColorwayParserPanel.tsx` | `Views/ColorwayParserView.swift` |
| `src/lib/use-photo-store.ts`                      | `PhotoStore.swift`                 |
| `src/lib/photo-types.ts`                          | `Models/Photo.swift`               |
| `src/lib/image-loader.ts`                         | `Services/ThumbnailService.swift`  |

## State management parity

The web `usePhotoStore` reducer mirrors the Swift `PhotoStore` `enum Action`
cases 1:1. The dispatch-action names are deliberately the same as the
Swift method names:

| Web action                | Swift method (PhotoStore) |
|---------------------------|---------------------------|
| `{ type: "rate" }`        | `func rate(_ rating: Rating)` |
| `{ type: "toggleReject" }`| `func toggleReject()`     |
| `{ type: "select" }`      | `func select(_ ids: …)`   |
| `{ type: "openLightbox" }`| `func openLightbox(_ id: String)` |
| `{ type: "lightboxStep" }`| `func lightboxStep(_ dir: Int)` |
| `{ type: "setSort" }`     | `var sortMode: SortMode`  |
| `{ type: "setRatingFloor" }` | `var ratingFilter: RatingFilter` |
| `{ type: "toggleHideRejected" }` | `var hideRejected: Bool` |

## Keyboard shortcuts parity

Both surfaces wire these global shortcuts:

| Key          | Action                          | Swift location           |
|--------------|----------------------------------|--------------------------|
| `1`–`5`      | Rate selection / lightbox photo  | `ContentView.swift`      |
| `0`          | Clear rating                     | `ContentView.swift`      |
| `X`          | Toggle reject                    | `ContentView.swift`      |
| `Space`      | Open/close lightbox              | `ContentView.swift`      |
| `←` `→`      | Lightbox step                    | `ContentView.swift`      |
| `Esc`        | Close lightbox / clear selection | `ContentView.swift`      |
| `⌘A`         | Select all                       | NSEvent local monitor    |
| `Delete`     | Trash selected / all rejected    | `ContentView.swift`      |
| `⌘O`         | Import folder                    | command menu             |
| `⌘⇧O`        | Open in Pixelmator               | command menu             |
| `⌘⇧R`        | Reveal in Finder                 | command menu             |

## Image loading strategy parity

| Swift (CGImageSourceCreateThumbnailAtIndex) | Web (new Image() in scheduler) |
|---------------------------------------------|--------------------------------|
| 512px thumbnail for grid                    | 320px thumbnail for grid       |
| 1600px preview for lightbox                 | 1600px preview for lightbox    |
| Single-thumb-at-a-time decode (sequential)  | `MAX_PARALLEL=6` concurrent    |
| Memory freed by lazy load + on-demand only  | `MAX_DOM=12` LRU eviction      |
| CoreImage handles RAW natively              | Browsers can't decode RAW — proxy JPEGs in web demo |

The Swift implementation is *more* memory-efficient because CoreImage
is real, and the Swift code decodes one thumb at a time during scroll.
The web scheduler uses a 6/12 cap as a conservative approximation
that's also friendly to low-end machines.

## Color accuracy rule

Both surfaces explicitly DO NOT follow `prefers-color-scheme: light`.
The chrome is dark-locked at `#121214` base because that's what pro
photo apps do (Photos, Lightroom, Capture One) — flipping chrome color
based on system appearance would compromise the user's color perception
of the photos being culled.

Swift: Set `NSAppearance` to dark and don't change. Or rely on the
fact that SwiftUI's default `.preferredColorScheme(.dark)` modifier
locks the app. **However**: be aware that NSImage rendering can still
be affected by system color-management; the web version doesn't have
this concern.

## Visual differences

These are intentional differences between the web design reference
and the SwiftUI implementation:

1. **Web has a ColorwayParser side panel** that slides in from the right;
   the Swift ColorwayParser view is a full-window swap (it replaces
   ContentView when active). The web design is arguably better — consider
   changing the Swift behavior to use a `.sheet` or NSPanel overlay.

2. **Web uses 320px thumbs** vs Swift's 512px. The web uses smaller
   thumbs because Retina × dense grid → ~220px wide cells. If you bump
   Swift thumbs down to 320px, you'll save ~30% thumbnail memory at
   the cost of slightly less detail in the grid (mostly invisible at
   typical viewing sizes — the 1600px preview carries the load).

3. **Web rating+reject buttons** in the lightbox float at the bottom-left
   of the stage. Swift places them in the toolbar/overlay — design is
   functionally identical but ergonomically the floating HUD is faster.

4. **Web filter bar** has an "exact: ★N" row in addition to the floor
   row. The Swift side added this in commit `c68cbc1`. Parity exists.

## How to use this spec

1. Open the web frontend at `http://localhost:5173`.
2. Run through every screen (drop zone, grid, filter, lightbox, parser).
3. For each SwiftUI component, diff against its web counterpart using
   the table above. If a value is hardcoded in one and tokenized in the
   other, fix it.
4. Run `swift-host-without-xcode` skill's `check_braces.py` script
   before each commit — SwiftUI closures are easy to mangle with the
   patch tool.
5. Don't introduce new visual elements in the SwiftUI side that don't
   exist in the web version unless the user explicitly asks for them.
   The web frontend is the spec; the Mac app is the implementation.