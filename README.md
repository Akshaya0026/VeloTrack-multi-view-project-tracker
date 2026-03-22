# VeloTrack — Multi-View Project Tracker

A fully functional project management UI built for the **Velozity Global Solutions Front-End Developer Assessment**.

## Live Demo
> Deploy to Vercel: connect your GitHub repo to Vercel (free tier).

---

## Setup Instructions

```bash
npm install
npm run dev
# Opens at http://localhost:5173

npx tsc --noEmit   # type check
npm run build       # production build
```

**Requirements:** Node.js 18+, npm 9+

---

## State Management — Why Zustand

I chose **Zustand** over `React Context + useReducer` for these reasons:

1. **No boilerplate** — Stores are plain TypeScript objects with co-located actions. Context+useReducer requires Provider wrappers, action type unions, and dispatch spread across files.
2. **Selector subscriptions** — Components subscribe to exactly the slice they need (`useTaskStore(s => s.tasks)`), preventing unnecessary re-renders. Context causes all consumers to re-render whenever any value changes.
3. **Cross-cutting state** — Filters, active view, sort config, and collaboration state all need to share state. Zustand's single-store model is natural; Context requires nested Providers or one bloated context.
4. **Derived selectors** — Functions like `filteredTasks()`, `columnTasks(status)`, `hasActiveFilters()` call `get()` internally, keeping derived data close to its source without `useMemo` boilerplate everywhere.

---

## Virtual Scrolling — How It Works

`src/hooks/useVirtualScroll.ts` — no external library.

### Algorithm
```
BUFFER = 5 rows
startIndex = max(0, floor(scrollTop / ROW_HEIGHT) - BUFFER)
endIndex   = min(itemCount, ceil((scrollTop + containerHeight) / ROW_HEIGHT) + BUFFER)
offsetY    = startIndex * ROW_HEIGHT
```

### DOM Structure
```html
<div style="height:containerHeight; overflow-y:auto">     <!-- scroll container -->
  <div style="height: itemCount * ROW_HEIGHT">            <!-- spacer (correct scrollbar) -->
    <div style="position:absolute; top: offsetY + i*H">  <!-- only visible rows -->
```

### Smoothness
- `requestAnimationFrame` throttles setState so scroll events don't force synchronous re-renders on each pixel
- 5-row buffer eliminates blank gaps on fast scroll
- Fixed `52px` row height avoids layout measurement

---

## Drag-and-Drop — How It Works

`src/hooks/useDragDrop.ts` — Pointer Events API, no library.

### Flow
1. **`pointerdown`** — Clone card DOM node into a `position:fixed` ghost (`opacity:0.75, rotate(2deg), box-shadow`). Insert a dashed placeholder `<div>` of the same height at the card's position; hide the original with `display:none`.
2. **`pointermove`** — Move ghost to `(clientX - offsetX, clientY - offsetY)`. Use `document.elementFromPoint()` (with ghost's `pointerEvents:none`) to detect which column `[data-column-id]` is under the cursor. Update Zustand `overColumnId` so columns highlight via `ring-2` class.
3. **`pointerup`** — If over a valid column, call `updateTaskStatus()`. Otherwise, CSS-transition ghost back to origin coordinates then fade out. Either way: remove ghost + placeholder, restore card.

**Touch:** Pointer Events unify mouse + touch — no separate `touchstart` handlers needed. `touchAction: 'none'` on cards prevents scroll conflict.

**Placeholder:** Inserted as a real DOM node before the `display:none` card so the column's flex layout holds its shape exactly — no layout shift.

---

## Lighthouse Performance

Run `npm run build && npx serve dist`, open Chrome DevTools → Lighthouse → Desktop mode, generate report. Screenshot required for submission.

Key optimizations:
- Virtual scrolling keeps DOM size small (< 100 list rows rendered at once)
- Zustand selectors prevent unnecessary re-renders
- `requestAnimationFrame` in virtual scroll prevents jank
- `will-change: transform` on ghost element for GPU compositing
- No heavy external UI component libraries

---

## Project Structure

```
src/
├── components/
│   ├── collaboration/   CollaborationBar.tsx
│   ├── filters/         FilterBar.tsx
│   ├── kanban/          KanbanView, KanbanColumn, TaskCard
│   ├── layout/          AppShell, Header
│   ├── list/            ListView
│   ├── timeline/        TimelineView
│   └── ui/              Avatar, Badge, EmptyState, MultiSelect, StatusDropdown
├── data/                seed.ts (520-task generator, 6 users, edge cases)
├── hooks/               useDragDrop, useUrlFilterSync, useVirtualScroll
├── store/               useTaskStore, useCollabStore
├── types/               index.ts
└── utils/               dateUtils.ts
```
