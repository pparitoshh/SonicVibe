# SonicVibe

AI-powered ukulele tutor. Practice lessons, get real-time pitch feedback, and receive personalized coaching from Uku.

## Features

- **Lessons** — structured curriculum with tablature, chord diagrams, and chord progressions
- **Pitch detection** — records your playing via microphone, detects notes using Pitchy in a Web Worker
- **Metronome** — Web Audio lookahead scheduler (Chris Wilson pattern), configurable BPM / beats per bar / start countdown
- **Fretboard feedback** — SVG fretboard highlights missed notes after each attempt
- **AI feedback** — Groq (llama-3.1-8b-instant) gives short, direct coaching based on your exact note errors
- **Google sign-in** — NextAuth with Google OAuth

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (database + auth storage)
- NextAuth (Google OAuth)
- Pitchy (pitch detection)
- Web Audio API (metronome)
- Groq SDK (AI feedback)

## Getting Started

```bash
npm install
npm run dev
```

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GROQ_API_KEY=
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

Open [http://localhost:3000](http://localhost:3000).
