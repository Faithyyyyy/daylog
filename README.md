# Daylog

A personal daily log built with React, TypeScript, Vite, and Tailwind CSS.
Builds, wins, and lessons are editable multiline fields: use one item per line.
All typed text belongs to the entry immediately; no separate Add action is needed.
Opening a date from History restores all fields, including these lists.

Entries are stored by calendar date. Use the date picker or activity squares to
open a past day; History supports text search and month filters. Weekly and
monthly views aggregate the selected period.

Browser edits persist locally on every change. **Save changes** sends pending
entries, weekly reflections, and monthly drafts to Supabase after sign-in. The UI
only reports a cloud save after all writes succeed and the saved rows have been
fetched back and checked against the submitted values. Failed saves keep pending edits
for retry. Signed-out browser logs and each account's cache stay separate.
Use **Export logs** to download a JSON copy of the current journal.

## Supabase setup

The app reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from `.env`.
See `.env.example` for the variable names. Only use the publishable key in the
frontend; never put a secret or service-role key in a Vite variable.

1. Open your existing Supabase project's SQL Editor and run
   `supabase/migrations/202611300001_daylog.sql` once. It creates three namespaced
   tables and owner-only row-level access policies.
2. In Authentication → Users, create your personal user with an email and password.
   Disable new user sign-ups in the project's Auth settings for a single-user app.
3. Open Daylog, choose **Sign in**, and use that user's credentials. Your Supabase
   dashboard login is separate from your app's user account.
4. Log a day, choose **Save changes**, and look for **Saved to Supabase and verified**. Refresh
   and use History to reopen it. Browse the same rows in Supabase's Table Editor.

The migration is supplied locally; environment variables alone cannot create
Postgres tables or configure Auth users. If tables are missing, the app shows a
setup message and preserves edits locally. No cloud data is fabricated or seeded.

Cloud loads are paginated. Saving updates only dates changed in this browser.
Concurrent edits to the same date on multiple devices use the last saved version.
The cache is tied to this browser and account; clearing browser data removes local
copies. Cloud entries remain in Supabase after a successful save.

## Development

```sh
npm install
npm run dev
```

## Project structure

```text
src/
  App.tsx                       App composition, active view, and theme
  components/
    layout/                     Navigation, page heading, top bar, and footer
    ui/                         Shared icons and section headings
  features/
    daylog/
      components/               Editors, pickers, activity, charts, and summaries
      hooks/useDaylog.ts        Entry, reflection, and draft state
      pages/                    Today, Week, Recap, and History views
      services/                 Supabase repository and browser persistence
      utils/                    Pure date, entry, and recap helpers
      constants.ts              Mood options and journal prompts
      types.ts                  Shared domain types
  styles/                       Theme, layout, feature, and responsive CSS
  index.css                     Tailwind import and global element defaults
```

Pages compose components and pass data through typed props. Components own only
local interaction state, such as an unfinished list input or clipboard feedback.
`useDaylog` owns date-based state and persistence shared by the views. Pure formatting and
date calculations stay in utilities, outside rendering components.

Styles are grouped by responsibility and imported in cascade order through
`src/styles/app.css`; responsive overrides are loaded last.

## Checks and formatting

```sh
npm test
npm run build
npm run format
npm run format:check
```

Prettier is configured in `.prettierrc.json`. Use `npm run format` before committing
changes to keep JSX, TypeScript, and CSS consistently readable.

## Deployment and verifying persistence

Your local `.env` is intentionally excluded from Git. Add both variables in your
hosting provider's environment settings **before building** the deployed app:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Use values from the same Supabase project as your local app, then redeploy. Vite
embeds these variables at build time; changing hosting settings requires a new
build. Sign into the deployed app with the same Daylog Auth account. Browser-only
entries are device/origin specific and are not automatically uploaded on sign-in.

After saving, **Saved to Supabase and verified** means Daylog fetched the remote
rows back and confirmed their values. The cloud status panel shows whether the
selected day exists in Supabase, the number of remotely fetched logged days, and
the time of the last fetch. **Refresh from Supabase** reloads those records while
preserving pending edits in this browser.

For an independent check, open Supabase → Table Editor → `daylog_entries` and
find the matching `entry_date`. Then open the deployed app in a fresh browser,
sign into the same Daylog account, and open that date through History.

Cloud history refreshes on window focus, returning to the visible tab, reconnecting
online, and opening History. Pending local edits survive these refreshes. Each
History card identifies whether the day is saved remotely, has unsaved changes,
or exists only on the current device. Both devices must use the same project URL
and Auth account to see the same cloud records; local drafts remain device-specific.
