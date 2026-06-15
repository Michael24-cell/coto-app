# Coto Trainer App — Part 1: CSS & Design System

**Version:** 1.0  
**Status:** Final. Passed to Claude Code at the start of every increment. Never deviate from these tokens without updating this file first.

---

## How This File Gets Used

At the start of every Claude Code session, paste this file in full. Every component, every screen, every print stylesheet uses only the tokens defined here. No hardcoded hex values anywhere in the codebase. No inline styles except for truly dynamic values (e.g. a progress bar width calculated from data).

---

## Fonts

Loaded via Google Fonts. Add to `app/layout.tsx` once, available everywhere.

```typescript
// app/layout.tsx
import { Playfair_Display, DM_Sans } from 'next/font/google'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})
```

To swap fonts later: change the import and the variable assignment. One edit. Everything updates.

---

## CSS Custom Properties

Defined in `app/globals.css`. These are the only color and spacing values used anywhere in the app.

```css
:root {
  /* ── Fonts ── */
  --font-serif: 'Playfair Display', Georgia, serif;
  --font-sans: 'DM Sans', system-ui, sans-serif;

  /* ── Backgrounds ── */
  --bg-primary: #fafaf8;      /* App shell — barely off-white, never clinical */
  --bg-secondary: #f4f4f1;    /* Cards, sidebar, input fields */
  --bg-tertiary: #eeecea;     /* Hover states, dividers, subtle wells */
  --bg-inverse: #1e1e1c;      /* Live session mode — warm charcoal, full coverage */
  --bg-inverse-raised: #2a2a27; /* Cards and surfaces inside live session mode */

  /* ── Text ── */
  --text-primary: #1c1c1a;    /* Warm charcoal — all primary content */
  --text-secondary: #5c5c58;  /* Labels, metadata, helper text */
  --text-tertiary: #9c9c96;   /* Placeholders, disabled states, timestamps */
  --text-inverse: #f4f4f1;    /* Text on dark backgrounds (live session mode) */
  --text-inverse-secondary: #a8a8a0; /* Secondary text in live session mode */

  /* ── Accent — Suggestion Yellow ── */
  --accent-suggestion: #f9e94e;       /* Sunshine yellow — suggestion highlights */
  --accent-suggestion-bg: #fefce8;    /* Very pale yellow wash — suggestion card bg */
  --accent-suggestion-border: #f5e035; /* Slightly deeper for left border accent */

  /* ── Accent — Completion Green ── */
  --accent-complete: #22a364;         /* Completed sets, done states */
  --accent-complete-bg: #f0faf5;      /* Pale green wash — completion backgrounds */
  --accent-complete-subtle: #d1f0e2;  /* Checkmarks, badges */

  /* ── Borders ── */
  --border-subtle: #e8e8e4;   /* Default card and input borders */
  --border-medium: #d4d4ce;   /* Stronger dividers, focused inputs */
  --border-strong: #a8a8a0;   /* Prominent separators */
  --border-inverse: #3a3a36;  /* Borders in live session mode */

  /* ── Status ── */
  --status-warning: #e8a020;  /* Caution flags — medical, overdue */
  --status-warning-bg: #fef8ec;
  --status-error: #d63c3c;    /* Errors, destructive actions */
  --status-error-bg: #fef2f2;

  /* ── App UI Spacing Scale ── */
  /* Tablet-first. Generous touch targets. Minimum interactive element: 44px. */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;

  /* ── App UI Typography Scale ── */
  --text-xs: 0.75rem;    /* 12px — timestamps, fine print */
  --text-sm: 0.875rem;   /* 14px — metadata, labels */
  --text-base: 1rem;     /* 16px — body text */
  --text-lg: 1.125rem;   /* 18px — emphasized body */
  --text-xl: 1.25rem;    /* 20px — card titles */
  --text-2xl: 1.5rem;    /* 24px — section headers */
  --text-3xl: 1.875rem;  /* 30px — page titles */
  --text-4xl: 2.25rem;   /* 36px — display, hero text */

  /* ── Radius ── */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-full: 9999px;

  /* ── Shadows ── */
  --shadow-sm: 0 1px 3px rgba(28, 28, 26, 0.06), 0 1px 2px rgba(28, 28, 26, 0.04);
  --shadow-md: 0 4px 12px rgba(28, 28, 26, 0.08), 0 2px 4px rgba(28, 28, 26, 0.04);
  --shadow-lg: 0 8px 24px rgba(28, 28, 26, 0.10), 0 4px 8px rgba(28, 28, 26, 0.05);

  /* ── Transitions ── */
  --transition-fast: 120ms ease;
  --transition-base: 200ms ease;
  --transition-slow: 320ms ease;

  /* ── Layout ── */
  --sidebar-width: 240px;
  --sidebar-collapsed-width: 64px;
  --content-max-width: 900px;
  --touch-target-min: 44px;
}
```

---

## Typography Rules

### Headings — Serif (Playfair Display)

Used for: page titles, section headers, client names in profile view, report headings, workout sheet titles.

Never used for: UI labels, form fields, navigation items, data, buttons.

```css
.heading-display {
  font-family: var(--font-serif);
  font-size: var(--text-4xl);
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.heading-page {
  font-family: var(--font-serif);
  font-size: var(--text-3xl);
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.2;
  letter-spacing: -0.01em;
}

.heading-section {
  font-family: var(--font-serif);
  font-size: var(--text-2xl);
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.25;
}

.heading-card {
  font-family: var(--font-serif);
  font-size: var(--text-xl);
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.3;
}
```

### Body & UI — Sans-serif (DM Sans)

Used for: everything else. Body text, labels, buttons, inputs, metadata, navigation, data values.

```css
.body-lg {
  font-family: var(--font-sans);
  font-size: var(--text-lg);
  font-weight: 400;
  color: var(--text-primary);
  line-height: 1.6;
}

.body-base {
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-weight: 400;
  color: var(--text-primary);
  line-height: 1.6;
}

.body-sm {
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 400;
  color: var(--text-secondary);
  line-height: 1.5;
}

.label {
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--text-secondary);
  line-height: 1.4;
  letter-spacing: 0.01em;
}

.overline {
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-tertiary);
  line-height: 1.4;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
```

---

## Component Patterns

### Cards

The primary UI container. Used for client list items, workout exercises, session summary panels.

```css
.card {
  background: var(--bg-primary);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  padding: var(--space-6);
}

.card-raised {
  background: var(--bg-primary);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  padding: var(--space-6);
}

.card-secondary {
  background: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: var(--space-5);
}
```

### Suggestion Card — The Yellow Treatment

The highlight feel. Left border accent, very pale yellow wash. Not a warning. Not a shout. Like a highlighter dragged across something worth noticing.

```css
.suggestion-card {
  background: var(--accent-suggestion-bg);
  border: 1px solid var(--border-subtle);
  border-left: 3px solid var(--accent-suggestion-border);
  border-radius: var(--radius-md);
  padding: var(--space-4) var(--space-5);
  transition: background var(--transition-fast);
}

.suggestion-highlight {
  background: var(--accent-suggestion);
  border-radius: 2px;
  padding: 1px 3px;
  /* Used inline on specific text — the crayon highlight feel */
}
```

### Completion States — Green

```css
.exercise-complete {
  background: var(--accent-complete-bg);
  border-color: var(--accent-complete-subtle);
}

.set-complete-indicator {
  width: 28px;
  height: 28px;
  min-width: 28px;
  border-radius: var(--radius-full);
  background: var(--accent-complete);
  display: flex;
  align-items: center;
  justify-content: center;
  /* Contains white checkmark SVG */
}

.set-pending-indicator {
  width: 28px;
  height: 28px;
  min-width: 28px;
  border-radius: var(--radius-full);
  border: 2px solid var(--border-medium);
  background: transparent;
  cursor: pointer;
  transition: border-color var(--transition-fast), background var(--transition-fast);
}

.set-pending-indicator:hover {
  border-color: var(--accent-complete);
  background: var(--accent-complete-bg);
}
```

### Buttons

Minimum height 44px throughout — non-negotiable for tablet use.

```css
.btn-primary {
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-weight: 500;
  color: var(--bg-primary);
  background: var(--text-primary);
  border: none;
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-6);
  min-height: var(--touch-target-min);
  cursor: pointer;
  transition: opacity var(--transition-fast);
  letter-spacing: 0.01em;
}

.btn-primary:hover { opacity: 0.85; }
.btn-primary:active { opacity: 0.75; }

.btn-secondary {
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-weight: 500;
  color: var(--text-primary);
  background: transparent;
  border: 1.5px solid var(--border-medium);
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-6);
  min-height: var(--touch-target-min);
  cursor: pointer;
  transition: background var(--transition-fast), border-color var(--transition-fast);
}

.btn-secondary:hover {
  background: var(--bg-secondary);
  border-color: var(--border-strong);
}

.btn-ghost {
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-weight: 500;
  color: var(--text-secondary);
  background: transparent;
  border: none;
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-4);
  min-height: var(--touch-target-min);
  cursor: pointer;
  transition: background var(--transition-fast), color var(--transition-fast);
}

.btn-ghost:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.btn-danger {
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-weight: 500;
  color: var(--status-error);
  background: var(--status-error-bg);
  border: 1.5px solid transparent;
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-6);
  min-height: var(--touch-target-min);
  cursor: pointer;
  transition: border-color var(--transition-fast);
}

.btn-danger:hover { border-color: var(--status-error); }
```

### Form Inputs

```css
.input {
  font-family: var(--font-sans);
  font-size: var(--text-base);
  color: var(--text-primary);
  background: var(--bg-secondary);
  border: 1.5px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-4);
  min-height: var(--touch-target-min);
  width: 100%;
  transition: border-color var(--transition-fast), background var(--transition-fast);
  outline: none;
}

.input::placeholder { color: var(--text-tertiary); }

.input:focus {
  border-color: var(--text-primary);
  background: var(--bg-primary);
}

.input:disabled {
  color: var(--text-tertiary);
  cursor: not-allowed;
  opacity: 0.6;
}

.input-label {
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: var(--space-2);
  display: block;
}
```

### Status Flags — Medical and Warning

Medical flags and emergency contact are always visible in session view. They use the warning color, never hidden, never subtle.

```css
.flag-medical {
  background: var(--status-warning-bg);
  border: 1px solid var(--status-warning);
  border-radius: var(--radius-sm);
  padding: var(--space-2) var(--space-3);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--status-warning);
}

.flag-emergency {
  background: var(--status-error-bg);
  border: 1px solid var(--status-error);
  border-radius: var(--radius-sm);
  padding: var(--space-2) var(--space-3);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--status-error);
}
```

---

## Layout System

### App Shell

Sidebar collapses to icons on tablet. Content area is always scrollable. No horizontal scroll anywhere.

```css
.app-shell {
  display: flex;
  min-height: 100vh;
  background: var(--bg-primary);
}

.sidebar {
  width: var(--sidebar-width);
  min-width: var(--sidebar-width);
  background: var(--bg-secondary);
  border-right: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  transition: width var(--transition-slow), min-width var(--transition-slow);
  overflow: hidden;
}

.sidebar.collapsed {
  width: var(--sidebar-collapsed-width);
  min-width: var(--sidebar-collapsed-width);
}

.content-area {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-8);
}

.content-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
}

/* Tablet — sidebar collapses by default */
@media (max-width: 1024px) {
  .sidebar { width: var(--sidebar-collapsed-width); min-width: var(--sidebar-collapsed-width); }
  .content-area { padding: var(--space-6); }
}

@media (max-width: 640px) {
  .content-area { padding: var(--space-4); }
}
```

### Sidebar Header — Trainer Branding

The trainer's name and logo live here. This is what makes the app feel like theirs.

```css
.sidebar-header {
  padding: var(--space-6);
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 72px;
}

.trainer-logo {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  object-fit: cover;
  background: var(--bg-tertiary);
  flex-shrink: 0;
}

.trainer-name {
  font-family: var(--font-serif);
  font-size: var(--text-base);
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.trainer-business {
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
```

### Sidebar Navigation

```css
.nav-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  margin: var(--space-1) var(--space-2);
  border-radius: var(--radius-md);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-weight: 400;
  color: var(--text-secondary);
  cursor: pointer;
  transition: background var(--transition-fast), color var(--transition-fast);
  min-height: var(--touch-target-min);
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
}

.nav-item:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.nav-item.active {
  background: var(--bg-tertiary);
  color: var(--text-primary);
  font-weight: 500;
}

.nav-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  color: inherit;
}
```

---

## Live Session Mode

The app shifts into a focused mode when a session is live. Darker, minimal, distraction-free. The trainer is on the floor.

```css
.session-shell {
  min-height: 100vh;
  background: var(--bg-inverse);
  color: var(--text-inverse);
  display: flex;
  flex-direction: column;
}

/* Persistent header — never scrolls away */
.session-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: var(--bg-inverse);
  border-bottom: 1px solid var(--border-inverse);
  padding: var(--space-4) var(--space-6);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.session-client-name {
  font-family: var(--font-serif);
  font-size: var(--text-2xl);
  font-weight: 600;
  color: var(--text-inverse);
}

/* Medical and emergency flags in session header */
.session-flags {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

/* Override flag colors for dark background */
.session-shell .flag-medical {
  background: rgba(232, 160, 32, 0.15);
  border-color: rgba(232, 160, 32, 0.4);
  color: #f0b84a;
}

.session-shell .flag-emergency {
  background: rgba(214, 60, 60, 0.15);
  border-color: rgba(214, 60, 60, 0.4);
  color: #e86b6b;
}

.session-content {
  flex: 1;
  padding: var(--space-6);
  max-width: 680px;
  margin: 0 auto;
  width: 100%;
}

/* Exercise card in session mode */
.session-exercise-card {
  background: var(--bg-inverse-raised);
  border: 1px solid var(--border-inverse);
  border-radius: var(--radius-lg);
  padding: var(--space-5) var(--space-6);
  margin-bottom: var(--space-4);
}

.session-exercise-name {
  font-family: var(--font-serif);
  font-size: var(--text-xl);
  font-weight: 600;
  color: var(--text-inverse);
  margin-bottom: var(--space-2);
}

.session-exercise-cue {
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  color: var(--text-inverse-secondary);
  margin-bottom: var(--space-4);
  font-style: italic;
}

/* Set row in session mode */
.session-set-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) 0;
  border-top: 1px solid var(--border-inverse);
}

/* Rest timer */
.session-timer {
  font-family: var(--font-sans);
  font-size: var(--text-4xl);
  font-weight: 300;
  color: var(--text-inverse);
  letter-spacing: 0.05em;
  text-align: center;
  padding: var(--space-8) 0;
}
```

---

## Print Stylesheet

A completely separate spacing and typography scale. This is a designed document, not a blown-up app screen. Applied only at the print route.

```css
@media print {
  /* Reset all app chrome */
  * { box-shadow: none !important; }

  /* Print-specific tokens */
  :root {
    --print-font-serif: 'Playfair Display', Georgia, serif;
    --print-font-sans: 'DM Sans', Helvetica, Arial, sans-serif;
    --print-text-primary: #000000;  /* Pure black for print clarity */
    --print-text-secondary: #444444;
    --print-border: #cccccc;
    --print-bg: #ffffff;

    /* Larger than app UI — clients may be 65+ */
    --print-text-xs: 9pt;
    --print-text-sm: 10pt;
    --print-text-base: 12pt;
    --print-text-lg: 14pt;
    --print-text-xl: 16pt;
    --print-text-2xl: 20pt;
    --print-text-3xl: 26pt;
  }

  body {
    font-family: var(--print-font-sans);
    font-size: var(--print-text-base);
    color: var(--print-text-primary);
    background: var(--print-bg);
    margin: 0;
    padding: 0;
  }

  /* Page setup */
  @page {
    margin: 18mm 16mm;
    size: letter portrait;
  }

  /* Trainer branding header */
  .print-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding-bottom: 12pt;
    border-bottom: 2px solid var(--print-text-primary);
    margin-bottom: 16pt;
  }

  .print-trainer-name {
    font-family: var(--print-font-serif);
    font-size: var(--print-text-3xl);
    font-weight: 700;
    color: var(--print-text-primary);
    line-height: 1.1;
  }

  .print-trainer-meta {
    font-size: var(--print-text-sm);
    color: var(--print-text-secondary);
    margin-top: 3pt;
  }

  .print-client-name {
    font-family: var(--print-font-serif);
    font-size: var(--print-text-2xl);
    font-weight: 600;
    color: var(--print-text-primary);
  }

  .print-session-meta {
    font-size: var(--print-text-sm);
    color: var(--print-text-secondary);
    margin-top: 2pt;
  }

  /* Section headers */
  .print-section-title {
    font-family: var(--print-font-sans);
    font-size: var(--print-text-xs);
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--print-text-secondary);
    margin: 14pt 0 6pt;
  }

  /* Exercise rows */
  .print-exercise-row {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 8pt;
    padding: 7pt 0;
    border-bottom: 0.5pt solid var(--print-border);
    page-break-inside: avoid;
  }

  .print-exercise-name {
    font-size: var(--print-text-lg);
    font-weight: 500;
    color: var(--print-text-primary);
  }

  .print-exercise-params {
    font-size: var(--print-text-base);
    color: var(--print-text-secondary);
    white-space: nowrap;
  }

  .print-exercise-cue {
    font-size: var(--print-text-sm);
    color: var(--print-text-secondary);
    font-style: italic;
    margin-top: 2pt;
    grid-column: 1 / -1;
  }

  .print-exercise-modification {
    font-size: var(--print-text-sm);
    color: var(--print-text-secondary);
    grid-column: 1 / -1;
    margin-top: 2pt;
  }

  /* Trainer note at bottom */
  .print-trainer-note {
    margin-top: 20pt;
    padding-top: 10pt;
    border-top: 1px solid var(--print-border);
    font-size: var(--print-text-sm);
    color: var(--print-text-secondary);
    font-style: italic;
  }

  /* Page break control */
  .print-section { page-break-inside: avoid; }
  .print-keep-together { page-break-inside: avoid; }
  .print-page-break { page-break-before: always; }

  /* Hide everything that isn't the print view */
  .no-print { display: none !important; }
}
```

---

## Tailwind Config Integration

These CSS variables map to Tailwind via `tailwind.config.ts`. This means you can use both `className` Tailwind utilities and CSS variables interchangeably.

```typescript
// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: 'var(--bg-primary)',
          secondary: 'var(--bg-secondary)',
          tertiary: 'var(--bg-tertiary)',
          inverse: 'var(--bg-inverse)',
        },
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          tertiary: 'var(--text-tertiary)',
          inverse: 'var(--text-inverse)',
        },
        accent: {
          suggestion: 'var(--accent-suggestion)',
          complete: 'var(--accent-complete)',
        },
        border: {
          subtle: 'var(--border-subtle)',
          medium: 'var(--border-medium)',
          strong: 'var(--border-strong)',
        },
        status: {
          warning: 'var(--status-warning)',
          error: 'var(--status-error)',
        },
      },
      fontFamily: {
        serif: ['var(--font-serif)'],
        sans: ['var(--font-sans)'],
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
      },
      minHeight: {
        touch: 'var(--touch-target-min)',
      },
    },
  },
  plugins: [],
}

export default config
```

---

## Rules for Claude Code

When building any component, follow these rules without exception:

1. Never hardcode a hex color value. Always use a CSS variable.
2. Never set a button, link, or interactive element below 44px height.
3. Serif font is for headings and client names only. Everything else is sans-serif.
4. The live session view uses the dark inverse palette. Never mix light and dark mode tokens within a view.
5. Suggestion cards always use the yellow treatment — left border + pale bg wash. Never just yellow text.
6. Completion states always use green. Never a checkmark without the green indicator behind it.
7. Medical flags are always visible in session view. They are never hidden behind a toggle or collapsed.
8. Print styles use the print token scale. Never the app token scale.
9. All transitions use the defined `--transition-*` values. No arbitrary durations.
10. All spacing uses the `--space-*` scale. No arbitrary pixel values.
ENDOFFILE
echo "done"