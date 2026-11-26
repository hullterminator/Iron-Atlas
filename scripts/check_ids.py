import json
import re
from pathlib import Path

root = Path(r"C:\Users\ramakant\.gemini\antigravity\scratch\gym-workout-guide")
data = json.loads((root / "data" / "exercises.json").read_text(encoding="utf-8"))
exs = {e["id"]: e for e in data["exercises"]}
sched = (root / "data" / "schedules.js").read_text(encoding="utf-8")
ids = sorted(set(re.findall(r'exerciseId:\s*"([^"]+)"', sched)))
missing = [i for i in ids if i not in exs]
print("Total schedule IDs:", len(ids))
print("Missing:", missing)
for m in missing:
    token = m.split("_")[0].lower()
    suggestions = [e["id"] for e in data["exercises"] if token in e["id"].lower()][:8]
    print(f"  Suggestions for {m}: {suggestions}")
print("Dumbbell deadlifts:", [e["id"] for e in data["exercises"] if "deadlift" in e["id"].lower() and "dumbbell" in e["id"].lower()])
print("Forearm exercises:", [e["id"] for e in data["exercises"] if "forearms" in e["primaryMuscles"]][:25])

