# Listvoice

List your home by talking. A portfolio concept for a flat-fee real estate platform, in English and Spanish. All homes, prices and representatives are sample data.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. No keys are needed: without one, the site runs a scripted demo conversation.

## Turn on the AI

Copy `.env.example` to `.env.local` and set `OPENAI_API_KEY`. Restart the server. The key stays on the server; for voice, the browser only gets a token that expires after one minute.

Set a monthly spending limit in the OpenAI dashboard before you put the site online. The built-in hourly limits slow abuse down, but they count per server instance and are not a hard cap.

## Turn on email accounts

1. Create a Supabase project and run `supabase/migrations/20261225000000_listvoice.sql` in its SQL editor. It creates the tables, the access rules and a private photo bucket.
2. Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `.env.local`. The publishable key works as the anon key. Never use the secret or service role key here.
3. In Authentication, under URL Configuration, set the Site URL and add `<your site>/api/auth/callback` to the redirect URLs.
4. Connect your own SMTP server before real people sign up. Supabase's built-in email is for testing: it only sends to members of your Supabase team, a few messages an hour.

Every table has row level security, so people can only reach their own rows. The browser never talks to Supabase: requests go through this site's API, and the login is kept in cookies that page scripts can't read.

## Demo login

`demo@listvoice.app` / `demo123`

It opens three sample listings in the visitor's own browser. Nothing is shared between visitors, and each demo login resets the samples.

## How it fits together

- `src/lib/agent/prompt.ts`: the one base prompt. Personas (`personas.ts`), language and the current draft are layered on top.
- `src/lib/agent/tools.ts`: `updateListingField`, `getMissingFields`, `generateDescription` and `saveListing`, shared by every mode.
- `src/lib/agent/*Engine.ts`: live voice (WebRTC), text chat and the scripted demo behind one interface.
- `src/lib/listing/`: the 13 checklist items, answer parsing and draft storage.
- `src/lib/listing/sync.ts`: copies an account's drafts to Supabase, and retries when a save fails.
- `src/lib/account/`: guest, demo and email accounts. Drafts made before logging in move into the account.
- `src/app/api/`: `realtime-session`, `chat`, `description`, `listings`, `photos` and `auth`.

## Status

| Part | State |
|---|---|
| Landing page | Built |
| Choose a representative | Built |
| Voice and text intake | Built |
| Listing editor, dashboard, login | Built |
| Deployment | Next |

## Checks

```bash
npm test
```

```bash
npm run lint
```
