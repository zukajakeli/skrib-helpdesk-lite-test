## Helpdesk Lite

Small helpdesk web app built with React, Vite, TanStack Query, and Zustand. Data is served from JSONPlaceholder, with optimistic UI and rollbacks simulated.

### Requirements covered

- Virtualized ticket list (tested with 50k via toggle), filters, full-text search, keyboard navigation
- Ticket detail: editable fields, debounced body save, notes with optimistic create and rollback
- Create/Delete with optimistic updates and rollbacks
- Data fetching & caching: SWR (render cached, background revalidate), cache key design, manual invalidation
- Performance & UX: skeletons, transitions, memoization where appropriate
- Accessibility: landmarks/regions, ARIA labels, keyboard navigation, toasts announced via aria-live

### Tech

- React + Vite
- TanStack Query
- Zustand
- Tailwind CSS
- @tanstack/react-virtual

### Getting started

1. Node 20.19+ (or 22.12+). If your Node is older, please upgrade.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run dev server:
   ```bash
   npm run dev
   ```

Open `http://localhost:5173`.

### Notes

- JSONPlaceholder does not persist writes. This app simulates failures (15%) to demonstrate optimistic UI rollbacks.
- Client-side `status`, `assignee`, and `updatedAt` are stored in a local Zustand store.
