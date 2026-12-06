# VIVA NOTES — Nodus (SPMS)

## Course Concepts Map

| Concept | What it is | Where used | Why used here | Likely viva question & answer |
|---|---|---|---|---|
| Semantic HTML & a11y | Meaningful tags (`nav`, `main`, `section`, `header`) and ARIA attributes | `src/components/Navbar.jsx`, `AppLayout.jsx`, `Input.jsx` | Improves screen reader support and keyboard navigation | Q: Why use `aria-label` on icon buttons? A: Icon-only buttons have no visible text, so `aria-label` gives screen readers a clear name. |
| Flexbox | 1D layout along a row or column | `src/styles/Navbar.css`, `StudentCard.css`, `Battle.css` | Aligns navbar items, card headers, and battle comparison rows | Q: When do you choose Flexbox over Grid? A: Flexbox for 1D rows/columns like navbars; Grid for 2D card layouts. |
| CSS Grid | 2D rows and columns layout | `src/styles/Students.css`, `Dashboard.css`, `FilterBar.css` | Creates responsive 1/2/3/4 column card and tile grids | Q: How does `repeat(3, 1fr)` work? A: It creates three equal-width flexible columns. |
| Media queries (mobile-first) | Base CSS for mobile, `min-width` rules for larger screens | `src/styles/global.css`, `Students.css`, `Dashboard.css` | Ensures 360px mobile works first, then scales at 768px and 1024px | Q: Why mobile-first? A: Base styles stay simple for small screens and progressively enhance for wider viewports. |
| ES6+ features | Arrow functions, destructuring, spread `{ ...student, ...changes }` | `src/context/StudentContext.jsx`, `src/components/Button.jsx` | Keeps prop access and immutable state updates concise | Q: Why use spread on state updates? A: React compares references, so spread creates a new object without mutating state. |
| Modules | `import` and `export` across separate files | All files in `src/` | Keeps each file single-purpose, reusable, and under 150 lines | Q: Difference between default and named export? A: Default export allows one main value per file; named exports allow multiple. |
| Promises, async/await, fetch | Non-blocking network calls | `src/services/groq.js`, `src/services/studentService.js` | Calls Groq REST API and Supabase asynchronously | Q: Why use `try/catch` with `async/await`? A: To catch rejected promises and show a readable error banner with Retry. |
| localStorage & JSON | Browser persistence using `JSON.stringify` / `JSON.parse` | `src/hooks/useLocalStorage.js`, `src/utils/csv.js` | Persists auth role, theme, and local fallback student data | Q: Why `JSON.stringify`? A: `localStorage` only stores strings, so objects must be serialized. |
| JSX, props, state | Declarative UI syntax, parent-to-child data, local memory | All components in `src/components/` and `src/pages/` | Builds interactive UI from reusable building blocks | Q: Difference between props and state? A: Props are read-only inputs from a parent; state is mutable data owned by the component. |
| Lists & conditional rendering | `.map()` with `key` and `&&` / `if` checks | `src/pages/Students.jsx`, `src/components/StudentCard.jsx` | Renders student cards, Admin-only buttons, and empty states | Q: Why avoid array index as `key`? A: Index keys break when items are added, deleted, or reordered. |
| `useState` | Hook for local component state | `src/pages/Login.jsx`, `src/components/StudentForm.jsx` | Tracks controlled form fields, modal open flags, and filters | Q: Why does updating state re-render? A: Calling the setter schedules a render with the new value. |
| `useEffect` | Hook for side effects after render | `src/context/StudentContext.jsx`, `ThemeContext.jsx`, `Career.jsx` | Fetches students on mount, syncs `data-theme`, loads AI prediction | Q: What does the dependency array do? A: It tells React to re-run the effect only when those values change. |
| `useRef` | Mutable reference to a DOM node | `src/components/SearchBar.jsx`, `CsvImportButton.jsx` | Autofocuses search input and clicks hidden CSV file input | Q: Does changing a ref trigger a re-render? A: No, unlike `useState`, updating `.current` does not re-render. |
| `useMemo` | Memoizes an expensive computed value | `src/pages/Students.jsx`, `src/pages/Dashboard.jsx` | Avoids re-filtering/sorting or recomputing stats on unrelated renders | Q: When is `useMemo` useful? A: When deriving filtered/sorted lists or stats from arrays. |
| `useCallback` | Memoizes a function reference | `src/pages/Students.jsx` (`handleEdit`, `handleDelete`) | Keeps `React.memo(StudentCard)` from re-rendering unnecessarily | Q: Why pair `useCallback` with `React.memo`? A: A new function reference each render would otherwise break `React.memo`. |
| `React.memo` | Skips re-render if props are unchanged | `src/components/StudentCard.jsx` | Prevents unchanged cards from re-rendering when modal state changes | Q: What does `React.memo` compare? A: It performs a shallow comparison of props. |
| Custom hooks | Reusable stateful logic prefixed with `use` | `src/hooks/useLocalStorage.js`, `src/hooks/useDebounce.js` | Shares localStorage sync and 300ms debounce cleanly | Q: Rule of custom hooks? A: Name must start with `use` and only call hooks at the top level. |
| Reusable UI & composition | Generic wrappers using `children` and props | `src/components/Modal.jsx`, `Button.jsx`, `Input.jsx`, `Select.jsx` | Avoids duplicating form and dialog markup | Q: What is `children`? A: A special prop containing JSX nested inside the component tag. |
| Lifting state up | Moving shared state to closest common parent | `src/pages/Battle.jsx` | Holds Student A and Student B selection in `Battle` and passes down | Q: Why lift state up? A: So sibling components stay in sync from a single source of truth. |
| Prop drilling vs Context | Passing props down vs shared Context provider | `FilterBar.jsx` (props) vs `AuthContext` / `StudentContext` | Demonstrates simple props for 1-level UI and Context for app-wide state | Q: When use Context over props? A: When many distant components need auth, theme, or student data. |
| React Router | Client-side routing, `useParams`, `Navigate`, `*` | `src/App.jsx`, `ProtectedRoute.jsx`, `Profile.jsx` | Protects routes, reads `:id`, and shows 404 for unknown URLs | Q: What does `<Outlet />` do? A: It renders the matched child route inside a layout or guard. |
| Form handling & validation | Controlled inputs + pure validator function | `src/components/StudentForm.jsx`, `src/utils/validators.js` | Validates name, rollNo, email, semester (1-8), CGPA (0-10) | Q: What is a controlled input? A: An input whose `value` is driven by React state via `onChange`. |
| Modal, Tabs, Dropdown, Toast | Standard interactive UI patterns | `Modal.jsx`, `Tabs.jsx`, `Select.jsx`, `Toast.jsx` | Handles CRUD dialogs, profile tabs, filters, and feedback | Q: How does Escape close the modal? A: A `keydown` listener inside `useEffect` checks `event.key === 'Escape'`. |
| Debounce & Pagination | Delayed search + sliced pages | `src/hooks/useDebounce.js`, `src/components/Pagination.jsx` | Waits 300ms after typing and shows 9 students per page | Q: Why debounce search? A: To avoid filtering on every single keystroke. |
| Loading / error + retry | Explicit async UI states | `Loader.jsx`, `ErrorMessage.jsx`, `EmptyState.jsx` | Gives clear feedback and recovery on network failures | Q: Why show all three states? A: Users always know whether data is loading, failed, or empty. |
| Lazy loading & code splitting | `React.lazy` + `Suspense` | `src/App.jsx` (`Battle`, `Wrapped`, `Career`, `Teammates`) | Splits secondary pages into separate JS chunks | Q: What is `Suspense` fallback? A: The UI (e.g. `Loader`) shown while the lazy chunk downloads. |
| Testing | Unit, UI, and integration tests with Vitest + RTL | `src/tests/*.test.*` | Verifies validators, viewer button hiding, and route protection | Q: What does RTL `screen.queryBy...` return if missing? A: `null` instead of throwing, ideal for asserting hidden elements. |

## App Flow Walkthrough

1. **Login (`/login`):** User enters their name and picks `Admin` or `Viewer`. `AuthContext` saves `{ role, userName }` to `localStorage`.
2. **Dashboard (`/`):** `ProtectedRoute` allows entry. `Dashboard` computes summary stats via `useMemo` and lists the 5 newest students.
3. **Students (`/students`):** `StudentContext` loads students from Supabase (or `localStorage` fallback). Users search (debounced 300ms), filter by branch/semester/CGPA, sort, and paginate. Admins see Add, Edit, Delete, and Import CSV; Viewers do not.
4. **Profile (`/students/:id`):** Reads `:id` with `useParams`, displays skills, timeline, and auto-computed badges across tabs, plus a link to Semester Wrapped (`/wrapped/:id`).
5. **Battle (`/battle`), Career (`/career`), Teammates (`/teammates`):** Lazy-loaded pages for side-by-side comparison and Groq AI features.

## Why Context API instead of Redux

This app has 4 dedicated global domains (auth, theme, toasts, students) and simple CRUD actions. Built-in Context API with `useState` keeps the bundle small, avoids boilerplate, and matches basic React without external state libraries.

## Why Supabase

Supabase provides a hosted PostgreSQL database with a simple JavaScript client (`@supabase/supabase-js`) for CRUD operations, while allowing a clean `localStorage` fallback when environment keys are absent.

## Groq Key Exposure and the Proxy Fix

In a Vite frontend, any `VITE_*` variable is bundled into client JavaScript and visible in browser DevTools. For coursework demos this is acceptable, but in production the fix is to move the Groq `fetch` call into a Vercel Serverless Function (`/api/groq.js`) that reads `process.env.GROQ_KEY` on the server and forwards the response to the frontend.

## How to Run and Deploy

- **Local:** `npm install` -> `npm run dev` (and `npm test` / `npm run build`).
- **Deploy:** Push to GitHub and import into Vercel, add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_GROQ_KEY` in Project Settings -> Environment Variables. `vercel.json` handles SPA routing.
