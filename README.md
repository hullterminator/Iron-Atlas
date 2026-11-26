# IronAtlas — Gym Equipment Animations, Muscle Guide & Daily Tracker

A zero-build, static **GitHub Pages–ready** workout guide and daily tracker featuring:

- **876 Exercises with Smooth 60 FPS Live Animations**: Every exercise card and interactive modal runs a custom **60 FPS HTML5 `<canvas>` Biomechanics & Equipment Animator** (barbells, dumbbells, cables, racks, ab roller, leg machines, foam rollers, cardio, bands) highlighting active red target muscles with smooth sinusoidal curves, phase scrubbing, speed controls, and optional `START | PEAK` photo references from public-domain [yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db).
- **Gym Equipment Filters & Setup Guides** covering Barbell, Dumbbell, Cable, Selectorized/Plate Machines, E-Z Curl Bar, Kettlebells, Bands, Bodyweight, Medicine Ball, Exercise Ball, Foam Roll, and Plates/Specialty Gear.
- **Interactive Specific Muscle Training Section** with front & back anatomical body maps highlighting target muscles in red and muscle-specific Aesthetic vs. Strength cues.
- **Weekly Workout Cycles**:
  - **Starter Full-Body Weekly Cycle** (ideal for starting up, 3 days resistance + recovery/mobility)
  - **Six-Day Push/Pull/Legs** (Phase A Heavy Tension + Phase B Hypertrophy)
  - **Six-Day Arnold Split**
  - **Six-Day Bro Split**
  - **Upper/Lower + Endurance Hybrid**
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

- Exercise catalog & start/end motion photos (`0.jpg`/`1.jpg`): [yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db) (**Unlicense / Public Domain**), plus supplemental schedule entries (`Barbell_Hip_Thrust`, `Seated_Leg_Curl`, `Bicycling_Stationary`).
