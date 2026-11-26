#!/usr/bin/env python3
"""Fetch public-domain free-exercise-db dataset and build local JS/JSON bundles."""
from __future__ import annotations

import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

SOURCE_URL = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json"

EQUIPMENT_GUIDES = {
    "barbell": {
        "label": "Barbell & Squat Rack",
        "setup": [
            "Set J-hooks at mid-sternum (bench/squat) or floor plates centered over midfoot.",
            "Always slide spring/lockjaw collars onto both ends before lifting.",
            "Verify safety spotter arms are positioned just below your lowest safe range of motion."
        ],
        "safety": "Keep wrists stacked directly over forearms and brace your core before unracking."
    },
    "dumbbell": {
        "label": "Dumbbells & Adjustable Bench",
        "setup": [
            "Check adjustable bench angle pin is fully seated (0 deg flat, 30-45 deg incline, 75-85 deg upright).",
            "Kick weights up using thighs rather than jerking from the lower back.",
            "Keep equal clearance around the bench to avoid hitting adjacent racks."
        ],
        "safety": "Control the eccentric (lowering) phase for 2 seconds and return weights to the rack after your set."
    },
    "cable": {
        "label": "Cable Pulley Station",
        "setup": [
            "Pull the carriage pop-pin cleanly until it clicks into the numbered height hole.",
            "Attach the matching handle (straight bar, V-bar, D-handle, or rope) and test carabiner lock.",
            "Insert the weight stack selector pin fully before stepping back into tension."
        ],
        "safety": "Maintain constant cable tension without letting the weight stack slam between reps."
    },
    "machine": {
        "label": "Selectorized & Plate-Loaded Machines",
        "setup": [
            "Align the machine's pivot axis (red/yellow dot) directly with your working joint (knee, elbow, or shoulder).",
            "Adjust seat height and back pad so handles start at natural stretch without shoulder impingement.",
            "Double-check weight stack pin depth or bilateral plate balance."
        ],
        "safety": "Machines stabilize the bar path so you can focus on smooth, controlled full-range contractions."
    },
    "e-z curl bar": {
        "label": "E-Z Curl Bar",
        "setup": [
            "Choose the inner angled grip (narrow/outer head focus) or outer semi-supinated grip (comfort & overall curl).",
            "Secure plates with collars on both sleeves.",
            "Keep upper arms pinned to your sides or flush against the preacher pad."
        ],
        "safety": "The angled camber reduces wrist and elbow torque compared to a straight barbell."
    },
    "kettlebells": {
        "label": "Kettlebells",
        "setup": [
            "Clear at least 2 meters around your stance before swings, cleans, or overhead presses.",
            "For rack/overhead holds, rest the bell on the back of your forearm—keep the wrist straight, not bent back.",
            "Grip the horns smoothly with chalk or dry hands."
        ],
        "safety": "Drive ballistic hinges from the hips—never round the lumbar spine."
    },
    "bands": {
        "label": "Resistance Bands",
        "setup": [
            "Inspect the band for small nicks or tears before loading tension.",
            "Anchor securely around a fixed rack upright or stable door anchor at the target line of pull.",
            "Step away until light baseline tension exists at the start of the rep."
        ],
        "safety": "Never release tension suddenly; control the return and protect eyes/face from snap paths."
    },
    "body only": {
        "label": "Bodyweight / Pull-Up & Dip Station",
        "setup": [
            "Test pull-up bar grip width and dip bar width (approx. shoulder width) before mounting.",
            "Use a dip belt or step-up box if adding plates or needing controlled entry.",
            "Engage scapulae before bending elbows."
        ],
        "safety": "Avoid kipping or hyperextending the lower back during hangs and dips."
    },
    "medicine ball": {
        "label": "Medicine Ball",
        "setup": [
            "Confirm whether the ball is a soft wall-ball, dead-bounce slam ball, or bouncy rubber ball before throwing.",
            "Maintain athletic hip-width stance and brace ribs down."
        ],
        "safety": "Keep a clear landing zone and catch with soft knees and elbows."
    },
    "exercise ball": {
        "label": "Stability / Swiss Ball",
        "setup": [
            "Select ball diameter so hips and knees stay near 90 deg when seated (55 cm, 65 cm, or 75 cm).",
            "Position on a non-slip mat so the ball cannot slide during planks or hamstring curls."
        ],
        "safety": "Check inflation pressure and clear sharp objects nearby."
    },
    "foam roll": {
        "label": "Foam Roller",
        "setup": [
            "Place roller perpendicular to the target muscle belly on a cushioned floor mat.",
            "Support your bodyweight with hands and opposite foot to regulate pressure."
        ],
        "safety": "Roll muscles slowly (1 inch/sec); avoid pressing directly onto the lumbar spine or joints."
    },
    "other": {
        "label": "Weight Plates, Landmine & Specialty Gear",
        "setup": [
            "Use flat-sided rubber or iron plates for plate pinches, holds, and plate front raises.",
            "Ensure sleds, ab rollers, or landmine sleeves are seated firmly on turf or rack attachments."
        ],
        "safety": "Maintain firm grip and neutral spine alignment throughout."
    }
}


def main() -> int:
    req = urllib.request.Request(SOURCE_URL, headers={"User-Agent": "GymWorkoutGuideBuilder/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = json.loads(resp.read().decode("utf-8"))

    cleaned = []
    equipment_counts = {}
    muscle_counts = {}
    ids = set()

    for ex in raw:
        eq = ex.get("equipment") or "other"
        equipment_counts[eq] = equipment_counts.get(eq, 0) + 1
        for m in ex.get("primaryMuscles") or []:
            muscle_counts[m] = muscle_counts.get(m, 0) + 1
        ex_id = ex["id"]
        ids.add(ex_id)
        cleaned.append({
            "id": ex_id,
            "name": ex["name"],
            "force": ex.get("force"),
            "level": ex.get("level") or "beginner",
            "mechanic": ex.get("mechanic"),
            "equipment": eq,
            "primaryMuscles": ex.get("primaryMuscles") or [],
            "secondaryMuscles": ex.get("secondaryMuscles") or [],
            "instructions": ex.get("instructions") or [],
            "category": ex.get("category") or "strength",
            "images": ex.get("images") or []
        })

    # Custom supplement exercises for exact items from user's schedule tables & attached forearm image if missing
    supplements = [
        {
            "id": "Barbell_Hip_Thrust",
            "name": "Barbell Hip Thrust",
            "force": "push",
            "level": "intermediate",
            "mechanic": "compound",
            "equipment": "barbell",
            "primaryMuscles": ["glutes"],
            "secondaryMuscles": ["hamstrings", "quadriceps"],
            "instructions": [
                "Sit on the floor with your upper back braced against a sturdy flat bench and a padded barbell resting across your hip crease.",
                "Plant your feet flat about shoulder-width apart so shins are vertical at the top of the lift.",
                "Drive through your heels to extend your hips until your torso is parallel to the floor, squeezing glutes hard at lockout.",
                "Keep ribs tucked and chin slightly down; lower under control for 2 seconds without letting plates bounce."
            ],
            "category": "strength",
            "images": [],
            "animPreset": "hip-thrust"
        },
        {
            "id": "Seated_Leg_Curl",
            "name": "Seated Machine Leg Curl",
            "force": "pull",
            "level": "beginner",
            "mechanic": "isolation",
            "equipment": "machine",
            "primaryMuscles": ["hamstrings"],
            "secondaryMuscles": ["calves"],
            "instructions": [
                "Adjust the back pad so your knees align directly with the machine's pivot axis and secure the lap pad snugly over your thighs.",
                "Position the ankle roller pad just above your heels with toes pulled slightly toward your shins.",
                "Curl your heels smoothly underneath the seat until full hamstring contraction, pause 1 second, then return under control."
            ],
            "category": "strength",
            "images": [],
            "animPreset": "leg-curl"
        },
        {
            "id": "Bicycling_Stationary",
            "name": "Stationary Cycle (Zone 2 Cardio)",
            "force": "push",
            "level": "beginner",
            "mechanic": "compound",
            "equipment": "machine",
            "primaryMuscles": ["quadriceps"],
            "secondaryMuscles": ["hamstrings", "calves", "glutes"],
            "instructions": [
                "Adjust seat height so your knee maintains a slight 15-25 degree bend at the bottom of the pedal stroke.",
                "Set resistance to maintain a conversational steady pace around 60-70% max heart rate for 30-60 minutes.",
                "Keep torso relaxed, shoulders down, and drive evenly through each pedal revolution."
            ],
            "category": "cardio",
            "images": [],
            "animPreset": "cardio-cycle"
        }
    ]

    for sup in supplements:
        if sup["id"] not in ids:
            cleaned.append(sup)
            ids.add(sup["id"])

    payload = {
        "source": "yuhonas/free-exercise-db (Unlicense / Public Domain) + custom schedule entries",
        "imageBaseUrls": [
            "https://ik.imagekit.io/yuhonas/",
            "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/"
        ],
        "equipmentGuides": EQUIPMENT_GUIDES,
        "exercises": cleaned
    }

    json_path = DATA_DIR / "exercises.json"
    js_path = DATA_DIR / "exercises.js"
    json_path.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    js_path.write_text("window.EXERCISE_DB = " + json.dumps(payload, ensure_ascii=False) + ";\n", encoding="utf-8")

    print(f"Total exercises: {len(cleaned)}")
    print("Equipment counts:", json.dumps(equipment_counts, indent=2))
    print("Muscle counts:", json.dumps(muscle_counts, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
