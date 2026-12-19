# Ration

Shelter feeding operations for managing animals, enclosures, recipes, and feeding plans.

## Development

1. Copy `.env.example` to `.env.local` and set the Supabase project URL and service role key. Set `APP_PASSCODE` to the staff passcode and `SESSION_SECRET` to a private random value of at least 32 bytes. Set `GEMINI_API_KEY` and `GEMINI_MODEL` to enable the portion advisor.
2. Run `supabase/schema.sql` in the Supabase SQL editor, then run `supabase/seed.sql` for sample records.
3. Install dependencies and start the app:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run `npm run lint` and `npm run build` for checks.
The portion advisor's Google Gen AI SDK requires Node.js 22 or newer.

Generate a signing secret with Node.js:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

The app uses one shared staff passcode rather than individual user accounts. A successful sign-in creates a signed, httpOnly cookie that expires after 12 hours. The cookie is marked secure in production, so production deployments must use HTTPS. Sign out clears the browser's cookie; a copied cookie remains valid until it expires or `SESSION_SECRET` is rotated. Keep `APP_PASSCODE`, `SESSION_SECRET`, and `SUPABASE_SERVICE_ROLE_KEY` on the server and out of source control. Rotate the passcode and signing secret if staff access changes; changing the signing secret also signs out existing sessions.

Login attempts are limited in memory to five per IP per minute. This limit is per Node.js process; use a shared store if deploying multiple instances and requiring cross-instance limits. Seed recipes are demonstration records and should be reviewed by the shelter veterinarian before use.

The portion advisor uses the server-only `@google/genai` SDK. Keep both Gemini settings out of client code. The advisor's result cache and per-IP rate limit are in memory per Node.js process; use a shared store if deploying multiple instances and requiring cross-instance limits.

## Feeding portions

`grams_per_kg_body_weight` represents a recipe's daily amount per kilogram. The default portion per meal is `weight_kg × grams_per_kg_body_weight ÷ meals_per_day`, rounded to the nearest gram. An animal's `portion_override_g`, when set, replaces that calculated per-meal amount.

## Recipes and kitchen planning

Recipe ingredients are entered as quantities per 1 kg of prepared batch. The planner scales those quantities to the recipe's calculated batch total, including the selected extra buffer (0–15%). Review recipe portions and ingredient lists with shelter staff before use.

Skipped feeding logs can include an optional reason of up to 200 characters. For an existing Supabase project, rerun `supabase/schema.sql` before using this field; the schema adds `skip_reason` if it is missing. To apply the current sample recipes and animal assignments, run `supabase/seed.sql`.
