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
- Palette: background #F7F5F0, surface #FFFFFF, ink #1C1F1D, muted text #5F6661, border #E4E0D6, primary deep forest green #1F4D3A, accent muted clay #B4643C. Define as Tailwind theme tokens and use only these.
- Type: a refined serif for headings (e.g. Newsreader or Source Serif 4), DM Sans for UI text, via next/font.
- Spacing generous, 8px grid, restrained radius (8–12px), thin 1px borders, very soft shadows.
- FORBIDDEN: purple/indigo/violet or neon colors, gradients, glassmorphism/blur, glowing effects, gradient or colored flashy text, emoji as icons, generic "hero + three feature cards" layouts, stock-template look.
- Icons: lucide-react, thin stroke, used sparingly.
- Copy: plain, specific and human. No marketing filler ("seamless", "unlock", "empower", "revolutionize"). Write like a tool made by someone who has seen a shelter kitchen.

## Motion (premium, purposeful)
- Framer Motion. Easing cubic-bezier(0.22, 1, 0.36, 1). Entrances 400–700ms, hover/press 150–250ms.
- Entrances: fade + 12–20px upward shift, once only on scroll. Stagger lists by 60–90ms.
- Smooth route transitions (subtle fade + small shift). Skeleton-to-content transitions on data load.
- Micro-interactions: cards lift 2px on hover, buttons press-scale 0.98, animated underline on nav links, numbers count up on the dashboard.
- FORBIDDEN: bounce/elastic/spring overshoot, spinning or pulsing decoration, floating blobs, heavy parallax, motion with no purpose.
- Respect prefers-reduced-motion everywhere.

## Responsiveness
Mobile-first. Must work cleanly at 360px up to wide desktop using Flexbox and Grid. Touch targets at least 44px.