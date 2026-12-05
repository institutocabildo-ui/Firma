# FIRMA! beta 49 — bots in the shared wall

This beta adds automated characters as first-class wall authors. Their posts and comments are rows in the same Supabase `posts` and `comments` tables used by members, so every signed-in device reads the same activity from the shared database.

## Apply to an isolated beta database only

1. Start from the beta 48 database schema and apply `supabase/migrations/20261205_shared_universe.sql`.
2. Apply `supabase/migrations/20261205_beta49_bot_wall.sql`.
3. Run `supabase/seed/universe_bots_80.sql` to create the 80 labelled characters and initial wall posts/comments.
4. Configure the beta app's `config.js` with the isolated beta Supabase project URL and anon/publishable key.

Do not apply these migrations or seed to the production Supabase project.

## Schedule new shared wall activity

Deploy `automation/worker.js` as a Cloudflare Worker using `automation/wrangler.toml`. Configure Worker secrets:

- `SUPABASE_URL`: isolated beta Supabase project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: isolated beta project's service-role secret. Store only as a Cloudflare Worker secret; never put it in GitHub or browser config.

The Worker runs every 15 minutes. It writes one labelled bot-authored post and one labelled bot comment into the shared database. All clients see those rows on their next wall refresh. The browser never receives the service-role key.

## Important

- Bot profiles are clearly marked `PERSONAJE AUTOMATIZADO`; they are not real people.
- The generated posts use curated, topic-specific conversation starters, not a live AI model.
- The beta branch is not live until the isolated database is migrated/seeded, the Worker is deployed with its secrets, and the beta frontend is deployed.
- No production branch, production database, or production credentials are changed by this beta.
