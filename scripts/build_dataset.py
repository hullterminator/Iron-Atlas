#!/usr/bin/env python3
"""Build IronAtlas exercise database backed by verified internet MP4 videos & 360px animated GIFs."""
from __future__ import annotations

import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

HASAN_URL = "https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/data/exercises.json"
OMER_TREE_URL = "https://api.github.com/repos/omercotkd/exercises-gifs/git/trees/main?recursive=1"
NAMNQ_URL = "https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/data/exercises.json"
YUHONAS_URL = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json"
SCHEDULES_JS = DATA_DIR / "schedules.js"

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

EQUIPMENT_MAP = {
    "barbell": "barbell",
    "olympic barbell": "barbell",
    "dumbbell": "dumbbell",
    "cable": "cable",
    "leverage machine": "machine",
    "smith machine": "machine",
    "sled machine": "machine",
    "assisted": "machine",
    "stationary bike": "machine",
    "elliptical machine": "machine",
    "stepmill machine": "machine",
    "skierg machine": "machine",
    "upper body ergometer": "machine",
    "ez barbell": "e-z curl bar",
    "kettlebell": "kettlebells",
    "band": "bands",
    "resistance band": "bands",
    "body weight": "body only",
    "medicine ball": "medicine ball",
    "stability ball": "exercise ball",
    "bosu ball": "exercise ball",
    "roller": "foam roll",
    "wheel roller": "other",
    "weighted": "other",
    "rope": "other",
    "hammer": "other",
    "tire": "other",
    "trap bar": "other"
}

MUSCLE_MAP = {
    "abs": "abdominals",
    "abdominals": "abdominals",
    "obliques": "abdominals",
    "abductors": "abductors",
    "adductors": "adductors",
    "biceps": "biceps",
    "calves": "calves",
    "pectorals": "chest",
    "chest": "chest",
    "serratus anterior": "chest",
    "forearms": "forearms",
    "forearm": "forearms",
    "wrist extensors": "forearms",
    "wrist flexors": "forearms",
    "glutes": "glutes",
    "hamstrings": "hamstrings",
    "lats": "lats",
    "latissimus dorsi": "lats",
    "spine": "lower back",
    "lower back": "lower back",
    "lowerBack": "lower back",
    "erector spinae": "lower back",
    "upper back": "middle back",
    "upperBack": "middle back",
    "middle back": "middle back",
    "rhomboids": "middle back",
    "levator scapulae": "neck",
    "neck": "neck",
    "quads": "quadriceps",
    "quadriceps": "quadriceps",
    "hip flexors": "quadriceps",
    "delts": "shoulders",
    "deltoids": "shoulders",
    "shoulders": "shoulders",
    "rotator cuff": "shoulders",
    "traps": "traps",
    "triceps": "triceps"
}

# Verified 1-to-1 media mappings for every exercise referenced in data/schedules.js
# Format: schedule_id -> (hasaneyldrm_gif_id_or_None, namnq_mp4_slug_or_None)
SCHEDULE_MEDIA_MAP = {
    "Arnold_Dumbbell_Press": ("2137", None),
    "Barbell_Bench_Press_-_Medium_Grip": ("0025", None),
    "Barbell_Curl": ("0031", "standing-barbell-curl"),
    "Barbell_Deadlift": ("0032", None),
    "Barbell_Hip_Thrust": ("1409", "barbell-hip-thrust"),
    "Barbell_Incline_Bench_Press_-_Medium_Grip": ("0047", "incline-bench-press"),
    "Barbell_Squat": ("0043", "barbell-back-squat"),
    "Bent-Arm_Dumbbell_Pullover": ("0375", None),
    "Bent_Over_Barbell_Row": ("0027", "bent-over-row"),
    "Bicycling_Stationary": ("2138", None),
    "Butterfly": ("0596", None),
    "Cable_Crossover": ("0188", None),
    "Cable_Rope_Overhead_Triceps_Extension": ("1724", None),
    "Cable_Seated_Lateral_Raise": ("0178", None),
    "Cat_Stretch": ("1363", None),
    "Decline_Reverse_Crunch": ("0277", None),
    "Dips_-_Chest_Version": ("0251", "chest-dip"),
    "Dumbbell_Bench_Press": ("0289", "dumbbell-bench-press"),
    "Dumbbell_Bicep_Curl": ("0294", None),
    "Dumbbell_Lunges": ("0336", None),
    "Dumbbell_Shoulder_Press": ("0405", None),
    "Face_Pull": ("0203", None),
    "Front_Barbell_Squat": ("0042", None),
    "Front_Dumbbell_Raise": ("0310", None),
    "Glute_Ham_Raise": ("3193", None),
    "Goblet_Squat": ("0534", None),
    "Hammer_Curls": ("0313", None),
    "Hanging_Leg_Raise": ("0472", None),
    "Incline_Dumbbell_Curl": ("0315", "incline-dumbbell-curl"),
    "Incline_Dumbbell_Press": ("0314", None),
    "Leg_Extensions": ("0585", None),
    "Leg_Press": ("0739", "leg-press"),
    "Leverage_Iso_Row": ("0588", "machine-t-bar-row"),
    "Lying_Leg_Curls": ("0586", None),
    "Lying_Triceps_Press": ("0060", "ez-bar-skullcrusher"),
    "One-Arm_Dumbbell_Row": ("0292", None),
    "Plank": ("3665", None),
    "Plate_Pinch": (None, "plate-pinch-carry"),
    "Preacher_Curl": ("0070", None),
    "Pullups": ("0652", "wide-grip-pull-up"),
    "Reverse_Machine_Flyes": ("0602", None),
    "Romanian_Deadlift": ("0085", None),
    "Running_Treadmill": ("3666", None),
    "Seated_Barbell_Military_Press": ("0091", None),
    "Seated_Cable_Rows": ("0861", "seated-cable-row"),
    "Seated_Calf_Raise": ("0594", "seated-calf-raise"),
    "Seated_Dumbbell_Press": ("0405", None),
    "Seated_Leg_Curl": ("0599", "seated-leg-curl"),
    "Seated_Palm-Up_Barbell_Wrist_Curl": ("1412", "seated-barbell-wrist-curl"),
    "Side_Lateral_Raise": ("0334", "dumbbell-lateral-raise"),
    "Split_Squat_with_Dumbbells": ("0410", None),
    "Standing_Calf_Raises": ("0605", "standing-machine-calf-raise"),
    "Standing_Military_Press": ("1456", "military-press"),
    "Standing_Palms-Up_Barbell_Behind_The_Back_Wrist_Curl": ("0104", None),
    "Stiff-Legged_Dumbbell_Deadlift": ("0432", None),
    "Straight-Arm_Pulldown": ("0238", "straight-arm-lat-pull-down"),
    "T-Bar_Row_with_Handle": ("0606", None),
    "Triceps_Pushdown": ("0201", None),
    "V-Bar_Pulldown": ("2616", None),
    "Walking_Treadmill": ("3666", None),
    "Wide-Grip_Lat_Pulldown": ("2330", "lat-pull-down"),
}

# Verified 1-to-1 mappings from hasaneyldrm IDs -> namnq CC0 720p MP4 slug
HASAN_TO_NAMNQ = {
    "0289": "dumbbell-bench-press",
    "0047": "incline-bench-press",
    "1286": "exercise-ball-dumbbell-bench-press",
    "0251": "chest-dip",
    "1456": "military-press",
    "0334": "dumbbell-lateral-raise",
    "0215": "bent-over-low-pulley-rear-delt-fly",
    "0030": "close-grip-bench-press",
    "0448": "ez-bar-skullcrusher",
    "0031": "standing-barbell-curl",
    "0315": "incline-dumbbell-curl",
    "1412": "seated-barbell-wrist-curl",
    "0095": "barbell-shrug",
    "0406": "dumbbell-shrug",
    "0120": "barbell-upright-row",
    "0861": "seated-cable-row",
    "0027": "bent-over-row",
    "2330": "lat-pull-down",
    "0652": "wide-grip-pull-up",
    "0238": "straight-arm-lat-pull-down",
    "0001": "sit-up",
    "0489": "hyperextension",
    "0044": "good-mornings",
    "0043": "barbell-back-squat",
    "0739": "leg-press",
    "0743": "machine-hack-squat",
    "0599": "seated-leg-curl",
    "0605": "standing-machine-calf-raise",
    "0594": "seated-calf-raise",
    "1385": "45-degree-leg-press-calf-raise",
    "0598": "hip-adduction-machine",
    "1410": "alternating-lateral-lunge-with-overhead-reach",
    "0168": "cable-hip-abduction",
}


def fetch_json(url: str):
    req = urllib.request.Request(url, headers={"User-Agent": "IronAtlasDatasetBuilder/2.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def clean_name(raw: str) -> str:
    fixed = raw.replace("в°", "°").strip()
    words = []
    upper_tokens = {"ez", "v-bar", "t-bar", "t", "v", "it", "ii", "iii", "smr"}
    for w in fixed.split():
        lw = w.lower()
        if lw in upper_tokens:
            words.append(w.upper())
        elif "/" in w:
            words.append("/".join(p.capitalize() for p in w.split("/")))
        else:
            words.append(w.capitalize())
    return " ".join(words)


def map_muscle(raw: str, name: str = "") -> str:
    low = (raw or "").strip().lower()
    if low in MUSCLE_MAP:
        return MUSCLE_MAP[low]
    nl = name.lower()
    if low == "cardiovascular system":
        if any(k in nl for k in ("rope", "punch", "bag", "ergometer", "battle")):
            return "shoulders"
        return "quadriceps"
    return MUSCLE_MAP.get(low.rstrip("s"), "abdominals")


def map_equipment(raw) -> str:
    if isinstance(raw, list):
        for item in raw:
            key = (item or "").strip().lower()
            mapped = {
                "barbell": "barbell",
                "dumbbell": "dumbbell",
                "cable": "cable",
                "machine": "machine",
                "ezbar": "e-z curl bar",
                "kettlebell": "kettlebells",
                "band": "bands",
                "bodyweight": "body only",
                "pullupbar": "body only",
                "dipbars": "body only",
                "ball": "exercise ball",
                "roller": "foam roll",
            }.get(key)
            if mapped:
                return mapped
        return "other"
    return EQUIPMENT_MAP.get((raw or "").strip().lower(), "other")


def infer_category(raw_cat: str, name: str, eq: str) -> str:
    nl = name.lower()
    rc = (raw_cat or "").lower()
    if rc == "cardio" or any(k in nl for k in ("treadmill", "stationary bike", "elliptical", "stepmill", "jump rope", "sprint")):
        return "cardio"
    if any(k in nl for k in ("stretch", "foam roll", "roller ", "mobility", "pose", "release", "sphinx", "dog")):
        return "stretching"
    if any(k in nl for k in ("plyo", "jump", "throw", "slam", "bound")):
        return "plyometrics"
    if rc in ("upper arms", "lower arms", "chest", "back", "shoulders", "upper legs", "lower legs", "waist", "neck"):
        return "strength"
    if eq in ("foam roll",):
        return "stretching"
    return rc or "strength"


def infer_level(name: str, eq: str, cat: str) -> str:
    nl = name.lower()
    if cat == "stretching" or eq in ("machine", "bands", "exercise ball", "foam roll"):
        return "beginner"
    if any(k in nl for k in ("snatch", "clean", "jerk", "pistol", "muscle-up", "one arm", "flag", "handstand", "planche")):
        return "expert"
    if eq in ("barbell", "kettlebells", "e-z curl bar", "other"):
        return "intermediate"
    return "beginner"


def infer_mechanic(name: str, eq: str, prim: str) -> str:
    nl = name.lower()
    if any(k in nl for k in ("squat", "deadlift", "bench press", "row", "pulldown", "pull-up", "chin-up", "dip", "press", "lunge", "thrust", "clean", "snatch")):
        return "compound"
    if eq == "foam roll":
        return None
    return "isolation"


def make_gif_urls(hid: str, h_item: dict | None, om_assets: set[str]) -> tuple[str, list[str], str]:
    id4 = hid.zfill(4)
    fallbacks: list[str] = []
    if f"{id4}.gif" in om_assets:
        fallbacks.append(f"https://raw.githubusercontent.com/omercotkd/exercises-gifs/main/assets/{id4}.gif")
        fallbacks.append(f"https://cdn.jsdelivr.net/gh/omercotkd/exercises-gifs@main/assets/{id4}.gif")
    poster = ""
    if h_item:
        if h_item.get("gif_url"):
            fallbacks.append(f"https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/{h_item['gif_url']}")
            fallbacks.append(f"https://cdn.jsdelivr.net/gh/hasaneyldrm/exercises-dataset@main/{h_item['gif_url']}")
        if h_item.get("image"):
            poster = f"https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/{h_item['image']}"
    primary = fallbacks[0] if fallbacks else ""
    return primary, fallbacks, poster


def make_mp4_urls(slug: str) -> tuple[str, list[str]]:
    u1 = f"https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/{slug}.mp4"
    u2 = f"https://raw.githubusercontent.com/namnq/workout-free-videos/v2.0.0/media/video/{slug}.mp4"
    return u1, [u1, u2]


def main() -> int:
    print("Fetching upstream verified video/GIF datasets...")
    hasan = fetch_json(HASAN_URL)
    omer_tree = fetch_json(OMER_TREE_URL).get("tree", [])
    om_assets = {x["path"].split("/")[-1] for x in omer_tree if x["path"].startswith("assets/") and x["path"].endswith(".gif")}
    namnq = fetch_json(NAMNQ_URL)
    yuhonas = fetch_json(YUHONAS_URL)

    hasan_by_id = {h["id"].zfill(4): h for h in hasan}
    namnq_by_slug = {n["slug"]: n for n in namnq}
    yuhonas_by_id = {y["id"]: y for y in yuhonas}
    yuhonas_by_name = {re.sub(r"[^a-z0-9]+", " ", y["name"].lower()).strip(): y for y in yuhonas}

    sched_text = SCHEDULES_JS.read_text(encoding="utf-8")
    sched_ids = sorted(set(re.findall(r'exerciseId:\s*"([^"]+)"', sched_text)))
    assert len(sched_ids) == len(SCHEDULE_MEDIA_MAP), (
        f"SCHEDULE_MEDIA_MAP out of sync: missing {set(sched_ids) - set(SCHEDULE_MEDIA_MAP)}"
    )

    exercises: list[dict] = []
    seen_ids: set[str] = set()
    used_hasan_for_sched: set[str] = set()
    used_namnq_for_sched: set[str] = set()

    # 1. Preserved schedule exercises (all 61 verified with exact MP4 and/or 360px GIF)
    for sid in sched_ids:
        hid, slug = SCHEDULE_MEDIA_MAP[sid]
        y_ex = yuhonas_by_id.get(sid)
        h_ex = hasan_by_id.get(hid.zfill(4)) if hid else None
        n_ex = namnq_by_slug.get(slug) if slug else None

        if hid:
            used_hasan_for_sched.add(hid.zfill(4))
        if slug:
            used_namnq_for_sched.add(slug)

        gif_url, gif_fallbacks, poster_url = ("", [], "")
        if hid:
            gif_url, gif_fallbacks, poster_url = make_gif_urls(hid, h_ex, om_assets)
        video_url, video_fallbacks = ("", [])
        if slug:
            video_url, video_fallbacks = make_mp4_urls(slug)

        # Preserve baseline metadata from yuhonas (plus supplements for schedule-only IDs)
        fallback_defs = {
            "Barbell_Hip_Thrust": ("Barbell Hip Thrust", "barbell", ["glutes"], ["hamstrings", "quadriceps"], "intermediate", "compound", "strength"),
            "Seated_Leg_Curl": ("Seated Machine Leg Curl", "machine", ["hamstrings"], ["calves"], "beginner", "isolation", "strength"),
            "Bicycling_Stationary": ("Stationary Cycle (Zone 2 Cardio)", "machine", ["quadriceps"], ["hamstrings", "calves", "glutes"], "beginner", "compound", "cardio"),
        }
        if y_ex:
            name = y_ex["name"]
            eq = y_ex.get("equipment") or "other"
            prim = y_ex.get("primaryMuscles") or ["chest"]
            sec = y_ex.get("secondaryMuscles") or []
            level = y_ex.get("level") or "beginner"
            mech = y_ex.get("mechanic")
            cat = y_ex.get("category") or "strength"
            inst = y_ex.get("instructions") or []
            imgs = y_ex.get("images") or []
        else:
            fd = fallback_defs[sid]
            name, eq, prim, sec, level, mech, cat = fd
            inst = (n_ex.get("cues") if n_ex else None) or [
                "Set equipment securely to match your joint alignment.",
                "Perform smooth controlled repetitions with full range of motion."
            ]
            imgs = []

        if not poster_url and imgs:
            poster_url = f"https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/{imgs[0]}"

        attrs = []
        if slug:
            attrs.append("namnq/workout-free-videos (CC0 720p MP4)")
        if gif_url:
            attrs.append("© Gym visual — https://gymvisual.com/ (3D Motion GIF)")

        exercises.append({
            "id": sid,
            "name": name,
            "force": y_ex.get("force") if y_ex else None,
            "level": level,
            "mechanic": mech,
            "equipment": eq,
            "primaryMuscles": prim,
            "secondaryMuscles": sec,
            "instructions": inst,
            "category": cat,
            "images": imgs,
            "videoUrl": video_url,
            "videoFallbacks": video_fallbacks,
            "gifUrl": gif_url,
            "gifFallbacks": gif_fallbacks,
            "posterUrl": poster_url,
            "mediaAttribution": " • ".join(attrs)
        })
        seen_ids.add(sid)

    # 2. All remaining 1,300+ verified animated GIF exercises from hasaneyldrm + omercotkd (+ overlaid namnq 720p MP4s)
    for h in hasan:
        id4 = h["id"].zfill(4)
        if id4 in used_hasan_for_sched:
            continue
        gif_url, gif_fallbacks, poster_url = make_gif_urls(id4, h, om_assets)
        if not gif_url:
            continue

        name = clean_name(h["name"])
        slug = HASAN_TO_NAMNQ.get(id4)
        video_url, video_fallbacks = ("", [])
        if slug:
            video_url, video_fallbacks = make_mp4_urls(slug)
            used_namnq_for_sched.add(slug)

        eq = map_equipment(h.get("equipment"))
        prim_m = map_muscle(h.get("target"), name)
        sec_ms = []
        for sm in h.get("secondary_muscles") or []:
            mapped_s = map_muscle(sm, name)
            if mapped_s != prim_m and mapped_s not in sec_ms:
                sec_ms.append(mapped_s)

        y_match = yuhonas_by_name.get(re.sub(r"[^a-z0-9]+", " ", h["name"].lower()).strip())
        imgs = y_match.get("images", []) if y_match else []
        cat = infer_category(h.get("category", ""), name, eq)
        level = (y_match.get("level") if y_match else None) or infer_level(name, eq, cat)
        mech = (y_match.get("mechanic") if y_match else None) or infer_mechanic(name, eq, prim_m)

        steps = (h.get("instruction_steps") or {}).get("en")
        if not steps:
            en_text = (h.get("instructions") or {}).get("en", "")
            steps = [s.strip() for s in en_text.split(". ") if s.strip()] if en_text else [
                "Set up the equipment cleanly, brace your core, and complete controlled full-range reps."
            ]

        ex_id = f"gv_{id4}"
        if ex_id in seen_ids:
            continue
        seen_ids.add(ex_id)

        attrs = []
        if slug:
            attrs.append("namnq/workout-free-videos (CC0 720p MP4)")
        attrs.append("© Gym visual — https://gymvisual.com/ (3D Motion GIF)")

        exercises.append({
            "id": ex_id,
            "name": name,
            "force": y_match.get("force") if y_match else None,
            "level": level,
            "mechanic": mech,
            "equipment": eq,
            "primaryMuscles": [prim_m],
            "secondaryMuscles": sec_ms,
            "instructions": steps,
            "category": cat,
            "images": imgs,
            "videoUrl": video_url,
            "videoFallbacks": video_fallbacks,
            "gifUrl": gif_url,
            "gifFallbacks": gif_fallbacks,
            "posterUrl": poster_url,
            "mediaAttribution": " • ".join(attrs)
        })

    # 3. Remaining unique CC0 1280x720 H.264 MP4 exercises from namnq/workout-free-videos
    for n in namnq:
        slug = n["slug"]
        if slug in used_namnq_for_sched:
            continue
        ex_id = f"nq_{slug.replace('-', '_')}"
        if ex_id in seen_ids:
            continue
        seen_ids.add(ex_id)

        name = n["name"]
        eq = map_equipment(n.get("equipment"))
        prim_m = map_muscle(n.get("primaryMuscle"), name)
        sec_ms = []
        for sm in n.get("secondaryMuscles") or []:
            ms = map_muscle(sm, name)
            if ms != prim_m and ms not in sec_ms:
                sec_ms.append(ms)
        video_url, video_fallbacks = make_mp4_urls(slug)
        cat = infer_category(n.get("type", ""), name, eq)
        level = n.get("level") or infer_level(name, eq, cat)
        mech = n.get("type") if n.get("type") in ("compound", "isolation") else infer_mechanic(name, eq, prim_m)

        exercises.append({
            "id": ex_id,
            "name": name,
            "force": None,
            "level": level,
            "mechanic": mech,
            "equipment": eq,
            "primaryMuscles": [prim_m],
            "secondaryMuscles": sec_ms,
            "instructions": n.get("cues") or ["Perform smooth controlled reps with strict form."],
            "category": cat,
            "images": [],
            "videoUrl": video_url,
            "videoFallbacks": video_fallbacks,
            "gifUrl": "",
            "gifFallbacks": [],
            "posterUrl": "",
            "mediaAttribution": "namnq/workout-free-videos (CC0 720p MP4)"
        })

    payload = {
        "source": "namnq/workout-free-videos (CC0 720p MP4) + omercotkd/exercises-gifs & hasaneyldrm/exercises-dataset (© Gym visual — https://gymvisual.com/) + yuhonas/free-exercise-db reference frames",
        "imageBaseUrls": [
            "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/",
            "https://ik.imagekit.io/yuhonas/"
        ],
        "equipmentGuides": EQUIPMENT_GUIDES,
        "exercises": exercises
    }

    json_path = DATA_DIR / "exercises.json"
    js_path = DATA_DIR / "exercises.js"
    json_path.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    js_path.write_text("window.EXERCISE_DB = " + json.dumps(payload, ensure_ascii=False) + ";\n", encoding="utf-8")

    mp4_count = sum(1 for e in exercises if e.get("videoUrl"))
    gif_count = sum(1 for e in exercises if e.get("gifUrl"))
    eq_counts = {}
    mus_counts = {}
    for e in exercises:
        eq_counts[e["equipment"]] = eq_counts.get(e["equipment"], 0) + 1
        for m in e["primaryMuscles"]:
            mus_counts[m] = mus_counts.get(m, 0) + 1

    print(f"Total exercises: {len(exercises)} | with MP4 video: {mp4_count} | with 360px GIF: {gif_count}")
    print("Equipment counts:", json.dumps(eq_counts, indent=2))
    print("Muscle counts:", json.dumps(mus_counts, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
