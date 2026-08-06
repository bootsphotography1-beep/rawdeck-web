# RawDeck Design Token Diff

Single source of truth for the design tokens that span both the Swift
native app and the web frontend. The right column wins on conflicts;
both implementations must read from this table.

## Color tokens

| Name                | Value     | Use                                                                 |
|---------------------|-----------|---------------------------------------------------------------------|
| `surfaceBase`       | `#121214` | App background                                                       |
| `surfaceRaised`     | `#1A1A1C` | Toolbar, filter bar                                                  |
| `surfaceElevated`   | `#232326` | Buttons, controls                                                    |
| `surfaceOverlay`    | `rgba(17,17,18,0.85)` | Drop-zone scrim                                            |
| `stageBlack`        | `#000000` | Photo stage (true black, not off-black — protects perceived black)   |
| `stageGutter`       | `#0A0A0B` | Skeleton/loading placeholder behind cells                            |
| `hairline`          | `rgba(255,255,255,0.06)`  | Default divider                                        |
| `hairlineStrong`    | `rgba(255,255,255,0.12)`  | Active divider                                         |
| `hairlineAccent`    | `rgba(255,255,255,0.20)`  | Hover divider                                          |
| `textPrimary`       | `#F0F0F2` | Headlines, important copy                                            |
| `textSecondary`     | `#A8A8B0` | Body text                                                            |
| `textTertiary`      | `#6B6B73` | Captions, meta                                                       |
| `textOnStage`       | `#FFFFFF` | Text on photo stage (true white for max contrast over photo)         |
| `textOnStageDim`    | `rgba(255,255,255,0.60)` | Dimmed text on photo stage                            |
| `accentPrimary`     | `#6B9EF5` | Single accent — deliberate blue, NOT AI purple                       |
| `accentPrimaryDim` | `rgba(107,158,245,0.18)` | Accent fill backgrounds                              |
| `accentSubtle`      | `#C7C7D1` | Subdued accent                                                        |
| `positive`          | `#66C78C` | Success state — muted green, not kelly                               |
| `warning`           | `#F2B24C` | Warning state — amber                                                |
| `destructive`       | `#F26666` | Reject flag, trash — muted red                                       |
| `destructiveDim`   | `rgba(242,102,102,0.18)` | Destructive fill backgrounds                       |
| `starActive`        | `#FAD66B` | Filled star rating — warm amber, Lightroom-adjacent                  |
| `starActiveDim`    | `rgba(250,214,107,0.18)` | Star rating fill backgrounds                       |
| `starInactive`      | `#6B6B73` | Empty star rating outline — same as textTertiary                     |

## Typography tokens

| Name              | Size  | Weight | Family              | Use                              |
|-------------------|-------|--------|---------------------|----------------------------------|
| `displayLarge`    | 22 px | 600    | SF Pro / system     | App wordmark + section titles    |
| `titleMedium`     | 15 px | 600    | SF Pro / system     | Button labels                    |
| `body`            | 13 px | 400    | SF Pro / system     | Default body copy                |
| `caption`         | 11 px | 400    | SF Pro / system     | Labels                           |
| `captionMono`     | 11 px | 400    | SF Mono / mono      | Numbers, EXIF, file metadata     |
| `captionMonoEmph` | 11 px | 600    | SF Mono / mono      | Mono + emphasis                  |
| `microMono`       | 10 px | 500    | SF Mono / mono      | Status bar / overlines           |

## Spacing tokens (4pt scale)

| Name   | Value | Common use                                       |
|--------|-------|--------------------------------------------------|
| `s1`   | 4 px  | Inline icon gap, micro padding                   |
| `s2`   | 8 px  | Cell internal padding                            |
| `s3`   | 12 px | Cell-to-cell gap, button internal padding        |
| `s4`   | 16 px | Toolbar padding, grid padding                    |
| `s5`   | 20 px | Section break (large gap)                        |
| `s6`   | 24 px | Card internal padding                            |
| `s8`   | 32 px | Major section break                              |
| `s10`  | 40 px | Hero vertical padding                            |
| `s12`  | 48 px | Empty-state vertical padding                     |
| `s16`  | 64 px | Maximum layout margin                            |

## Radius tokens

| Name    | Value | Use                                                 |
|---------|-------|-----------------------------------------------------|
| `sm`    | 4 px  | Pills, badges                                      |
| `md`    | 6 px  | Buttons, cells, controls                           |
| `lg`    | 10 px | Cards, panels, lightbox chrome                     |
| `pill`  | 999 px | Fully rounded (chip-style buttons, status dots)  |

## Motion tokens

| Name           | Value                                | Use                          |
|----------------|--------------------------------------|------------------------------|
| `ease`         | `cubic-bezier(0.16, 1, 0.3, 1)`     | All non-spring transitions  |
| `durationFast` | 120 ms                              | Hover, focus                 |
| `duration`     | 200 ms                              | Standard transitions         |
| `durationSlow` | 360 ms                              | Lightbox open, panel slide   |

## Source-of-truth locations

| Surface     | Path                                                                  |
|-------------|-----------------------------------------------------------------------|
| Swift       | `~/projects/RawDeck/RawDeck/DesignSystem/DesignSystem.swift`         |
| Web (TS)    | `~/projects/rawdeck-web/src/lib/tokens.ts`                           |
| Web (CSS)   | `~/projects/rawdeck-web/src/styles/tokens.css`                       |
| Web (Tailwind) | `@theme inline` block at top of `tokens.css`                       |

## Conflict resolution

If a value differs between Swift and web, the Swift `RDColor.*` enum is
the source of truth — it was authored first and matches the rest of the
production app. Update the web tokens to match. The web frontend was
designed to be 1:1 with the SwiftUI design tokens, NOT to invent new
ones.

## Anti-pattern: don't introduce these

These are the design tokens NOT to use, even if they seem appealing:

- No light mode — chrome is dark-locked for color accuracy.
- No pure `#000000` for chrome — that's only for the photo stage.
- No pure `#FFFFFF` for chrome text — use `textPrimary: #F0F0F2`.
- No AI-purple gradient on the accent — use the deliberate blue.
- No warm-beige/brass/oxblood palette — see the taste-skill banned
  palettes. Our neutral is cool (zinc/stone family), not warm.
- No Inter as the system font — system SF Pro / native stack wins.
- No Lucide icons — Phosphor on web, SF Symbols on Swift.