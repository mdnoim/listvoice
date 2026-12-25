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

## How it fits together

- `src/lib/agent/prompt.ts`: the one base prompt. Personas (`personas.ts`), language and the current draft are layered on top.
- `src/lib/agent/tools.ts`: `updateListingField`, `getMissingFields`, `generateDescription` and `saveListing`, shared by every mode.
- `src/lib/agent/*Engine.ts`: live voice (WebRTC), text chat and the scripted demo behind one interface.
- `src/lib/listing/`: the 13 checklist items, answer parsing and draft storage.
- `src/app/api/`: `realtime-session`, `chat` and `description`.

## Status

| Part | State |
|---|---|
| Landing page | Built |
| Choose a representative | Built |
| Voice and text intake | Built. Drafts are saved in the browser |
| Listing editor, dashboard, login, Supabase | Next |

## Checks

```bash
npm test
```

```bash
npm run lint
```
