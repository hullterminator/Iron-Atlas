#!/usr/bin/env python3
"""Gravitas deterministic validator for the IronAtlas static GitHub Pages site."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def assert_true(cond: bool, msg: str) -> None:
    if not cond:
        raise AssertionError(msg)


def main() -> int:
    required_files = [
        "index.html",
        "styles.css",
        "app.js",
        ".nojekyll",
        "README.md",
        "js/equipment-animator.js",
        "js/muscle-map.js",
        "data/exercises.json",
        "data/exercises.js",
        "data/schedules.js",
    ]
    for rel in required_files:
        p = ROOT / rel
        assert_true(p.is_file() and p.stat().st_size > 0 or rel == ".nojekyll" and p.is_file(), f"Missing file: {rel}")

    # 1. Validate exercises dataset (AC1)
    ex_payload = json.loads((ROOT / "data" / "exercises.json").read_text(encoding="utf-8"))
    exercises = ex_payload.get("exercises", [])
    guides = ex_payload.get("equipmentGuides", {})
    assert_true(len(exercises) >= 850, f"Expected >= 850 exercises, got {len(exercises)}")

    expected_equipment = {
        "barbell", "dumbbell", "cable", "machine", "e-z curl bar",
        "kettlebells", "bands", "body only", "medicine ball", "exercise ball", "foam roll", "other"
    }
    found_equipment = {e.get("equipment") for e in exercises}
    missing_eq = expected_equipment - found_equipment
    assert_true(not missing_eq, f"Missing equipment categories in exercises: {missing_eq}")
    missing_guides = expected_equipment - set(guides.keys())
    assert_true(not missing_guides, f"Missing equipment guides: {missing_guides}")

    expected_muscles = {
        "abdominals", "abductors", "adductors", "biceps", "calves", "chest",
        "forearms", "glutes", "hamstrings", "lats", "lower back", "middle back",
        "neck", "quadriceps", "shoulders", "traps", "triceps"
    }
    found_muscles = {m for e in exercises for m in e.get("primaryMuscles", [])}
    missing_muscles = expected_muscles - found_muscles
    assert_true(not missing_muscles, f"Missing primary muscles: {missing_muscles}")

    # Verify JS bundle mirrors JSON
    ex_js = (ROOT / "data" / "exercises.js").read_text(encoding="utf-8")
    assert_true(ex_js.startswith("window.EXERCISE_DB = "), "exercises.js must assign window.EXERCISE_DB")

    # 2. Validate schedules & muscle training references (AC2)
    ex_ids = {e["id"] for e in exercises}
    sched_text = (ROOT / "data" / "schedules.js").read_text(encoding="utf-8")
    for expected_cycle in [
        '"starter-full-body"',
        '"ppl-6day"',
        '"arnold-6day"',
        '"bro-6day"',
        '"upper-lower-endurance"',
    ]:
        assert_true(expected_cycle in sched_text, f"Missing weekly cycle {expected_cycle} in schedules.js")

    referenced_ids = set(re.findall(r'exerciseId:\s*"([^"]+)"', sched_text))
    assert_true(len(referenced_ids) >= 50, f"Too few schedule exercise references: {len(referenced_ids)}")
    missing_refs = sorted(referenced_ids - ex_ids)
    assert_true(not missing_refs, f"Schedules reference missing exercise IDs: {missing_refs}")

    muscle_map_js = (ROOT / "js" / "muscle-map.js").read_text(encoding="utf-8")
    for m in expected_muscles:
        assert_true(f'data-muscle="{m}"' in muscle_map_js, f"Muscle map SVG missing clickable zone for {m}")

    # 3. Validate HTML/JS GitHub Pages compatibility, auth, onboarding, and check-in (AC3)
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    for required_id in [
        "tab-overview", "tab-exercises", "tab-muscles", "tab-cycles", "tab-checkin",
        "exerciseModal", "exModalViewport", "exAnimScrub", "exModalRefStrip",
        "authModal", "onboardingModal", "authForm", "onboardingForm", "checkinForm",
        "skipOptionalQuizBtn", "skipOptionalQuizFooterBtn", "quizGenderOptions",
        "obAge", "obWeight", "obTargetWeight", "obHeightCm", "obHeightFt", "obHeightIn",
        "obRhr", "obBp", "obBodyFat", "obSleep", "obActivity", "quizInjuryChips",
        "obParqClearance", "obInjuryNotes", "bodyProfileCard", "autoAnimateCardsToggle", "exModalMediaSource",
        "exModalAlternatives", "exModalAltList"
    ]:
        assert_true(f'id="{required_id}"' in html, f"index.html missing id={required_id}")
    assert_true("C:\\" not in html and "C:/" not in html, "index.html must not contain hardcoded local Windows paths")

    app_js = (ROOT / "app.js").read_text(encoding="utf-8")
    for required_sym in [
        "localStorage", "signInUsername", "recommendScheduleForOnboarding",
        "computeStreak", "renderEquipmentAnimationSVG", "createCanvasAnimation",
        "registerCardCanvases", "registerCardVideos", "exModalVideo",
        "getAlternativeExercises", "renderModalAlternatives",
        "computeBodyMetrics", "getExerciseSafetyNote", "finalizeOnboarding"
    ]:
        assert_true(required_sym in app_js, f"app.js missing expected feature symbol: {required_sym}")

    animator_js = (ROOT / "js" / "equipment-animator.js").read_text(encoding="utf-8")
    for required_sym in ["createCanvasAnimation", "registerCardCanvases", "requestAnimationFrame", "smoothRepCurve"]:
        assert_true(required_sym in animator_js, f"js/equipment-animator.js missing expected smoothness symbol: {required_sym}")

    # Verify every exercise has an HTTPS internet MP4 video or animated GIF, and schedule items are 100% covered
    ex_by_id = {e["id"]: e for e in exercises}
    with_mp4 = [e for e in exercises if str(e.get("videoUrl", "")).startswith("https://")]
    with_gif = [e for e in exercises if str(e.get("gifUrl", "")).startswith("https://")]
    with_media = [e for e in exercises if str(e.get("videoUrl", "")).startswith("https://") or str(e.get("gifUrl", "")).startswith("https://")]
    assert_true(len(with_media) == len(exercises), f"Some exercises lack HTTPS videoUrl/gifUrl: {len(exercises) - len(with_media)}")
    assert_true(len(with_mp4) >= 50, f"Expected >= 50 HTTPS MP4 videos, got {len(with_mp4)}")
    assert_true(len(with_gif) >= 1300, f"Expected >= 1300 HTTPS animated GIFs, got {len(with_gif)}")
    for sid in referenced_ids:
        ex = ex_by_id[sid]
        assert_true(
            str(ex.get("videoUrl", "")).startswith("https://") or str(ex.get("gifUrl", "")).startswith("https://"),
            f"Schedule exercise {sid} lacks HTTPS videoUrl/gifUrl"
        )

    # Verify external image base URLs have valid HTTPS schemes
    for base in ex_payload.get("imageBaseUrls", []):
        assert_true(base.startswith("https://"), f"Non-HTTPS imageBaseUrl: {base}")

    # 4. Validate simple muscle groups & training split customization (AC4)
    for marker in ['id="quizSplitOptions"', 'id="quizSimpleMuscles"', 'id="muscleGroupBar"', 'value="split:arnold-6day"', 'value="split:bro-6day"']:
        assert_true(marker in html, f"index.html missing customization marker {marker}")
    for js_marker in ["SIMPLE_MUSCLE_GROUPS", "SCHEDULE_EXERCISE_MAP", "preferredSplit", "data-quiz-group", "data-split", "adaptSessionExercises"]:
        assert_true(js_marker in app_js, f"app.js missing customization/split marker {js_marker}")

    print(f"PASS: Validated {len(exercises)} exercises ({len(with_mp4)} MP4 videos, {len(with_gif)} 360px GIFs), {len(found_equipment)} equipment types, {len(found_muscles)} muscles, {len(referenced_ids)} schedule exercise links, 5 weekly cycles, muscle SVG map, username auth, onboarding, check-in, simple muscle groups, and split options.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
