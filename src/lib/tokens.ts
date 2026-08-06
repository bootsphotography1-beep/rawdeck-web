/**
 * Mirror of RDColor / RDType / RDSpacing from
 *   ~/projects/RawDeck/RawDeck/DesignSystem/DesignSystem.swift
 *
 * Single source of truth for color/typography/spacing in the web frontend.
 * Do not hard-code colors in components — reach for these tokens.
 */

export const RDColor = {
  surfaceBase:     "var(--rd-surface-base)",
  surfaceRaised:   "var(--rd-surface-raised)",
  surfaceElevated: "var(--rd-surface-elevated)",
  surfaceOverlay:  "var(--rd-surface-overlay)",

  stageBlack:      "var(--rd-stage-black)",
  stageGutter:     "var(--rd-stage-gutter)",

  hairline:        "var(--rd-hairline)",
  hairlineStrong:  "var(--rd-hairline-strong)",
  hairlineAccent:  "var(--rd-hairline-accent)",

  textPrimary:     "var(--rd-text-primary)",
  textSecondary:   "var(--rd-text-secondary)",
  textTertiary:    "var(--rd-text-tertiary)",
  textOnStage:     "var(--rd-text-on-stage)",
  textOnStageDim:  "var(--rd-text-on-stage-dim)",

  accentPrimary:   "var(--rd-accent-primary)",
  accentPrimaryDim:"var(--rd-accent-primary-dim)",
  accentSubtle:    "var(--rd-accent-subtle)",

  positive:        "var(--rd-positive)",
  warning:         "var(--rd-warning)",
  destructive:     "var(--rd-destructive)",
  destructiveDim:  "var(--rd-destructive-dim)",

  starActive:      "var(--rd-star-active)",
  starActiveDim:   "var(--rd-star-active-dim)",
  starInactive:    "var(--rd-star-inactive)",
} as const;

export const RDType = {
  displayLarge: { fontSize: 22, fontWeight: 600, lineHeight: 1.2 },
  titleMedium:  { fontSize: 15, fontWeight: 600, lineHeight: 1.3 },
  body:         { fontSize: 13, fontWeight: 400, lineHeight: 1.45 },
  caption:      { fontSize: 11, fontWeight: 400, lineHeight: 1.4 },
  captionMono:  { fontSize: 11, fontWeight: 400, lineHeight: 1.4, fontFamily: "var(--rd-font-mono)" },
  captionMonoEmph: { fontSize: 11, fontWeight: 600, lineHeight: 1.4, fontFamily: "var(--rd-font-mono)" },
  microMono:    { fontSize: 10, fontWeight: 500, lineHeight: 1.3, fontFamily: "var(--rd-font-mono)" },
} as const;

export const RDSpacing = {
  s1: "var(--rd-s-1)",
  s2: "var(--rd-s-2)",
  s3: "var(--rd-s-3)",
  s4: "var(--rd-s-4)",
  s5: "var(--rd-s-5)",
  s6: "var(--rd-s-6)",
  s8: "var(--rd-s-8)",
  s10: "var(--rd-s-10)",
  s12: "var(--rd-s-12)",
  s16: "var(--rd-s-16)",
} as const;

export const RDRadius = {
  sm: "var(--rd-radius-sm)",
  md: "var(--rd-radius-md)",
  lg: "var(--rd-radius-lg)",
  pill: "var(--rd-radius-pill)",
} as const;