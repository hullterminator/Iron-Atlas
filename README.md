# IronAtlas — Gym Equipment Animations, Muscle Guide & Daily Tracker

A zero-build, static **GitHub Pages–ready** workout guide and daily tracker featuring:

- **1,348 Exercises with Real Internet Videos & 3D Motion Loops**:
  - **1280×720 H.264 `.mp4` workout videos** (`namnq/workout-free-videos`, CC0 Public Domain) with autoplay-in-viewport cards, playback speed (`0.5x / 1x / 1.5x`), pause/play, and rep timeline scrubbing.
  - **360×360 3D anatomical exercise loops** across all 12 gym equipment categories & 17 muscles (`omercotkd/exercises-gifs` & `hasaneyldrm/exercises-dataset`, © Gym visual — `https://gymvisual.com/`), plus optional `START | PEAK` reference photos from [yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db).
- **Gym Equipment Filters & Setup Guides** covering Barbell, Dumbbell, Cable, Selectorized/Plate Machines, E-Z Curl Bar, Kettlebells, Bands, Bodyweight, Medicine Ball, Exercise Ball, Foam Roll, and Plates/Specialty Gear.
- **Interactive Specific Muscle Training Section** with **7 everyday muscle groups (`Back`, `Biceps`, `Triceps`, `Legs`, `Abs`, `Chest`, `Shoulders`)** plus 17 detailed anatomical regions on front & back SVG body maps highlighting target muscles in red and muscle-specific Aesthetic vs. Strength cues.
- **Weekly Workout Cycles & Direct Split Selector**:
  - **Starter Full-Body Weekly Cycle** (ideal for starting up, 3 days resistance + recovery/mobility)
  - **Six-Day Push/Pull/Legs** (Phase A Heavy Tension + Phase B Hypertrophy)
  - **Six-Day Arnold Split** (`Chest & Back · Shoulders & Arms · Legs`)
  - **Six-Day Bro Split** (Dedicated `Chest`, `Back`, `Legs`, `Shoulders`, `Arms` days)
  - **Upper/Lower + Endurance Hybrid**
  - Select your preferred split or simple target muscle groups directly in **Tailor Your Training Plan** or filter exercises by split/group under **Exercises & Equipment**.
- **Username-Only Sign-In & Multi-User Local Storage** (zero passwords; export/import JSON backup supported).
- **Onboarding Questionnaire with Optional & 1-Click Skippable Body Vitals & Injury Screening** covering training goal, experience, weekly frequency, equipment access, priority muscles, plus optional Sex/Gender, Age, Height (`cm`/`ft-in`), Weight (`kg`/`lbs`), Resting HR, Blood Pressure, Body Fat %, Sleep, Daily Activity, and Injury/Accident/PAR-Q precautions with automatic Joint Caution filtering.
- **Daily Check-In Tracker** with exercise completion checkboxes, optional weight/rep notes, streak counter, and 35-day visual check-in calendar.

## Deploying to GitHub Pages

1. Push this directory to a GitHub repository.
2. Open **Settings → Pages** in the repository.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch** (`main`, `/ (root)`).
4. Save — GitHub Pages serves `index.html` directly (no build step needed; `.nojekyll` is included).

## Running Locally

- **Option A (Direct file open):** Open `index.html` directly in your browser (works offline for local UI/animations; an internet connection is only needed to load external exercise photos).
- **Option B (Local HTTP server):** From this folder run:
  ```powershell
  python -m http.server 8765 --bind 127.0.0.1
  ```
  Then open `http://127.0.0.1:8765/`.

## Data License & Attribution

- **720p H.264 Exercise Videos**: [namnq/workout-free-videos](https://github.com/namnq/workout-free-videos) (**CC0 1.0 Public Domain**) via jsDelivr / GitHub Raw.
- **3D Anatomical Motion GIFs**: [omercotkd/exercises-gifs](https://github.com/omercotkd/exercises-gifs) & [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset) (**© Gym visual — https://gymvisual.com/**).
- **Reference Photos & Schedule Form Notes**: [yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db) (**Unlicense / Public Domain**).
