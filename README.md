# ProcrastiNot

A gamified group assignment management app. Stop procrastinating. Collaborate.

## Features

- **Guild system** — create groups, invite members via email (token-based accept/decline)
- **Assignment management** — create assignments with urgency, marks, and due dates
- **AI task delegation** — upload an assignment PDF; Groq AI splits it into tasks and assigns them to members
- **Task documents** — each delegated task opens a Google-Docs-style editor saved locally
- **RPG progression** — earn XP, level up, collect badges as you complete work
- **Aura companion** — customisable study buddy that levels up with you
- **Pomodoro timer** — built-in focus timer
- **Two themes** — pixelated game mode and pixelated light mode

## Tech stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + TypeScript + Vite |
| Backend | Supabase (PostgreSQL + Auth + Storage + Realtime) |
| Edge Functions | Deno (Supabase) |
| AI | Groq API — `llama-3.1-8b-instant` |
| Email | Resend |
| Routing | React Router v6 |

## Getting started

### Prerequisites

- Node.js 18+
- A Supabase project ([supabase.com](https://supabase.com))
- A Groq API key ([console.groq.com](https://console.groq.com)) — free tier works
- A Resend API key ([resend.com](https://resend.com)) — optional, for invite emails

### 1. Clone and install

```bash
git clone https://github.com/ZiyanNifail/procratinot.git
cd procratinot
npm install
```

### 2. Environment variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

> Get these from Supabase Dashboard → Project Settings → API.

### 3. Database setup

Run the SQL in `supabase/schema.sql` inside **Supabase Dashboard → SQL Editor**.  
You only need to run it once. All tables, RLS policies, and storage buckets are included.

### 4. Edge function secrets

In **Supabase Dashboard → Edge Functions → Secrets**, add:

| Name | Value |
|------|-------|
| `GROQ_API_KEY` | Your Groq key |
| `RESEND_API_KEY` | Your Resend key (optional) |
| `APP_URL` | Your app URL, e.g. `http://localhost:5173` |

### 5. Run

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Project structure

```
src/
├── components/       # Shared UI (Avatar, Sidebar, TopBar, XPBar, BadgeSlot…)
├── contexts/         # React contexts (Theme, XP)
├── hooks/            # Data hooks (useGroups, useAssignments, useProfile…)
├── screens/          # Page-level components
│   ├── Auth/         # Sign in / sign up
│   ├── Dashboard/    # Overview
│   ├── Groups/       # Guild workspace
│   ├── Assignment/   # Assignment detail + AI delegation + PDF upload
│   ├── TaskDoc/      # In-app document editor per task
│   ├── InviteAccept/ # /invite/:token acceptance page
│   ├── Profile/      # RPG character card + badges
│   ├── Aura/         # Companion customisation
│   └── Pomodoro/     # Focus timer
├── services/         # Supabase + AI + auth helpers
├── styles/           # CSS tokens (themes)
└── types/            # TypeScript types
supabase/
├── schema.sql        # Full DB schema + migrations
└── functions/        # Edge functions (ai-task-split, send-email)
```

## Notes

- The `MOCK_XP = true` flag in `src/contexts/XPContext.tsx` pins the level display to Level 4 for demo purposes. Set it to `false` for live XP tracking.
- Badges on the Profile screen are currently hardcoded for prototype demo. They will reflect real earned badges once connected to the `player_badges` table.
