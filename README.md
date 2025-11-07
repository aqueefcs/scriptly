# Scriptly‑Lite Starter (Free‑tier, Production‑ready Scaffold)

A minimal, production‑grade starter to build a Scriptly‑style online code editor using **free tiers**:
- **Monaco** editor (VS Code engine)
- **In‑browser runtimes**: Python via **Pyodide**, JavaScript via **Web Worker** sandbox
- **Compiled languages** (C/C++/Java) via **Judge0 CE** through a Netlify Function proxy
- Ready to deploy on **Netlify (Free plan)** or run locally with Vite

---

## ✨ Features
- Monaco editor with dark theme, word wrap, and sane defaults
- Run **JavaScript** safely in a worker (captures `console.log`, provides a basic `prompt()` for stdin)
- Run **Python** fully in the browser via Pyodide (no server costs)
- Run **C/C++/Java** by calling Judge0 CE via a serverless function (keeps your keys & base URL off the client)
- STDIN textbox and OUTPUT panel (stdout/stderr/time/memory when provided)
- Clean, modular code with runners isolated under `src/runners/*`

---

## 🧱 Architecture Overview

```
[React + Vite] — UI (Monaco editor)
     |            ├─ JS Runner (Web Worker sandbox)
     |            └─ Python Runner (Pyodide in-browser)
     |
     └─ Netlify Function `/run`  →  Judge0 CE API  → containerized execution for C/C++/Java
```

- JS & Python run **100% client‑side** ⇒ zero server cost for most learning tasks.
- Compiled languages use **Judge0 CE** (public community endpoint or your own). The Netlify Function acts as a **proxy** so you can swap the backend without touching the frontend.

---

## 🚀 Quick Start (Local)

1) **Install** (Node 18+ recommended):
```bash
npm install
npm run dev
```
Visit http://localhost:5173

2) **Run code**:
- Choose a language in the top bar.
- Type code in the editor.
- Optional: put stdin in the right panel.
- Click **Run**.

> JS and Python execute instantly in the browser. C/C++/Java will attempt to call the Netlify Function; locally you'll need the Netlify Dev proxy (see below).

---

## 🌐 Netlify Dev (local functions)

To test the Judge0 flow locally, install Netlify CLI and use the dev proxy.

```bash
npm install -g netlify-cli
netlify dev
```

This starts your Vite dev server and exposes functions at `/.netlify/functions/*`.

---

## ☁️ Deploy to Netlify (Free Tier)

1) Create a new site from your Git repo in the Netlify UI.
2) **Build command:** `npm run build`
3) **Publish directory:** `dist`
4) **Functions directory:** `functions`
5) (Optional) Set environment variable **`JUDGE0_BASE`** to your preferred endpoint:
   - Default (no env var): `https://ce.judge0.com` (community instance; rate-limits apply).
   - Your own Judge0 CE URL if you deploy it.
6) Deploy.

After deploy, your app calls `/.netlify/functions/run` which proxies to `JUDGE0_BASE`.

---

## 🔧 Configuration

- **Languages:**
  - **JavaScript (browser)** — safe worker sandbox with captured `console.log`. Basic `prompt()` wired to your STDIN textbox so you can simulate input line‑by‑line.
  - **Python (Pyodide)** — loaded from CDN. Supports `sys.stdin` via the STDIN textbox.
  - **C/C++/Java (Judge0)** — language IDs are mapped in `src/App.jsx` (`judge0LangMap`). Adjust per your Judge0 version if needed.

- **Judge0 Endpoint:**
  - Change the base URL using `JUDGE0_BASE` env var at Netlify (e.g., your self‑hosted instance).

---

## 🛡️ Security Notes

- **Do not** execute untrusted compiled code on your own server; rely on Judge0 or an isolated runner.
- The JS runner executes in a **Web Worker** with no DOM access; still, never expose secrets to client code.
- Add rate limiting / auth if you open this publicly and expect heavy use (Netlify has free tier limits).

---

## 🧪 Extending the Starter

- Add **CodeMirror 6** if you prefer mobile‑friendliness.
- Plug in **Supabase** for saving/sharing snippets and realtime collab cursors.
- Implement **time‑travel replay** for JS/Python by snapshotting variables/prints over time.
- Add more languages by extending the `judge0LangMap` and UI.

---

## 📁 Project Structure

```text
Scriptly-lite-starter/
├─ functions/
│  └─ run.js                # Netlify Function → Judge0 proxy
├─ src/
│  ├─ components/
│  │  ├─ EditorPane.jsx
│  │  └─ RunPanel.jsx
│  ├─ runners/
│  │  ├─ js/
│  │  │  ├─ index.js        # API to call worker
│  │  │  └─ jsWorker.js     # sandboxed execution
│  │  └─ python/
│  │     └─ pyRunner.js     # Pyodide loader & exec
│  ├─ App.jsx
│  └─ main.jsx
├─ index.html
├─ netlify.toml
├─ package.json
└─ vite.config.js
```

---

## ❓FAQ

**Q: Do I need API keys for Judge0?**  
A: The community CE endpoint doesn't require keys but is rate‑limited. For production, deploy your own Judge0 CE and set `JUDGE0_BASE`.

**Q: Can I store files and share links?**  
A: Yes — integrate Supabase (Auth + Postgres) on the free tier and save snippets. Not included here to keep this starter minimal.

**Q: How do I add more languages?**  
A: Update the language selector, Monaco language, and (if compiled) the `judge0LangMap` with the correct language IDs for your Judge0 version.

---

## 💾 Supabase Snippets (Save & Share)

This starter now includes **Supabase** integration to save code snippets and generate shareable links.

### 1) Create a free Supabase project
- Go to supabase.com → New Project.
- Grab your **Project URL** and **anon public key** from Project Settings → API.

### 2) Set environment variables
Create a `.env` in project root based on `.env.example`:

```env
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Restart `npm run dev` after adding env.

### 3) Create the `snippets` table
In the Supabase SQL editor, run:

```sql
-- Enable extensions (usually on by default)
create extension if not exists pgcrypto;
create extension if not exists "uuid-ossp";

create table if not exists public.snippets (
  id uuid primary key default gen_random_uuid(),
  title text,
  language text not null default 'javascript',
  code text not null default '',
  stdin text not null default '',
  created_at timestamp with time zone default now()
);

alter table public.snippets enable row level security;

-- Public read + insert (no updates/deletes) for demo purposes.
-- Tighten these policies for production usage.
create policy "allow read snippets" on public.snippets
  for select using (true);

create policy "allow insert snippets" on public.snippets
  for insert with check (true);
```

> ⚠️ For production, consider adding authenticated users and stricter RLS policies (e.g., per-user ownership). This demo allows public read/insert only, and **disables updates** to keep things simple.

### 4) Use it
- Click **Save** to create a new snippet in Supabase.
- The URL will update to `?id=<uuid>`. Click **Share** to copy the link.
- Open the link in a new tab/browser to load that snippet.
- The right panel shows **Recent Snippets** (last 10).

### 5) Where the code lives
- Supabase client: `src/lib/supabaseClient.js`
- Snippet API: `src/services/snippets.js`
- UI list: `src/components/SnippetList.jsx`
- App wiring: `src/App.jsx`

---

## 🔐 Auth (GitHub/Google) + Ownership

This project uses **Supabase Auth** for OAuth logins and to secure snippet operations.
- **Login/Logout UI:** `src/components/AuthBar.jsx`
- The Netlify Functions verify the Supabase JWT using the project's JWKS and enforce **owner-only updates/deletes**.
- Snippets have `visibility` (`public` or `private`). Private snippets are only visible to the owner.

### Setup
1) In Supabase Dashboard → **Authentication → Providers**, enable **GitHub** and/or **Google**. Add client IDs/secrets.
2) In **Project Settings → API**, copy your **Project URL** and **anon public key**.
3) Add to `.env`:
   ```env
   VITE_SUPABASE_URL=...    # your project URL
   VITE_SUPABASE_ANON_KEY=...  # anon public key
   ```
4) Deploy / run `npm run dev`. Use the **AuthBar** buttons to sign in.

---

## 📦 MongoDB Atlas (Snippets Storage)

Snippets are stored in **MongoDB** (not Postgres). This keeps DB costs low, and ownership is enforced in serverless functions.

### Setup
1) Create a free **MongoDB Atlas** cluster.
2) Create a database (e.g., `Scriptlylite`) and collection `snippets`.
3) Add environment variables:
   ```env
   MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>/<db>?retryWrites=true&w=majority
   MONGODB_DB=Scriptlylite
   ```
4) On **Netlify**, set these environment variables in **Site Settings → Environment**.

### Ownership & Access Control
- Create: requires login; serverless function stamps `ownerId` from JWT (`user.sub`).
- Read: public snippets readable by anyone; private snippets only by owner.
- Update/Delete: only the owner can mutate.
- The token is verified in functions via JWKS (`/auth/v1/keys`).

---

## 🧑‍🤝‍🧑 Realtime Collaboration Cursors

- Implemented using **Supabase Realtime** Presence channels.
- Client module: `src/lib/presence.js`
- On load, the client joins `presence:<room>` and broadcasts `{ name, color, cursor }`.
- You can integrate Monaco decorations to render remote cursors; this starter shows a simple peer list in the footer.

To customize:
- Set `VITE_REALTIME_ROOM` in `.env` to segment rooms per snippet or user.
- Hook Monaco’s `onDidChangeCursorPosition` to broadcast `{ line, column }` and render remote decorations.

---

## 🛣️ API Endpoints (Netlify Functions)

- `POST /api/snippets/create` → create new snippet (auth required)
- `GET  /api/snippets/get?id=<id>` → fetch snippet (public or own private)
- `PUT  /api/snippets/update` (auth required; owner-only)
- `DELETE /api/snippets/delete?id=<id>` (auth required; owner-only)
- `GET  /api/snippets/list?mode=public|mine&limit=10`

All write operations require `Authorization: Bearer <access_token>` from Supabase.

---

## 🔁 If you prefer Postgres + RLS

If you decide to use Supabase Postgres instead of MongoDB, replace Mongo functions with SQL policies:
```sql
alter table public.snippets enable row level security;

create policy "read own or public"
  on public.snippets for select
  using ( auth.uid() = owner_id or visibility = 'public' );

create policy "insert own"
  on public.snippets for insert
  with check ( auth.uid() = owner_id );

create policy "update own"
  on public.snippets for update
  using ( auth.uid() = owner_id );

create policy "delete own"
  on public.snippets for delete
  using ( auth.uid() = owner_id );
```
The current starter ships with **MongoDB** but the UI/services layer will be similar.

---

## 🔧 Local Dev Notes

- Start Vite + Netlify Functions:
  ```bash
  npm install
  netlify dev
  ```
- Ensure `.env` contains `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `MONGODB_URI`, `MONGODB_DB`.
- For OAuth callbacks, set your callback URL to `http://localhost:8888` (Netlify dev) or `http://localhost:5173` depending on your setup; match the **Site URL** in Supabase Auth settings.

---

## 🧩 Next Steps

- Add Monaco decorations to show remote cursors and selections.
- Add per-snippet rooms: `presence:snippet:<id>`.
- Implement versioning/history per snippet.
- Rate-limit write endpoints and add abuse prevention.
