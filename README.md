# ✈️ TravelBot Builder

Build and share an AI-powered travel chatbot — no coding needed after setup.

---

## 🚀 Deploy in 4 Steps (all free)

### Step 1 — Set up Supabase (your database)

1. Go to [supabase.com](https://supabase.com) → **Start your project** → sign up free
2. Create a new project (pick any name, region closest to you)
3. Once created, go to **SQL Editor** (left sidebar) and paste the contents of `supabase-schema.sql`, then click **Run**
4. Go to **Settings → API** and copy:
   - **Project URL** (looks like `https://xxxx.supabase.co`)
   - **anon public** key (long string starting with `eyJ...`)

---

### Step 2 — Configure environment variables

Rename `.env.local.example` to `.env.local` and fill in your values:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6...

# Optional: your own Anthropic key so AI works without users entering theirs
ANTHROPIC_API_KEY=sk-ant-api03-...
```

Get an Anthropic API key at [console.anthropic.com](https://console.anthropic.com).

---

### Step 3 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
# Create a new repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/travelbot-builder.git
git push -u origin main
```

---

### Step 4 — Deploy to Vercel (free)

1. Go to [vercel.com](https://vercel.com) → sign up with GitHub
2. Click **Add New Project** → import your `travelbot-builder` repo
3. Before deploying, click **Environment Variables** and add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ANTHROPIC_API_KEY` (optional)
4. Click **Deploy** — done! ✅

Your app will be live at `https://travelbot-builder-xxx.vercel.app`

---

## 🧪 Running locally

```bash
npm install
npm run dev
# Open http://localhost:3000
```

---

## 📁 Project structure

```
travelbot-builder/
├── app/
│   ├── page.js                  ← Builder UI (drag & drop, AI settings, publish)
│   ├── layout.js                ← Root layout + fonts
│   ├── bot/[slug]/page.js       ← Public chat page (shared via link)
│   └── api/
│       ├── publish/route.js     ← Saves bot to Supabase, returns share slug
│       └── chat/route.js        ← Proxies Claude Haiku (keeps API key server-side)
├── lib/
│   └── supabase.js              ← Supabase client
├── supabase-schema.sql          ← Run this once in Supabase SQL editor
├── .env.local.example           ← Rename to .env.local and fill in
└── package.json
```

---

## 💡 How it works

1. **Builder** — You add Q&A pairs (upload CSV/JSON, paste text, or type manually), configure AI settings and personality, then click **Publish Bot**
2. **Publish** — The `/api/publish` route saves your bot to Supabase and generates a unique slug (e.g. `abc123xyz`)
3. **Share link** — `https://your-app.vercel.app/bot/abc123xyz` — share this anywhere, including WhatsApp
4. **Public chat page** — Visitors open the link and chat. It first checks your Q&A knowledge base, and if no match is found (and AI is enabled), it calls Claude Haiku via `/api/chat` — the API key never leaves the server

---

## 🔒 Security notes

- API keys are stored in Supabase and only used server-side in `/api/chat`
- The Supabase anon key is safe to expose client-side (it's public by design)
- For production, consider adding Supabase Auth so only you can edit/delete your bots
- Use a scoped Anthropic API key with spending limits set in the Anthropic console
