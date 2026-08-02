# Letters — Style Reference (KnockMedic drlab source of truth)

Theme: light. Medical letterwriting aesthetic. 99% monochrome: pure white canvas,
near-black text (#070709), pill-shaped dark CTAs, 18px rounded cards on hairline
shadows. ONE vivid blue (#2597d0) reserved for functional punctuation — icons,
status dots, links, micro-graphics — never buttons or large fills. Open Runde
(substitute Manrope/Inter Tight) for all headings/display with tight tracking
(-0.04em at 28px+). Inter for body/UI.

## Colors
| Name | Value | Token | Role |
|------|-------|-------|------|
| Obsidian | #070709 | --color-obsidian | Primary text, filled CTA buttons, dark surfaces |
| Paper White | #ffffff | --color-paper-white | Page/card background, button text |
| Cloud Gray | #f5f5f5 | --color-cloud-gray | Secondary surfaces / section backgrounds |
| Sky Tint | #d7e6f5 | --color-sky-tint | Card shadow tint, subtle blue surface, selected highlight |
| Charcoal | #60606c | --color-charcoal | Body text, secondary copy, muted borders |
| Slate | #8b8b8b | --color-slate | Tertiary text, inactive borders, placeholders |
| Ink | #151515 | --color-ink | Heading color, strong dividers |
| Surgical Blue | #2597d0 | --color-surgical-blue | Icon strokes, status dots, links, small accents ONLY |
| Sky Gradient | linear-gradient(180deg,#779bc1 0%,#9abfda 58%,#cbdcec 100%) | --color-sky-gradient | Hero/auth ONLY |

## Typography
- Display font: Open Runde (substitute Manrope / Inter Tight). Weights 400-900. --font-display
- Body/UI font: Inter. --font-sans
- Type scale:
  - caption 12 / 1.2 / -0.01
  - body-sm 14 / 1.4 / -0.01
  - body 16 / 1.49 / -0.01
  - body-lg 18 / 1.4 / -0.01
  - subheading 20 / 1.4 / -0.04
  - heading-sm 28 / 1.2 / -0.04
  - heading 44 / 1.1 / -0.04
  - display 80 / 0.9 / -0.04
- Headings 28px+ keep letter-spacing -0.04em (never flatten). Weight 600 for headings.

## Radius
tags 100px · cards 18px · icons 8px · inputs 12px · buttons 100px · nav-pills 100px · large-cards 32-48px

## Shadows (near-invisible, low opacity, large blur — never > 0.1 opacity)
- subtle:   rgba(228,229,231,0.24) 0 1px 2px
- subtle-2: rgba(36,36,40,0.1) 0 1px 2px, rgba(36,36,40,0.09) 0 3px 3px, rgba(36,36,40,0.05) 0 6px 4px, rgba(36,36,40,0.01) 0 11px 4px  (pill buttons)
- subtle-3: rgba(23,107,197,0.08) 0 1px 1px, rgba(23,107,197,0.07) 0 3px 3px  (blue accent elements)
- xl:       rgba(16,55,132,0.03) 0 17px 37px, rgba(16,55,132,0.03) 0 67px 67px, rgba(16,55,132,0.02) 0 150px 90px  (feature cards)

## Spacing — base 4px: 4 8 12 16 20 24 28 32 36 40 52 56 80 96 100 120

## Component rules
- Pill Primary Button: filled #070709 (Obsidian), 100px radius, white text, Open Runde/display 14-16 weight 500, shadow-subtle-2. NEVER a chromatic fill.
- Outlined Ghost Button: transparent, 1px border (#bebecc / obsidian), pill, obsidian text. Secondary actions.
- Feature/Content Card: white, 18px radius, 40-48px padding, shadow-xl (blue-tinted atmospheric), display heading + charcoal body.
- Upload Drop Zone: dashed 1px #bebecc, 12px radius, 16px padding, envelope icon in surgical-blue; hover border → #8b8b8b.
- Pill Tag/Chip: 100px radius, white bg, 1px border, icon (surgical-blue) + label.
- Sidebar/Nav: white, active state = subtle sky-tint pill; Surgical Blue used ONLY for icon glyphs, never large fills.
- Inputs: 12px radius, hairline border, charcoal label hierarchy.
- Tables: hairline borders, Cloud Gray zebra striping, sticky headers if long, Surgical Blue for actionable text/links only.

## Status / badge system (restrained, semantic; tint/opacity variants; red reserved for critical/SOS only)
Waiting / Requested → amber tint · In Consultation / Processing → surgical-blue tint ·
Completed / Credited / Report Ready → emerald tint · Report Pending → slate tint ·
Critical / SOS / Failed → single reserved red.

## Rules (no exceptions)
- Surgical Blue (#2597d0) = icons, status dots, links, micro-accents only. Never buttons, never large fills, never text > 2 words.
- No shadow exceeds 0.1 opacity.
- Open Runde/display font is the only heading font. No Helvetica/Roboto/system for headings.
- Letter-spacing on headings 28px+ stays -0.04em.
- All pill elements use full 100px radius.
- Sky gradient ONLY on login/auth/welcome — never inside the authenticated dashboard.

## Tailwind v4 @theme (see src/index.css for the applied, project-mapped version)
