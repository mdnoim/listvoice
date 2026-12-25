# Listvoice

List your home by talking. A portfolio concept for a flat-fee real estate platform, in English and Spanish. All homes, prices and representatives are sample data.

Live demo: https://listvoice.vercel.app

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

1. Create a Supabase project and run the files in `supabase/migrations/` in its SQL editor, in order. They create the tables, the access rules and a private photo bucket.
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

## Deploy

1. Import the repository in Vercel. It detects Next.js, so the build settings need no changes.
2. Add the variables from `.env.example` for Production. All of them are optional.
3. Redeploy after changing a variable. Every push to `main` deploys on its own.

## Hand over to a client

The code and the infrastructure can move to the client's own accounts:

- **Code:** transfer the GitHub repository, or push it to a new one the client owns.
- **Hosting:** import the repository in the client's Vercel account and add the variables there.
- **Database:** create a Supabase project in the client's organization and run the migrations, or transfer the existing project to it.
- **AI:** the client creates their own OpenAI key and spending limit, so usage is billed to them.
- **Email:** connect the client's SMTP server, then update the Site URL and redirect URL in Supabase.

Afterwards, revoke the old keys and remove access that is no longer needed.

## Checks

```bash
npm test
```

```bash
npm run lint
```
