# HRMony design guide

The rules for the signed-in app. The public site (landing, pricing, sign-in) has its own palette inside `components/landing` and `components/auth`.

## Surfaces

- Pages are white. Group content with `Card`, or `bg-card border rounded-xl` when a card component does not fit.
- No glass, backdrop blur, gradients, glow or coloured side borders. Shadows are for things that float: menus, dialogs and popovers. The dashboard header is the one exception, described below.
- Do not put a card inside a card. Use a divider or a tinted row.
- The dashboard header is transparent on purpose. The logo, the menu pill and the round buttons float over the page on frosted glass. On desktop they slide away on scroll down and return on scroll up. Do not replace it with a solid bar.

## Colour

Tokens live in `app/globals.css` and are used through Tailwind: `bg-primary`, `text-muted-foreground`, `border`.

Each role has a theme class on its layout that remaps `--primary`, `--accent` and `--ring`:

| Role | Class | Primary |
| --- | --- | --- |
| Superadmin | `.theme-superadmin` | red, `0 25% 45%` |
| Admin | `.theme-admin` | slate blue, `200 25% 38%` |
| HR manager | `.theme-hr-manager` | purple, `280 25% 45%` |
| Employee | `.theme-employee` | blue, `223 87% 56%` |

- Write `bg-primary`, `text-primary` or `bg-primary/10` and the role colour follows. Do not branch on the role.
- Write class names out in full. Tailwind cannot see a class assembled at runtime, such as `hover:${color}`, so it produces no CSS.
- Body text is `text-foreground` and secondary text is `text-muted-foreground`. Nothing lighter: `gray-300` and `gray-400` text fails contrast on white.
- The app has no dark mode, so do not add `dark:` classes.

## Type

- The root size is the browser's 16px. The smallest text is 12px (`text-xs`).
- One `h1` per page: `text-2xl font-semibold text-foreground`. `CardTitle` is an `h2`.
- Tables use `tabular-nums`, so numbers line up. Right-align amounts.
- Write headings and buttons in sentence case.

## Status, priority and money

- Show a status with `StatusBadge` and a priority with `PriorityBadge` from `components/StatusBadge`. Each has an icon and a label, so colour is never the only signal. Add new statuses to its map, not to the page.
- Format rupees with `formatPKR` from `lib/format-pkr`.
- Show a headline number with `StatTile`. Give it a `href` when there is a page behind the number.
- Show only real data. If a value is missing, show "—".

## Layers

Use the named z-index steps: `z-header` (40), `z-overlay` (50), `z-popover` (60), `z-toast` (70).

## Layout

- Design for a 360px screen first. Dialog forms use `grid-cols-1 sm:grid-cols-2`. Rows of filters use `flex-wrap`.
- Put wide tables in `Table`, which scrolls on its own, and give it a `containerLabel`.

## Motion

- Motion is short and plays once. It switches off for people who prefer reduced motion.
- Every signed-in page fades in through its role's `template.tsx`. Do not add entrance animations to single pages, cards or table rows.
- `stagger-in` eases children in one after another. Use it only for the welcome banner and the dashboard number cards.
- Clickable `StatTile`s lift slightly on hover and buttons press in slightly. Things that are not clickable do not move.
- Menus, dialogs and popovers keep the open and close animations of the Radix components. The dashboard header also slides, and its active tab highlight moves between tabs.
- Nothing loops except a loading spinner.

## Accessibility

- Every control has a name: a `Label` with `htmlFor`, or an `aria-label` for search boxes, filters and icon-only buttons. Name the item too: "Edit Annual leave", not "Edit".
- Navigate with links and act with buttons. Use `<Button asChild><Link/></Button>`, never a button inside a link.
- Keep the visible focus ring.

## Shared patterns

- New dropdowns use the shared `Select` from `components/ui/select`, not a native `<select>`. Radix reserves `""` for "no selection", so give an "all", "none" or "default" choice its own value and map it back at the edge.
- Confirm with `useConfirm` from `components/ui/confirm-provider`, never `window.confirm`.
- Data views show `LoadingState`, then `ErrorState` (with Retry), then `EmptyState`, then the data, all from `components/ui/data-states`.
- "No data yet" and "no match for the filters" are different empty states with different copy.
- Every control does something. Leave out buttons and tabs for features that do not exist yet.
