# Counting of Numbers (Grade 1 Math)

An interactive **Singapore MOE Grade 1 Primary Mathematics** learning module for counting numbers **0 to 100**, built with **React + Vite**.

## Learning Journey

1. **Intro** — Welcome screen with audio toggle and journey overview.
2. **Wonder** — Curiosity-sparking questions about counting, skip counting, and 100.
3. **Story** — A 4-slide illustrated story following Karan at the playground, market, classroom, and celebration.
4. **Simulate (4 Interactive Stations)**
   - **Count 0–10** — Interactive ten-frame with Clear, Random Goal, and read-aloud.
   - **Count 11–20** — Teen-number builder with slider (`11–20`), `− / +` buttons, and place-value grouping (`2 tens and 0 ones = 20`).
   - **Skip Counting** — Sequential, non-overlapping jump animation for `2s`, `5s`, and `10s` (with Start/Stop, Show Pattern, Reset, and Voice/Fast toggle).
   - **Hundred Chart Explorer** — Interactive `1–100` chart with `2s / 5s / 10s` pattern highlighting, row/column guides, and tens/ones readout.
5. **Practice (10 Worlds × 10 Questions = 100 Unique Questions)**
   - Number Village (`0–10` objects with tap-to-mark image counting)
   - Ten-Frame Garden (`0–10` & making 10)
   - Teen Town (`11–20` grouped as `10 + extra`)
   - Sunny Street (`21–40` blocks, sequences, counting backwards)
   - Before & After Valley (`0–100` transitions)
   - Kangaroo Meadow (skip count by `2s`)
   - Rocket Ridge (skip count by `5s` & `10s`, forward & backward)
   - Block Builder Bay (tens & ones place value)
   - Compare Castle (compare & tap-to-swap ordering)
   - Century City (word problems & `0–100` mastery)
   - Every question includes a **Read Question** button and **Show/Hide Hint** with narration.
6. **Reflect** — Teach-the-mascot review, Favorite Number Journal, confidence check, confetti celebration, and summary certificate.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173/](http://localhost:5173/) in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the repository |

## Audio Narration Pipeline

The frontend **only** plays pre-generated static `.mp3` files from `public/assets/audio/` (mapped in `src/utils/audioMap.js`), with automatic browser `speechSynthesis` fallback for any clip that hasn't been generated yet. No API keys or external TTS requests are included in the frontend bundle.

To generate or refresh all offline `.mp3` narration files (including all 10 world intros, 100 practice questions, 100 hints, simulation guidance, and numbers `0–100`):

1. Add your ElevenLabs key to a local `.env.local` file (already gitignored — **do not** use a `VITE_` prefix):
   ```env
   ELEVENLABS_API_KEY=your_real_key
   ```
2. Preview the manifest without making API calls:
   ```bash
   node scripts/generate_audio.js --dry-run
   ```
3. Generate missing `.mp3` files:
   ```bash
   node scripts/generate_audio.js
   ```
4. Optionally remove orphaned `.mp3` files no longer referenced in `audioMap.js`:
   ```bash
   node scripts/clean_audio.js
   ```

See [audio_generation_pipeline.md](./audio_generation_pipeline.md) for voice settings and architecture details.

## Project Structure

```text
├── public/
│   ├── assets/audio/        # Pre-generated MP3 narration files
│   └── images/
│       ├── items/           # Countable object illustrations (10 items)
│       └── story_*.png      # Story phase illustrations (4 slides)
├── scripts/
│   ├── generate_audio.js    # Offline ElevenLabs TTS generator (Node only)
│   └── clean_audio.js       # Removes unreferenced MP3 files
├── src/
│   ├── components/          # Phase UI components & QuestionRenderer
│   ├── data/worldsData.js   # 10 Worlds × 10 Questions (100 total) + hints
│   ├── utils/               # Zero-overlap audio engine, narration scripts, helpers
│   ├── App.jsx              # Navigation bar & phase orchestration
│   └── index.css            # Responsive design system & animations
└── index.html
```

## Notes

- `.env`, `.env.local`, `*.local`, `node_modules/`, and `dist/` are excluded via `.gitignore`.
- Never commit API keys to Git.
