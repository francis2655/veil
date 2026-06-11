# Veil — Design System

## Design Philosophy

Veil handles money. The design must communicate three things immediately:

1. **Privacy** — users should feel that their data is protected, not just told it is
2. **Clarity** — financial information must be scannable and unambiguous
3. **Trust** — the interface must feel professional, not experimental

The locked/revealed balance interaction is the core UX moment of the product. Everything in the design system supports that interaction.

---

## Visual Identity

### Personality
Dark. Minimal. Purposeful. Like a private bank, not a fintech startup.

Veil intentionally avoids the bright gradients and playful illustration style of most Web3 apps. The privacy narrative is reinforced visually — dark backgrounds, muted tones, selective use of accent colour only where action is required.

### Tone
- Copy is direct and short. No jargon.
- Amounts always show two decimal places: `$30.00`, never `$30`
- Wallet addresses truncate to `0xAda...9f12` — never full length in the UI
- Twitter handles display as `@ada_eth` — always with the `@`

---

## Colour Palette

### Core

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-bg` | `#0A0A0A` | Page background |
| `--color-surface` | `#111111` | Card backgrounds |
| `--color-surface-raised` | `#1A1A1A` | Elevated cards, modals |
| `--color-border` | `#2A2A2A` | Borders, dividers |
| `--color-border-subtle` | `#1E1E1E` | Subtle separators |

### Text

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-text-primary` | `#F5F5F5` | Headlines, primary labels |
| `--color-text-secondary` | `#A0A0A0` | Subtext, metadata |
| `--color-text-tertiary` | `#606060` | Placeholders, disabled |
| `--color-text-inverse` | `#0A0A0A` | Text on accent backgrounds |

### Accent

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-accent` | `#7C5CFC` | Primary CTA, active states |
| `--color-accent-hover` | `#9070FF` | Hover on accent elements |
| `--color-accent-subtle` | `#7C5CFC1A` | Accent tints, highlights |

### Semantic

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-positive` | `#22C55E` | Owed to you (credit) |
| `--color-negative` | `#EF4444` | You owe (debit) |
| `--color-warning` | `#F59E0B` | Unsettled, pending |
| `--color-locked` | `#404040` | Encrypted/locked state |
| `--color-locked-bg` | `#1C1C1C` | Locked balance card background |

### Trust Tiers

| Tier | Colour | Token |
|------|--------|-------|
| Trusted | `#22C55E` | `--color-trust-trusted` |
| Reliable | `#3B82F6` | `--color-trust-reliable` |
| Neutral | `#A0A0A0` | `--color-trust-neutral` |
| Caution | `#F59E0B` | `--color-trust-caution` |
| New | `#606060` | `--color-trust-new` |

---

## Typography

### Font Stack

```css
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', 'Courier New', monospace;
```

Use `--font-mono` for: wallet addresses, transaction hashes, encrypted state indicators (`****`).
Use `--font-sans` for everything else.

### Scale

| Token | Size | Weight | Usage |
|-------|------|--------|-------|
| `--text-xs` | 11px | 400 | Timestamps, metadata |
| `--text-sm` | 13px | 400 | Secondary labels, descriptions |
| `--text-base` | 15px | 400 | Body text |
| `--text-lg` | 17px | 500 | Card titles |
| `--text-xl` | 20px | 600 | Page titles |
| `--text-2xl` | 24px | 700 | Balance amounts (revealed) |
| `--text-3xl` | 30px | 700 | Hero balance |

Balance amounts always use `font-variant-numeric: tabular-nums` to prevent layout shift.

---

## Spacing

4px base unit. All spacing is a multiple of 4.

| Token | Value | Usage |
|-------|-------|-------|
| `--space-1` | 4px | Icon gaps |
| `--space-2` | 8px | Component internal padding |
| `--space-3` | 12px | Related items |
| `--space-4` | 16px | Default padding |
| `--space-6` | 24px | Card padding |
| `--space-8` | 32px | Section gaps |
| `--space-12` | 48px | Page-level spacing |

---

## Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | 6px | Badges, tags |
| `--radius-md` | 10px | Buttons, inputs |
| `--radius-lg` | 14px | Cards |
| `--radius-xl` | 20px | Modals |
| `--radius-full` | 9999px | Pills, avatars |

---

## Core Components

### Balance Card — Two States

**Locked:**
```
┌────────────────────────────────────┐
│                              🔒    │
│  Your balance                      │
│  ████████████                      │  animated pulse bars
│                                    │
│  [  Reveal balance  ]              │
└────────────────────────────────────┘
Background: --color-locked-bg
```

**Revealed (owed money):**
```
┌────────────────────────────────────┐
│                         ●●●●● 5:00 │  countdown timer
│  You are owed                      │
│  $85.00                            │  --color-positive, 30px mono
│                                    │
│  Bayo owes you     $20.00          │
│  Chloe owes you    $30.00  *       │
│  * after compression               │
└────────────────────────────────────┘
```

**Revealed (you owe):**
```
┌────────────────────────────────────┐
│                         ●●●●● 5:00 │
│  You owe                           │
│  $30.00                            │  --color-negative, 30px mono
│                                    │
│  [  Settle up  →  ]                │
└────────────────────────────────────┘
```

Auto-lock after exactly 5 minutes. Show countdown. Animate out on lock (blur + fade).

---

### Expense Card

```
┌────────────────────────────────────┐
│  🍗  Dinner at Chicken Republic    │
│      Ada paid  ·  Today 7:30pm     │           [•••]
└────────────────────────────────────┘
```

Amount never shown in feed. Tap for detail sheet.

---

### Trust Badge

```
● Trusted     green dot
● Reliable    blue dot
● Neutral     grey dot
● Caution     amber dot
● New         dark grey dot
```

Hover tooltip shows score number.

---

### Settlement Mode Picker

```
┌────────────────────────────────────┐
│  ◉  Smart                          │  accent border when selected
│     Minimise transactions.         │
│     Debts may be rerouted.         │
│                                    │
│  ○  Simple                         │
│     Pay exactly who you owe.       │
└────────────────────────────────────┘
```

---

## Layout

### Desktop (sidebar)

```
┌──────────────────────────────────────────────────────┐
│  Veil                              @ada_eth  [0x...]  │  60px nav
├────────────┬─────────────────────────────────────────┤
│  240px     │                                         │
│            │  [main content]                         │
│  Dashboard │                                         │
│  Groups    │                                         │
│  Profile   │                                         │
└────────────┴─────────────────────────────────────────┘
```

Mobile: sidebar becomes bottom tab bar (Home, Groups, Notifications, Profile).
Max content width: 1100px, centred.

---

## Motion

No decorative animation. Everything has a purpose.

| Interaction | Duration | Easing |
|-------------|----------|--------|
| Balance reveal | 300ms | ease-out |
| Balance lock | 200ms | ease-in |
| Modal open | 200ms | ease-out |
| Modal close | 150ms | ease-in |
| Notification slide-in | 250ms | ease-out |
| Button press | 80ms | ease-in-out |

---

## Empty States

| Screen | Copy | Action |
|--------|------|--------|
| No groups | "Create a group to start splitting" | [New Group] |
| No expenses | "Add the first expense" | [Add Expense] |
| No notifications | "You're all caught up" | — |
| All settled | "All settled up" | — |

Illustrations: simple SVG line icons in `--color-border`. No third-party libraries.

---

## Forms

### Amount Input

```
┌────────────────────────────────────┐
│  $  [          0.00              ] │
└────────────────────────────────────┘
```

24px monospace, dollar prefix, tabular nums. Encryption is silent and imperceptible.

### Member Search

```
┌────────────────────────────────────┐
│  @  [  Search by handle...       ] │
└────────────────────────────────────┘
    ↓ after 300ms debounce
┌────────────────────────────────────┐
│  🟣 @bayo_eth  ● Trusted  [+ Add]  │
│  🔵 @chloe     ● Reliable [+ Add]  │
└────────────────────────────────────┘
```

Not found: show invite link option.

---

## Accessibility

- Minimum contrast 4.5:1 for all text
- Focus rings: `2px solid var(--color-accent)`, `outline-offset: 2px`
- Locked balance: `aria-label="Balance hidden. Click to reveal."`
- Revealed balance: `aria-label="Balance revealed. Auto-locks in [time]."`
- Placeholder bars: `aria-hidden="true"`
- All colour-only states have text alternatives
- Modals trap focus and return it on close