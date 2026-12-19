# Project: Ration — Shelter Feeding Operations App

## Product
A web app for animal shelter staff (e.g. PFA Mysuru, Bogadi) to manage animals, enclosures and meal recipes, plan daily feeding sessions, calculate exact portions and total batch quantities, and get AI-assisted portion suggestions. Users are tired, busy caretakers: clarity and speed matter more than decoration.

## Stack
Next.js (App Router), JavaScript + JSX, Tailwind CSS, Framer Motion, Axios or fetch for API calls. Backend = Next.js Route Handlers (REST) + Supabase. AI = Google Gemini, called only from server route handlers.

## Code rules
- Functional components only, props destructured in the signature.
- Small reusable components in /components (ui/, layout/, features/). No duplicated markup.
- State: useState/useEffect for local state; React Context (createContext + Provider + custom useX hook) for shared app state. No prop drilling beyond one level.
- Controlled form components with inline validation and clear error messages.
- Every data-fetching view has loading (skeleton), error (with retry) and empty states.
- Never expose API keys in client code. Use environment variables.
- Comment only where logic is non-obvious. Clean, consistent naming.

## Visual design (strict)
- Professional, calm, premium. Think editorial product design, not a SaaS template.
- Palette: page paper #EFEBE2, surface #FCFBF8, border #D9D3C5, tinted panel #F4F1EA, ink #17211C, muted #55615A, forest #14352A, forest hover #1D4A3A, sidebar text #E6EDE8, sidebar muted #9DB5A8, primary #1F5A43, and primary hover #174733. Status colors: fed #2E7D4F / tint #E3EEE5, pending #C08A1E / tint #F6EBCF, skipped and attention #B4552F / tint #F4E0D6, neutral #7A847E / tint #E8E5DD. Define these as Tailwind theme tokens in `src/app/globals.css`; this list is the design source of truth. Muted text must meet WCAG AA on paper and surface.
- Color carries meaning: use forest for the sidebar, primary green for primary actions, and status colors only for status indicators, badges, and attention.
- Type: Newsreader via `next/font` for page and panel titles only; DM Sans for all UI and values. Use tabular numerals for figures, uppercase letter-spaced labels, and monospace animal tags.
- Spacing follows an 8px grid. Use 8px radii, thin 1px borders, and very soft shadows only on interactive hover. Tables use tinted headers, sticky headings, row hover tint, and right-aligned figures. The sidebar is forest with a lighter active tint and a thin clay attention bar.
- FORBIDDEN: purple/indigo/violet or neon colors, gradients, glassmorphism/blur, glowing effects, gradient or colored flashy text, emoji as icons, generic "hero + three feature cards" layouts, stock-template look.
- Icons: lucide-react, thin stroke, used sparingly.
- Copy: plain, specific and human. No marketing filler ("seamless", "unlock", "empower", "revolutionize"). Write like a tool made by someone who has seen a shelter kitchen.

## Motion (premium, purposeful)
- Framer Motion. Easing cubic-bezier(0.22, 1, 0.36, 1). Entrances 400–700ms, hover/press 150–250ms.
- Entrances: fade + 12–20px upward shift, once only on scroll. Stagger lists by 60–80ms. Page entrances are 400–600ms; frequent actions settle in 150ms.
- Smooth route transitions (subtle fade + small shift). Skeleton-to-content transitions on data load.
- Micro-interactions: cards lift 2px on hover, buttons press-scale 0.98, animated underline on nav links, numbers count up on the dashboard.
- FORBIDDEN: bounce/elastic/spring overshoot, spinning or pulsing decoration, floating blobs, heavy parallax, motion with no purpose.
- Respect prefers-reduced-motion everywhere.

## Responsiveness
Mobile-first. Must work cleanly at 360px up to wide desktop using Flexbox and Grid. Touch targets at least 44px.