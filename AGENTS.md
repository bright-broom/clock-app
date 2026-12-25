# Clock App

> Minimal clock

---

## Quick Reference

```text
npm run dev          # development
npm run build        # production build
npm run test:run     # run tests
npm run type-check   # TypeScript check
npm run lint         # ESLint
npm run format       # Prettier
```

---

## Architecture

```text
src/
├─ app/[locale]/          # Next.js routing
├─ features/
│  └─ {feature}/          # Feature UI + model + public barrel
├─ components/            # Shared UI + application shell
├─ lib/
│  ├─ i18n/               # localization config
│  ├─ seo/                # metadata and alternate links
│  ├─ time/               # server-safe time utilities + client entry
│  ├─ utils/              # pure functions
│  ├─ web-vitals/         # [client] @/lib/web-vitals
│  └─ index.ts            # [server-safe] barrel
├─ test/                  # test utilities + setup
└─ types/                 # global declarations only
```

### Import Paths

```typescript
import { Clock } from '@/features/clock' // feature public API
import { TabBar } from '@/components/layout/TabBar'
import { formatTimeInZone } from '@/lib/time' // server-safe utility
import { useCurrentTime } from '@/lib/time/client' // client-only entry
import { WebVitals } from '@/lib/web-vitals' // client components
```

Dependencies flow in one direction: `app -> features -> components -> lib`.
Feature internals use relative imports. External consumers import only from the
Feature root `index.ts`. See `docs/architecture.md`.

---

## Before Handoff

Run `npm run verify` after the final edit. Do not push, merge, deploy, or
change repository settings without the owner asking.

---

## Code Style

| Prefer                             | Avoid                   |
| ---------------------------------- | ----------------------- |
| `type`                             | `interface`             |
| semantic color tokens              | hardcoded colors        |
| relative imports in lib            | circular `@/lib` in lib |
| barrel exports                     | deep file imports       |
| `void promise()` when not awaiting | bare `promise()` calls  |

Comments only where the reason isn't obvious from the code, kept to a line or
two. No JSDoc on every function.

### Patterns

```typescript
// Component
export function X(props: Props) {}

// Shared state hook
useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

// i18n
const t = useTranslations('namespace')

// Test wrapper
<IntlWrapper locale="ja"><Component /></IntlWrapper>
```

### Styling

```typescript
// Semantic tokens
bg-background  text-foreground  text-foreground-muted  border-border

// Avoid
bg-black  text-white  text-white/60  slate-900
```

---

## Visual Style

Plain and quiet. The time is the only thing that should draw attention.

- Use Tailwind's default spacing, radius, and font-size scale. No arbitrary
  "ratio" values like `mt-[1.618rem]`.
- No glow, ambient gradients, glassmorphism (`backdrop-blur`), decorative
  orbits/grids, blur-in entrance animations, or glowing status dots.
- No uppercase + wide letter-spacing "eyebrow" labels.
- Solid backgrounds, no card borders. Group with space and thin divider lines.
- One accent color, `now`. It marks the present: the line on the day, the
  timer's waterline, the running stopwatch, the slider. Don't use it for
  buttons or decoration.
- Big numerals are `font-extralight`. The Latin font has digits of one width,
  so `font-mono` isn't needed; it also breaks Japanese dates on iPhone.
- Motion: the 1s colon blink on the home clock and the timer's level going down.

### Home Clock Layout

Landscape: HH:MM is centered. Seconds are `absolute` to the right so they don't
shift the colon off center. Portrait: hours are stacked over minutes, aligned
left. The date sits in the top left corner. Anything that should disappear when
only the time is shown carries `data-chrome`.

---

## Accessibility

```typescript
role="timer"
aria-label={t('currentTime')}
```

```css
@media (prefers-reduced-motion: reduce) {
  animation: none;
}
```

---

## Pre-submit Checklist

```bash
npm run verify
```

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
