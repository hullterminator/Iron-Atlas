(function () {
  const STORAGE_KEY = "ironatlas_db_v1";
  const IMAGE_BASES = (window.EXERCISE_DB && window.EXERCISE_DB.imageBaseUrls) || [
    "https://ik.imagekit.io/yuhonas/",
    "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/"
  ];
  const EXERCISES = (window.EXERCISE_DB && window.EXERCISE_DB.exercises) || [];
  const EQUIPMENT_GUIDES = (window.EXERCISE_DB && window.EXERCISE_DB.equipmentGuides) || {};
  const SCHEDULES = window.WORKOUT_SCHEDULES || [];

  const EXERCISE_BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));
  const SCHEDULE_EXERCISE_MAP = new Map(
    SCHEDULES.map((s) => [
      s.id,
      new Set((s.days || []).flatMap((d) => (d.exercises || []).map((x) => x.exerciseId)))
    ])
  );
  const SCHEDULE_ID_SET = new Set(
    SCHEDULES.flatMap((s) => (s.days || []).flatMap((d) => (d.exercises || []).map((x) => x.exerciseId)))
  );
  const SIMPLE_MUSCLE_GROUPS = [
    {
      id: "back",
      label: "Back",
      muscles: ["lats", "middle back", "lower back", "traps"],
      heroMuscle: "lats",
      role: "Covers lats (width / V-taper), middle back & rhomboids (thickness & posture), lower back, and traps.",
      aestheticCue: "Pair wide-grip pulldowns or pull-ups (width) with seated cable or chest-supported rows (thickness) for 8-15 reps.",
      strengthCue: "Progress barbell rows, weighted pull-ups, and deadlifts at 5-8 reps with a braced neutral spine.",
      equipment: ["Barbell", "Cable", "Dumbbell", "Body Only"]
    },
    { id: "biceps", label: "Biceps", muscles: ["biceps"], heroMuscle: "biceps" },
    { id: "triceps", label: "Triceps", muscles: ["triceps"], heroMuscle: "triceps" },
    {
      id: "legs",
      label: "Legs",
      muscles: ["quadriceps", "hamstrings", "glutes", "calves", "adductors", "abductors"],
      heroMuscle: "quadriceps",
      role: "Covers quadriceps, hamstrings, glutes, calves, inner thighs (adductors), and outer hips (abductors).",
      aestheticCue: "Combine squat/leg-press patterns (quads), RDLs/leg curls (hamstrings), hip thrusts (glutes), and calf raises (10-20 reps).",
      strengthCue: "Anchor leg days with barbell squats and Romanian deadlifts at 4-8 heavy reps with 2-3 min rest.",
      equipment: ["Barbell", "Machine", "Dumbbell", "Kettlebells"]
    },
    { id: "abs", label: "Abs", muscles: ["abdominals"], heroMuscle: "abdominals" },
    { id: "chest", label: "Chest", muscles: ["chest"], heroMuscle: "chest" },
    { id: "shoulders", label: "Shoulders", muscles: ["shoulders"], heroMuscle: "shoulders" }
  ];
  const SIMPLE_GROUP_BY_ID = new Map(SIMPLE_MUSCLE_GROUPS.map((g) => [g.id, g]));
  const MUSCLE_TO_SIMPLE_GROUP = new Map();
  SIMPLE_MUSCLE_GROUPS.forEach((g) => {
    g.muscles.forEach((m) => MUSCLE_TO_SIMPLE_GROUP.set(m, g.id));
  });

  function expandMuscleTargetSet(filterVal) {
    if (!filterVal || filterVal === "all") return null;
    if (filterVal.startsWith("group:")) {
      const grp = SIMPLE_GROUP_BY_ID.get(filterVal.slice("group:".length));
      return grp ? new Set(grp.muscles) : null;
    }
    return new Set([filterVal]);
  }

  function getFocusDisplayItems(focusList) {
    const focusSet = new Set(focusList || []);
    const items = [];
    const covered = new Set();
    SIMPLE_MUSCLE_GROUPS.forEach((g) => {
      if (g.muscles.every((m) => focusSet.has(m))) {
        items.push({ type: "group", id: g.id, label: g.label });
        g.muscles.forEach((m) => covered.add(m));
      }
    });
    (focusList || []).forEach((m) => {
      if (!covered.has(m)) {
        items.push({ type: "muscle", id: m, label: m });
      }
    });
    return items;
  }
  const ALL_MUSCLES = [
    "chest", "shoulders", "biceps", "triceps", "forearms",
    "lats", "middle back", "lower back", "traps", "abdominals",
    "quadriceps", "hamstrings", "glutes", "calves", "adductors", "abductors", "neck"
  ];
  const ALL_EQUIPMENT = [
    "all", "barbell", "dumbbell", "cable", "machine", "e-z curl bar",
    "kettlebells", "bands", "body only", "other", "medicine ball", "exercise ball", "foam roll"
  ];
  const INJURY_OPTIONS = [
    { id: "none", label: "None / Healthy" },
    { id: "lower-back", label: "Lower Back / Disc" },
    { id: "knees", label: "Knees / ACL / Meniscus" },
    { id: "shoulders", label: "Shoulders / Rotator Cuff" },
    { id: "wrists", label: "Wrists / Carpal Tunnel" },
    { id: "neck", label: "Neck / Cervical Spine" },
    { id: "elbows", label: "Elbows / Tendonitis" },
    { id: "hips", label: "Hips / Groin" },
    { id: "ankles", label: "Ankles / Achilles" },
    { id: "post-accident", label: "Post-Accident / Surgery Rehab" },
    { id: "heart-bp", label: "Heart / BP / Dizziness (PAR-Q)" }
  ];

  const GOAL_PRESCRIPTIONS = {
    aesthetic: {
      label: "Aesthetic / Bodybuilding",
      sets: "3-4 sets",
      reps: "8-15 reps (10-20 on isolations)",
      rest: "60-90 sec",
      tempo: "Controlled 2s lower, 1s squeeze",
      detail: "Prioritize full range of motion, mind-muscle stretch, and progressive rep/load increases across compound and isolation gym equipment."
    },
    strength: {
      label: "Strength Build",
      sets: "3-5 sets",
      reps: "3-6 reps (6-10 on accessories)",
      rest: "2-3 min",
      tempo: "Explosive concentric, braced eccentric",
      detail: "Focus on barbell & heavy free-weight compounds (Bench, Squat, Deadlift, Row, Overhead Press) with full recovery between sets."
    },
    starter: {
      label: "Starting Up / Full Body",
      sets: "2-3 sets",
      reps: "10-12 reps",
      rest: "60-90 sec",
      tempo: "Smooth 2s up / 2s down",
      detail: "Master basic movement patterns 3 days/week on forgiving dumbbells, cables, and machines before advancing to 6-day splits."
    },
    athletic: {
      label: "Athletic & Endurance Hybrid",
      sets: "3 sets",
      reps: "6-12 reps + Zone 2 Cardio",
      rest: "60-120 sec",
      tempo: "Crisp & balanced",
      detail: "Pair Upper/Lower resistance days with 30-60 min steady-state cardio at 60-70% max heart rate."
    },
    "fat-loss": {
      label: "Fat Loss & Lean Tone",
      sets: "3 sets",
      reps: "10-15 reps",
      rest: "45-60 sec",
      tempo: "Steady metabolic pace",
      detail: "Keep rest intervals tight, favor multi-joint exercises, and stack daily step/cardio check-ins."
    }
  };

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function shiftISO(baseIso, deltaDays) {
    const [y, m, d] = baseIso.split("-").map(Number);
    const dt = new Date(y, m - 1, d + deltaDays);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function defaultOnboarding() {
    return {
      goal: "starter",
      level: "beginner",
      days: "3",
      preferredSplit: "auto",
      equipmentAccess: "full-gym",
      focusMuscles: [
        "chest",
        "lats", "middle back", "lower back", "traps",
        "quadriceps", "hamstrings", "glutes", "calves", "adductors", "abductors"
      ],
      gender: "",
      age: "",
      heightUnit: "cm",
      heightCm: "",
      heightFt: "",
      heightIn: "",
      weightUnit: "kg",
      weight: "",
      targetWeight: "",
      restingHr: "",
      bloodPressure: "",
      bodyFat: "",
      sleepHours: "",
      activityLevel: "",
      injuries: [],
      parqClearance: "none",
      injuryNotes: "",
      optionalSkipped: false
    };
  }

  function createProfile(username) {
    return {
      username,
      createdAt: new Date().toISOString(),
      onboardingCompleted: false,
      onboarding: defaultOnboarding(),
      activeScheduleId: "starter-full-body",
      bookmarks: [],
      checkins: {}
    };
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && parsed.users) {
          return parsed;
        }
      }
    } catch (_) {}
    return {
      currentUser: null,
      theme: "dark",
      users: {}
    };
  }

  function saveDB() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.db));
    } catch (_) {}
  }

  const state = {
    db: loadDB(),
    activeTab: "overview",
    equipmentFilter: "all",
    muscleFilter: "all",
    goalFilter: "all",
    levelFilter: "all",
    searchQuery: "",
    bookmarksOnly: false,
    autoAnimateCards: true,
    pageLimit: 24,
    selectedMuscle: "lats",
    selectedMuscleGroup: "back",
    muscleEquipFilter: "all",
    selectedCycleId: "starter-full-body",
    modalExercise: null,
    modalAnimPlaying: true,
    modalAnimMode: "video", // "video" | "gif" | "photos"
    modalCycle: 0,
    modalSpeed: 1,
    modalCanvasCtrl: null,
    modalVideoEl: null,
    cardVideoObserver: null,
    quizDraft: defaultOnboarding()
  };

  function getActiveUser() {
    const name = state.db.currentUser;
    if (name && state.db.users[name]) return state.db.users[name];
    return null;
  }

  function getActiveOnboarding() {
    const user = getActiveUser();
    return { ...defaultOnboarding(), ...((user && user.onboarding) || {}) };
  }

  function getActiveSchedule() {
    const user = getActiveUser();
    const id = (user && user.activeScheduleId) || "starter-full-body";
    return SCHEDULES.find((s) => s.id === id) || SCHEDULES[0];
  }

  function recommendScheduleForOnboarding(ob) {
    if (ob.preferredSplit && ob.preferredSplit !== "auto" && SCHEDULES.some((s) => s.id === ob.preferredSplit)) {
      return ob.preferredSplit;
    }
    if (ob.goal === "starter" || ob.level === "beginner" || ob.days === "3") {
      return "starter-full-body";
    }
    if (ob.goal === "athletic" || ob.days === "4-5") {
      return "upper-lower-endurance";
    }
    if (ob.goal === "strength") {
      return "ppl-6day";
    }
    if (ob.goal === "aesthetic" && ob.days === "6") {
      return "arnold-6day";
    }
    return "ppl-6day";
  }

  function allowedEquipmentsForAccess(access) {
    if (access === "dumbbells-bench") return new Set(["dumbbell", "body only", "other"]);
    if (access === "kettlebell-bands") return new Set(["kettlebells", "bands", "body only", "other"]);
    if (access === "bodyweight") return new Set(["body only"]);
    return null; // full-gym -> all
  }

  function matchesGoalFilter(ex, goal) {
    if (!goal || goal === "all") return true;
    if (goal.startsWith("split:")) {
      const idSet = SCHEDULE_EXERCISE_MAP.get(goal.slice("split:".length));
      return Boolean(idSet && idSet.has(ex.id));
    }
    if (goal === "strength") {
      return ex.mechanic === "compound" || ["barbell", "kettlebells"].includes(ex.equipment) || ex.category === "powerlifting" || ex.category === "olympic weightlifting";
    }
    if (goal === "aesthetic") {
      return ex.mechanic === "isolation" || ["dumbbell", "cable", "machine", "e-z curl bar"].includes(ex.equipment) || ex.category === "strength";
    }
    if (goal === "starter") {
      return ex.level === "beginner";
    }
    if (goal === "cardio") {
      return ex.category === "cardio" || ex.category === "plyometrics" || ex.category === "stretching";
    }
    return true;
  }

  const INJURY_RULES = {
    "lower-back": {
      muscles: ["lower back", "hamstrings"],
      keywords: ["deadlift", "good morning", "barbell row", "bent over", "hyperextension", "sit-up", "back squat"],
      caution: "Lower-back sensitivity: brace gently without rounding lumbar spine, or use supported machines."
    },
    knees: {
      muscles: ["quadriceps"],
      keywords: ["squat", "lunge", "leg extension", "step-up", "jump", "plyo", "sissy"],
      caution: "Knee injury caution: avoid painful deep knee flexion under heavy loads and favor hip-hinge options."
    },
    shoulders: {
      muscles: ["shoulders", "chest"],
      keywords: ["overhead press", "military", "arnold", "upright row", "behind the neck", "dip", "fly", "pullover"],
      caution: "Shoulder caution: keep elbows tucked ~30-45 deg and skip behind-neck or painful overhead angles."
    },
    wrists: {
      muscles: ["forearms"],
      keywords: ["wrist", "push-up", "pushup", "front squat", "skullcrusher", "preacher", "barbell curl"],
      caution: "Wrist sensitivity: favor neutral-grip dumbbells or EZ-bar over rigid straight bars."
    },
    neck: {
      muscles: ["neck", "traps"],
      keywords: ["neck", "behind the neck", "shrug", "bridges"],
      caution: "Neck caution: avoid loaded cervical flexion/extension or behind-neck bar paths."
    },
    elbows: {
      muscles: ["triceps", "biceps"],
      keywords: ["skullcrusher", "french press", "tricep extension", "preacher"],
      caution: "Elbow caution: warm up thoroughly and swap locked overhead extensions for smooth cables."
    },
    hips: {
      muscles: ["glutes", "abductors", "adductors"],
      keywords: ["squat", "lunge", "adductor", "abductor", "hip thrust", "sumo", "split"],
      caution: "Hip caution: control stance width and stay above any pinching hip depth."
    },
    ankles: {
      muscles: ["calves"],
      keywords: ["calf", "ankle", "jump", "lunge", "running", "sprint"],
      caution: "Ankle/foot caution: choose seated/cycling options instead of jumping or sprinting."
    },
    "post-accident": {
      muscles: [],
      keywords: ["plyo", "jump", "snatch", "clean", "jerk", "max"],
      caution: "Post-accident rehab: start with guided machines or cables at moderate RPE before ballistic lifts."
    },
    "heart-bp": {
      muscles: [],
      keywords: ["deadlift", "squat", "leg press", "burpee", "sprint", "clean", "snatch"],
      caution: "Cardio/BP precaution: exhale smoothly through sticking points (no Valsalva breath-hold)."
    }
  };

  function computeBodyMetrics(ob) {
    if (!ob) return null;
    const hCmRaw = ob.heightUnit === "ft-in"
      ? ((Number(ob.heightFt) || 0) * 12 + (Number(ob.heightIn) || 0)) * 2.54
      : Number(ob.heightCm) || 0;
    const heightCm = hCmRaw >= 80 && hCmRaw <= 260 ? hCmRaw : 0;

    const wRaw = Number(ob.weight) || 0;
    const weightKg = wRaw >= 20 ? (ob.weightUnit === "lbs" ? wRaw * 0.453592 : wRaw) : 0;
    const age = Number(ob.age) || 0;

    let bmi = null;
    let bmiBand = "";
    if (heightCm > 0 && weightKg > 0) {
      bmi = weightKg / Math.pow(heightCm / 100, 2);
      bmiBand = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy" : bmi < 30 ? "Overweight" : "Elevated";
    }

    let bmr = null;
    let maintenanceKcal = null;
    if (heightCm > 0 && weightKg > 0 && age >= 13 && age <= 100) {
      const genderOffset = ob.gender === "male" ? 5 : ob.gender === "female" ? -161 : -78;
      bmr = Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + genderOffset);
      const multMap = { sedentary: 1.2, light: 1.375, moderate: 1.55, "very-active": 1.725 };
      const mult = multMap[ob.activityLevel] || 1.45;
      maintenanceKcal = Math.round(bmr * mult);
    }

    const activeInjuries = (ob.injuries || []).filter((x) => x && x !== "none");
    const hasAnyVitals = Boolean(
      ob.gender || age || heightCm || weightKg || ob.targetWeight || ob.restingHr || ob.bloodPressure || ob.bodyFat || ob.sleepHours || ob.activityLevel
    );

    return { heightCm, weightKg, age, bmi, bmiBand, bmr, maintenanceKcal, activeInjuries, hasAnyVitals };
  }

  function getExerciseSafetyNote(ex, ob) {
    if (!ex || !ob) return null;
    const injuries = (ob.injuries || []).filter((x) => x && x !== "none");
    if (!injuries.length && (!ob.parqClearance || ob.parqClearance === "none")) return null;

    const hay = `${ex.name || ""} ${(ex.instructions || []).join(" ")}`.toLowerCase();
    const muscles = new Set([...(ex.primaryMuscles || []), ...(ex.secondaryMuscles || [])]);
    const notes = [];

    injuries.forEach((inj) => {
      const rule = INJURY_RULES[inj];
      if (!rule) return;
      const mHit = rule.muscles.some((m) => muscles.has(m));
      const kHit = rule.keywords.some((kw) => hay.includes(kw));
      const catHit = inj === "post-accident" && ["plyometrics", "olympic weightlifting"].includes(ex.category);
      if (mHit || kHit || catHit) notes.push(rule.caution);
    });

    if (!notes.length && ob.parqClearance && ob.parqClearance !== "none" && ex.mechanic === "compound" && ex.level === "expert") {
      notes.push("Modified medical/PAR-Q readiness: reduce peak load, control tempo, and stop before dizziness.");
    }
    return notes.length ? notes[0] : null;
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add("hidden"), 3000);
  }

  function buildImageSrc(relPath, baseIndex) {
    const base = IMAGE_BASES[baseIndex] || IMAGE_BASES[0];
    return base + relPath;
  }

  function attachFrameFallback(img, onAllFailed) {
    img.addEventListener("error", () => {
      const nextBase = Number(img.dataset.baseIdx || "0") + 1;
      const rel = img.dataset.rel;
      if (rel && nextBase < IMAGE_BASES.length) {
        img.dataset.baseIdx = String(nextBase);
        img.src = buildImageSrc(rel, nextBase);
      } else if (onAllFailed) {
        onAllFailed(img);
      }
    });
  }

  function renderOfflineMediaFallback(host, ex) {
    if (!host || !ex || !window.EquipmentAnimator) return;
    host.innerHTML = `<div class="svg-fallback">${window.EquipmentAnimator.renderEquipmentAnimationSVG(ex)}</div><span class="ex-anim-pill"><span class="ex-anim-dot"></span>Offline Guide</span>`;
    if (typeof window.EquipmentAnimator.registerCardCanvases === "function") {
      window.EquipmentAnimator.registerCardCanvases(host, (id) => EXERCISE_BY_ID.get(id));
    }
  }

  function attachGifFallback(img, ex, onAllFailed) {
    if (!img || !ex) return;
    const list = (ex.gifFallbacks && ex.gifFallbacks.length) ? ex.gifFallbacks : (ex.gifUrl ? [ex.gifUrl] : []);
    img.addEventListener("error", () => {
      const nextIdx = Number(img.dataset.gifIdx || "0") + 1;
      if (nextIdx < list.length) {
        img.dataset.gifIdx = String(nextIdx);
        img.src = list[nextIdx];
      } else if (ex.posterUrl && img.dataset.usedPoster !== "1") {
        img.dataset.usedPoster = "1";
        img.src = ex.posterUrl;
      } else if (onAllFailed) {
        onAllFailed(img);
      } else {
        renderOfflineMediaFallback(img.parentElement && img.parentElement.parentElement, ex);
      }
    });
  }

  function attachVideoFallback(video, ex, onAllFailed) {
    if (!video || !ex) return;
    const list = (ex.videoFallbacks && ex.videoFallbacks.length) ? ex.videoFallbacks : (ex.videoUrl ? [ex.videoUrl] : []);
    const handleErr = () => {
      const nextIdx = Number(video.dataset.vidIdx || "0") + 1;
      if (nextIdx < list.length) {
        video.dataset.vidIdx = String(nextIdx);
        video.src = list[nextIdx];
        video.load();
        if (video.dataset.inView === "1") {
          video.play().catch(() => {});
        }
      } else if (onAllFailed) {
        onAllFailed(video);
      } else if (ex.gifUrl && video.parentElement) {
        const mediaWrap = video.parentElement.parentElement;
        if (mediaWrap) {
          mediaWrap.innerHTML = `
            <div class="ex-gif-stage">
              <img class="card-gif" src="${escapeHtml(ex.gifUrl)}" alt="${escapeHtml(ex.name)} motion" loading="lazy" data-gif-idx="0" data-ex-id="${escapeHtml(ex.id)}" />
            </div>
            <span class="ex-anim-pill"><span class="ex-anim-dot"></span>3D Motion</span>`;
          const gifImg = mediaWrap.querySelector("img.card-gif");
          attachGifFallback(gifImg, ex);
        }
      }
    };
    video.addEventListener("error", handleErr);
  }

  function registerCardVideos(rootEl) {
    if (!rootEl) return;
    const videos = Array.from(rootEl.querySelectorAll("video[data-card-video]"));
    if (!videos.length) return;
    if (typeof IntersectionObserver !== "function") {
      videos.forEach((v) => v.play().catch(() => {}));
      return;
    }
    if (!state.cardVideoObserver) {
      state.cardVideoObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const vid = entry.target;
          if (entry.isIntersecting) {
            vid.dataset.inView = "1";
            vid.play().catch(() => {});
          } else {
            vid.dataset.inView = "0";
            if (!vid.paused) vid.pause();
          }
        });
      }, { rootMargin: "140px" });
    }
    videos.forEach((v) => {
      state.cardVideoObserver.observe(v);
    });
  }

  function attachCardImageHandlers(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll("video[data-card-video]").forEach((vid) => {
      const ex = EXERCISE_BY_ID.get(vid.dataset.cardVideo);
      if (ex) attachVideoFallback(vid, ex);
    });
    registerCardVideos(rootEl);

    rootEl.querySelectorAll("img[data-ex-id]").forEach((img) => {
      const ex = EXERCISE_BY_ID.get(img.dataset.exId);
      if (img.classList.contains("card-gif") && ex) {
        attachGifFallback(img, ex);
      } else if (img.dataset.rel) {
        attachFrameFallback(img, () => {
          const host = img.parentElement;
          if (ex && ex.gifUrl && host) {
            host.innerHTML = `<div class="ex-gif-stage"><img class="card-gif" src="${escapeHtml(ex.gifUrl)}" alt="${escapeHtml(ex.name)}" loading="lazy" data-gif-idx="0" data-ex-id="${escapeHtml(ex.id)}" /></div><span class="ex-anim-pill"><span class="ex-anim-dot"></span>3D Motion</span>`;
            attachGifFallback(host.querySelector("img.card-gif"), ex);
          } else {
            renderOfflineMediaFallback(host, ex);
          }
        });
      }
    });
  }

  function renderExerciseCardHTML(ex, user) {
    const hasImgs = ex.images && ex.images.length > 0;
    const hasVideo = Boolean(ex.videoUrl);
    const hasGif = Boolean(ex.gifUrl);
    const img0 = hasImgs ? ex.images[0] : "";
    const img1 = hasImgs ? (ex.images[1] || ex.images[0]) : "";
    const poster = ex.posterUrl || (img0 ? buildImageSrc(img0, 0) : "");
    const isBookmarked = user && user.bookmarks && user.bookmarks.includes(ex.id);
    const prim = (ex.primaryMuscles || []).join(", ") || "full body";
    const snippet = (ex.instructions && ex.instructions[0]) || "Click to watch exercise video demonstration and equipment setup.";
    const ob = getActiveOnboarding();
    const safetyNote = getExerciseSafetyNote(ex, ob);

    let mediaHtml;
    if (state.autoAnimateCards && hasVideo) {
      mediaHtml = `
        <div class="ex-video-stage">
          <video class="card-video" src="${escapeHtml(ex.videoUrl)}" data-card-video="${escapeHtml(ex.id)}" data-vid-idx="0" loop muted playsinline preload="metadata" ${poster ? `poster="${escapeHtml(poster)}"` : ""}></video>
        </div>
        <span class="ex-anim-pill"><span class="ex-anim-dot"></span>HD Video</span>`;
    } else if (state.autoAnimateCards && hasGif) {
      mediaHtml = `
        <div class="ex-gif-stage">
          <img class="card-gif" src="${escapeHtml(ex.gifUrl)}" alt="${escapeHtml(ex.name)} demonstration" loading="lazy" data-gif-idx="0" data-ex-id="${escapeHtml(ex.id)}" />
        </div>
        <span class="ex-anim-pill"><span class="ex-anim-dot"></span>3D Motion</span>`;
    } else if (poster && (!hasImgs || img1 === img0)) {
      mediaHtml = `
        <div class="ex-gif-stage">
          <img class="card-gif" src="${escapeHtml(poster)}" alt="${escapeHtml(ex.name)}" loading="lazy" data-ex-id="${escapeHtml(ex.id)}" />
        </div>
        <span class="ex-anim-pill"><span class="ex-anim-dot"></span>Thumbnail</span>`;
    } else if (hasImgs && img1 !== img0) {
      mediaHtml = `
        <div class="ex-split-photos">
          <div class="ex-split-frame">
            <img src="${escapeHtml(buildImageSrc(img0, 0))}" alt="${escapeHtml(ex.name)} start" loading="lazy" data-ex-id="${escapeHtml(ex.id)}" data-rel="${escapeHtml(img0)}" data-base-idx="0" />
            <span class="ex-frame-tag">START</span>
          </div>
          <div class="ex-split-frame">
            <img src="${escapeHtml(buildImageSrc(img1, 0))}" alt="${escapeHtml(ex.name)} peak" loading="lazy" data-ex-id="${escapeHtml(ex.id)}" data-rel="${escapeHtml(img1)}" data-base-idx="0" />
            <span class="ex-frame-tag">PEAK</span>
          </div>
        </div>
        <span class="ex-anim-pill"><span class="ex-anim-dot"></span>Reference Photos</span>`;
    } else if (hasGif) {
      mediaHtml = `
        <div class="ex-gif-stage">
          <img class="card-gif" src="${escapeHtml(ex.gifUrl)}" alt="${escapeHtml(ex.name)}" loading="lazy" data-gif-idx="0" data-ex-id="${escapeHtml(ex.id)}" />
        </div>
        <span class="ex-anim-pill"><span class="ex-anim-dot"></span>3D Motion</span>`;
    } else {
      mediaHtml = `<canvas class="card-anim-canvas" data-card-canvas="${escapeHtml(ex.id)}" aria-label="Exercise preview"></canvas>`;
    }

    return `
      <article class="ex-card" data-ex-card="${escapeHtml(ex.id)}">
        <div class="ex-media" data-open-ex="${escapeHtml(ex.id)}">${mediaHtml}</div>
        <div class="ex-body">
          <h3 class="ex-title">${escapeHtml(ex.name)}</h3>
          <div class="ex-meta">
            <span class="badge badge-cyan">${escapeHtml(ex.equipment || "other")}</span>
            <span class="badge badge-red">${escapeHtml(prim)}</span>
            <span class="badge">${escapeHtml(ex.level || "beginner")}</span>
            ${safetyNote ? `<span class="badge badge-amber" title="${escapeHtml(safetyNote)}">Joint Caution</span>` : ""}
          </div>
          <p class="ex-snippet">${escapeHtml(snippet)}</p>
          <div class="ex-actions">
            <button type="button" class="btn btn-sm btn-primary" data-open-ex="${escapeHtml(ex.id)}" style="flex:1;">${hasVideo ? "Watch Video" : "View Motion"}</button>
            <button type="button" class="btn btn-sm" data-bookmark-ex="${escapeHtml(ex.id)}" title="Bookmark">${isBookmarked ? "Saved" : "Save"}</button>
          </div>
        </div>
      </article>`;
  }

  function startCardAnimationLoop() {
    registerCardVideos(document);
  }

  /* ---------- Navigation & Theme ---------- */
  function switchTab(tabId) {
    state.activeTab = tabId;
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabId);
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("hidden", panel.id !== `tab-${tabId}`);
    });
    if (tabId === "exercises") renderExercisesSection();
    if (tabId === "muscles") renderMuscleSection();
    if (tabId === "cycles") renderCyclesSection();
    if (tabId === "checkin") renderCheckinSection();
    if (tabId === "overview") renderOverviewSection();
  }

  function applyTheme() {
    const isLight = state.db.theme === "light";
    document.body.classList.toggle("theme-light", isLight);
    const btn = document.getElementById("themeToggleBtn");
    if (btn) btn.textContent = isLight ? "Dark Mode" : "Light Mode";
  }

  /* ---------- Header & Overview ---------- */
  function computeStreak(user) {
    if (!user || !user.checkins) return 0;
    const keys = Object.keys(user.checkins);
    if (!keys.length) return 0;
    const today = todayISO();
    let cursor = user.checkins[today] ? today : shiftISO(today, -1);
    let streak = 0;
    while (user.checkins[cursor]) {
      streak += 1;
      cursor = shiftISO(cursor, -1);
    }
    return streak;
  }

  function getScheduleDayForToday(schedule) {
    if (!schedule || !schedule.days.length) return null;
    const jsDay = new Date().getDay(); // 0=Sun, 1=Mon...
    const idx = jsDay === 0 ? Math.min(6, schedule.days.length - 1) : Math.min(jsDay - 1, schedule.days.length - 1);
    return schedule.days[idx];
  }

  function renderHeader() {
    const user = getActiveUser();
    const avatar = document.getElementById("headerAvatar");
    const label = document.getElementById("headerUsername");
    if (user) {
      avatar.textContent = user.username.slice(0, 2).toUpperCase();
      label.textContent = `@${user.username}`;
    } else {
      avatar.textContent = "?";
      label.textContent = "Sign In (Username)";
    }
  }

  function renderOverviewSection() {
    renderHeader();
    const user = getActiveUser();
    const ob = getActiveOnboarding();
    const sched = getActiveSchedule();
    const presc = GOAL_PRESCRIPTIONS[ob.goal] || GOAL_PRESCRIPTIONS.starter;
    const today = todayISO();
    const streak = computeStreak(user);

    document.getElementById("heroGoalBadge").textContent = `Goal: ${presc.label}`;
    document.getElementById("heroLevelBadge").textContent = `Level: ${ob.level}`;
    document.getElementById("heroEquipBadge").textContent = `Equipment: ${ob.equipmentAccess.replace("-", " ")}`;
    document.getElementById("heroGreeting").textContent = user
      ? `Welcome back, @${user.username}`
      : "Welcome to IronAtlas";
    document.getElementById("heroSubtitle").textContent = user
      ? `Active cycle: ${sched.name}. Your plan is tailored for ${presc.label} (${ob.days} days/week).`
      : "Sign in with a username only to save your own preferences, tailored weekly workout plan, and daily check-in streak.";

    document.getElementById("kpiStreak").textContent = `${streak} day${streak === 1 ? "" : "s"}`;
    document.getElementById("kpiTodayStatus").textContent = user && user.checkins && user.checkins[today] ? "Checked In" : "Pending";
    document.getElementById("kpiActiveCycle").textContent = sched.shortName || sched.name;
    document.getElementById("kpiBookmarks").textContent = String(user && user.bookmarks ? user.bookmarks.length : 0);

    const todayPlan = getScheduleDayForToday(sched);
    document.getElementById("todayCycleDayLabel").textContent = todayPlan ? todayPlan.day : "Day 1";
    document.getElementById("todayCycleFocus").textContent = todayPlan
      ? `${todayPlan.focus} — ${todayPlan.target}`
      : "Rest & Recovery";

    const previewEl = document.getElementById("todaySessionPreview");
    if (todayPlan && todayPlan.exercises.length) {
      const tailoredToday = adaptSessionExercises(todayPlan.exercises, ob);
      previewEl.innerHTML = tailoredToday.map((item) => `
        <div class="checklist-item">
          <div>
            <strong style="font-size:0.86rem;">${escapeHtml(item.name)}</strong>
            ${item.adaptedFrom ? `<span class="badge badge-green" style="margin-left:0.35rem;">Adapted</span>` : ""}
            <div style="font-size:0.76rem;color:var(--text-muted);">${escapeHtml(item.sets)} • Rest ${escapeHtml(item.rest)} • ${escapeHtml(item.equipment)}${item.adaptedFrom ? ` (replaces ${escapeHtml(item.adaptedFrom)})` : ""}</div>
          </div>
          <button type="button" class="btn btn-sm btn-cyan" data-open-ex="${escapeHtml(item.exerciseId)}">Watch</button>
        </div>`).join("");
    } else {
      previewEl.innerHTML = `<p style="margin:0;color:var(--text-muted);font-size:0.86rem;">Today is a systemic recovery / mobility day in your active cycle. You can still log a rest check-in or train a specific muscle!</p>`;
    }

    document.getElementById("prescriptionGoalTag").textContent = presc.label;
    document.getElementById("prescriptionSummary").innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;margin-bottom:0.65rem;">
        <div><strong>Sets:</strong> ${escapeHtml(presc.sets)}</div>
        <div><strong>Reps:</strong> ${escapeHtml(presc.reps)}</div>
        <div><strong>Rest:</strong> ${escapeHtml(presc.rest)}</div>
        <div><strong>Tempo:</strong> ${escapeHtml(presc.tempo)}</div>
      </div>
      <p style="margin:0;">${escapeHtml(presc.detail)}</p>
    `;

    const focusWrap = document.getElementById("focusMuscleBadges");
    const focusList = ob.focusMuscles && ob.focusMuscles.length
      ? ob.focusMuscles
      : ["chest", "lats", "middle back", "lower back", "traps", "quadriceps", "hamstrings", "glutes", "calves"];
    const displayChips = getFocusDisplayItems(focusList);
    focusWrap.innerHTML = displayChips.map((item) => item.type === "group"
      ? `<button type="button" class="chip muscle-chip active" data-jump-muscle-group="${escapeHtml(item.id)}">${escapeHtml(item.label)}</button>`
      : `<button type="button" class="chip muscle-chip active" data-jump-muscle="${escapeHtml(item.id)}">${escapeHtml(item.label)}</button>`
    ).join("");

    renderBodyProfileCard(ob, user);

    const viewAllBtn = document.getElementById("viewAllRecommendedBtn");
    if (viewAllBtn) viewAllBtn.textContent = `Explore All ${EXERCISES.length.toLocaleString()} Exercises \u2192`;

    // Recommended exercises balanced across every selected muscle group + active split + goal + equipment access + safety
    const allowedEq = allowedEquipmentsForAccess(ob.equipmentAccess);
    const focusSet = new Set(focusList);
    const activeSplitSet = (sched && SCHEDULE_EXERCISE_MAP.get(sched.id)) || SCHEDULE_ID_SET;
    const scoredList = EXERCISES.filter((ex) => !allowedEq || allowedEq.has(ex.equipment))
      .map((ex) => {
        let score = 0;
        if ((ex.primaryMuscles || []).some((m) => focusSet.has(m))) score += 6;
        if ((ex.secondaryMuscles || []).some((m) => focusSet.has(m))) score += 2;
        if (activeSplitSet.has(ex.id)) score += 4;
        if (matchesGoalFilter(ex, ob.goal)) score += 3;
        if (ob.level === "beginner" && ex.level === "beginner") score += 2;
        if (ex.videoUrl) score += 4;
        if (SCHEDULE_ID_SET.has(ex.id)) score += 2;
        if (ex.gifUrl) score += 1;
        if (getExerciseSafetyNote(ex, ob)) score -= 8;
        return { ex, score };
      })
      .sort((a, b) => b.score - a.score);

    const buckets = [];
    const seenBucketKeys = new Set();
    displayChips.forEach((chip) => {
      if (chip.type === "group") {
        const grp = SIMPLE_GROUP_BY_ID.get(chip.id);
        if (grp && !seenBucketKeys.has(`g:${grp.id}`)) {
          seenBucketKeys.add(`g:${grp.id}`);
          buckets.push(new Set(grp.muscles));
        }
      } else if (!seenBucketKeys.has(`m:${chip.id}`)) {
        seenBucketKeys.add(`m:${chip.id}`);
        buckets.push(new Set([chip.id]));
      }
    });

    const picked = [];
    const pickedIds = new Set();
    let progress = true;
    while (picked.length < 8 && buckets.length && progress) {
      progress = false;
      for (let i = 0; i < buckets.length && picked.length < 8; i += 1) {
        const bSet = buckets[i];
        const found = scoredList.find(
          (item) => !pickedIds.has(item.ex.id) && (item.ex.primaryMuscles || []).some((m) => bSet.has(m))
        );
        if (found) {
          picked.push(found.ex);
          pickedIds.add(found.ex.id);
          progress = true;
        }
      }
    }
    for (let i = 0; i < scoredList.length && picked.length < 8; i += 1) {
      if (!pickedIds.has(scoredList[i].ex.id)) {
        picked.push(scoredList[i].ex);
        pickedIds.add(scoredList[i].ex.id);
      }
    }

    const recGrid = document.getElementById("recommendedGrid");
    recGrid.innerHTML = picked.map((ex) => renderExerciseCardHTML(ex, user)).join("");
    attachCardImageHandlers(recGrid);
  }

  function renderBodyProfileCard(ob, user) {
    const host = document.getElementById("bodyProfileCard");
    if (!host) return;
    const m = computeBodyMetrics(ob);
    const injLabels = (m.activeInjuries || []).map((id) => {
      const found = INJURY_OPTIONS.find((x) => x.id === id);
      return found ? found.label : id;
    });

    if (!m.hasAnyVitals && !injLabels.length && (!ob.parqClearance || ob.parqClearance === "none") && !ob.injuryNotes) {
      host.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <div>
            <strong style="font-size:0.98rem;">Body Vitals &amp; Injury Safety Profile</strong>
            <p style="margin:0.2rem 0 0;font-size:0.82rem;color:var(--text-muted);">
              ${ob.optionalSkipped ? "Optional vitals & injury screening skipped — zero pressure." : "Optional metrics not entered yet."} Add sex, age, height, weight, vitals, or injury/accident notes anytime for BMI, calorie estimates &amp; joint-safe filtering.
            </p>
          </div>
          <button type="button" class="btn btn-sm btn-cyan" id="editVitalsFromCardBtn">Add Vitals &amp; Safety Info (Optional)</button>
        </div>`;
      return;
    }

    const pills = [];
    if (ob.gender && ob.gender !== "prefer-not-to-say") pills.push(`Sex: ${ob.gender}`);
    if (m.age) pills.push(`Age: ${m.age}`);
    if (ob.heightUnit === "ft-in" && (ob.heightFt || ob.heightIn)) {
      pills.push(`Height: ${ob.heightFt || 0}'${ob.heightIn || 0}" (${Math.round(m.heightCm)} cm)`);
    } else if (m.heightCm) {
      pills.push(`Height: ${Math.round(m.heightCm)} cm`);
    }
    if (ob.weight) pills.push(`Weight: ${ob.weight} ${ob.weightUnit || "kg"}`);
    if (ob.targetWeight) pills.push(`Target: ${ob.targetWeight} ${ob.weightUnit || "kg"}`);
    if (m.bmi) pills.push(`BMI: ${m.bmi.toFixed(1)} (${m.bmiBand})`);
    if (m.maintenanceKcal) pills.push(`Est. Daily Burn: ~${m.maintenanceKcal} kcal/day`);
    if (ob.restingHr) pills.push(`Resting HR: ${ob.restingHr} bpm`);
    if (ob.bloodPressure) pills.push(`BP: ${ob.bloodPressure}`);
    if (ob.bodyFat) pills.push(`Body Fat: ${ob.bodyFat}%`);
    if (ob.sleepHours) pills.push(`Sleep: ${ob.sleepHours}h`);
    if (user && ob.activityLevel) pills.push(`Activity: ${ob.activityLevel}`);

    host.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.55rem;">
        <div>
          <strong style="font-size:0.98rem;">Personal Body Vitals &amp; Joint Safety</strong>
          <span style="font-size:0.74rem;color:var(--text-muted);margin-left:0.5rem;">Wellness estimates only — not medical advice</span>
        </div>
        <button type="button" class="btn btn-sm" id="editVitalsFromCardBtn">Update Vitals / Injuries</button>
      </div>
      ${pills.length ? `<div style="display:flex;flex-wrap:wrap;gap:0.4rem;">${pills.map((p) => `<span class="badge badge-cyan">${escapeHtml(p)}</span>`).join("")}</div>` : ""}
      ${(injLabels.length || (ob.parqClearance && ob.parqClearance !== "none") || ob.injuryNotes) ? `
        <div class="safety-alert-box">
          <strong>Active Joint / Medical Precautions:</strong>
          ${injLabels.length ? injLabels.map((l) => escapeHtml(l)).join(", ") : "PAR-Q Modified Readiness"}
          ${ob.injuryNotes ? ` — <em>"${escapeHtml(ob.injuryNotes)}"</em>` : ""}
          <div style="margin-top:0.2rem;opacity:0.9;">Recommended exercises automatically deprioritize aggravating movements and highlight Joint Caution warnings.</div>
        </div>` : ""}`;
  }

  /* ---------- Exercises & Equipment Section ---------- */
  function renderEquipmentChipBar() {
    const counts = { all: EXERCISES.length };
    EXERCISES.forEach((e) => {
      const eq = e.equipment || "other";
      counts[eq] = (counts[eq] || 0) + 1;
    });

    const bar = document.getElementById("equipmentChipBar");
    bar.innerHTML = ALL_EQUIPMENT.map((eq) => {
      const label = eq === "all" ? "All Equipment" : eq;
      const count = counts[eq] || 0;
      return `<button type="button" class="chip ${state.equipmentFilter === eq ? "active" : ""}" data-equip-filter="${escapeHtml(eq)}">${escapeHtml(label)} (${count})</button>`;
    }).join("");

    const banner = document.getElementById("equipmentGuideBanner");
    if (state.equipmentFilter !== "all" && EQUIPMENT_GUIDES[state.equipmentFilter]) {
      const guide = EQUIPMENT_GUIDES[state.equipmentFilter];
      banner.classList.remove("hidden");
      banner.innerHTML = `
        <div style="height:126px;border-radius:10px;overflow:hidden;border:1px solid var(--border);">
          ${window.EquipmentAnimator.renderEquipmentIconSVG(state.equipmentFilter)}
        </div>
        <div>
          <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.35rem;">
            <strong style="font-size:1rem;color:var(--cyan);">${escapeHtml(guide.label)}</strong>
            <span class="badge badge-cyan">How To Use Equipment</span>
          </div>
          <ul style="margin:0;padding-left:1.15rem;font-size:0.83rem;color:var(--text-muted);">
            ${guide.setup.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
          </ul>
          <p style="margin:0.4rem 0 0;font-size:0.8rem;color:#fca5a5;"><strong>Safety Cue:</strong> ${escapeHtml(guide.safety)}</p>
        </div>`;
    } else {
      banner.classList.add("hidden");
    }
  }

  function populateMuscleDropdowns() {
    const sel = document.getElementById("exMuscleSelect");
    const cur = sel.value || "all";
    sel.innerHTML = `<option value="all">All Muscles</option>`
      + `<optgroup label="Main Muscle Groups (Simple)">`
      + SIMPLE_MUSCLE_GROUPS.map((g) => `<option value="group:${escapeHtml(g.id)}">${escapeHtml(g.label)}</option>`).join("")
      + `</optgroup>`
      + `<optgroup label="Specific Anatomical Muscles">`
      + ALL_MUSCLES.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join("")
      + `</optgroup>`;
    sel.value = cur;

    const mEq = document.getElementById("muscleEquipFilter");
    mEq.innerHTML = ALL_EQUIPMENT.map((eq) => `<option value="${escapeHtml(eq)}">${eq === "all" ? "All Equipment" : eq}</option>`).join("");
    mEq.value = state.muscleEquipFilter;
  }

  function mediaPriorityScore(ex) {
    return (ex.videoUrl ? 4 : 0) + (SCHEDULE_ID_SET.has(ex.id) ? 2 : 0) + (ex.gifUrl ? 1 : 0);
  }

  function getFilteredExercises() {
    const user = getActiveUser();
    const q = state.searchQuery.trim().toLowerCase();
    const targetMuscleSet = expandMuscleTargetSet(state.muscleFilter);
    return EXERCISES.filter((ex) => {
      if (state.equipmentFilter !== "all" && ex.equipment !== state.equipmentFilter) return false;
      if (targetMuscleSet) {
        const allM = [...(ex.primaryMuscles || []), ...(ex.secondaryMuscles || [])];
        if (!allM.some((m) => targetMuscleSet.has(m))) return false;
      }
      if (!matchesGoalFilter(ex, state.goalFilter)) return false;
      if (state.levelFilter !== "all" && ex.level !== state.levelFilter) return false;
      if (state.bookmarksOnly) {
        if (!user || !user.bookmarks || !user.bookmarks.includes(ex.id)) return false;
      }
      if (q) {
        const hay = `${ex.name} ${ex.equipment} ${(ex.primaryMuscles || []).join(" ")} ${(ex.instructions || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      const diff = mediaPriorityScore(b) - mediaPriorityScore(a);
      return diff !== 0 ? diff : a.name.localeCompare(b.name);
    });
  }

  function renderExercisesSection() {
    renderEquipmentChipBar();
    const user = getActiveUser();
    const filtered = getFilteredExercises();
    const slice = filtered.slice(0, state.pageLimit);
    document.getElementById("exResultCount").textContent = `Showing ${slice.length} of ${filtered.length} matching exercises`;

    const grid = document.getElementById("exerciseGrid");
    grid.innerHTML = slice.length
      ? slice.map((ex) => renderExerciseCardHTML(ex, user)).join("")
      : `<div class="card"><p style="margin:0;color:var(--text-muted);">No exercises matched those filters. Try resetting filters or switching equipment.</p></div>`;
    attachCardImageHandlers(grid);

    const loadMoreBtn = document.getElementById("loadMoreExBtn");
    loadMoreBtn.classList.toggle("hidden", slice.length >= filtered.length);
  }

  /* ---------- Specific Muscle Training Section ---------- */
  function renderMuscleSection() {
    const activeGroup = state.selectedMuscleGroup ? SIMPLE_GROUP_BY_ID.get(state.selectedMuscleGroup) : null;
    const targetMuscles = activeGroup ? activeGroup.muscles : [state.selectedMuscle];
    const targetSet = new Set(targetMuscles);

    const groupBar = document.getElementById("muscleGroupBar");
    if (groupBar) {
      groupBar.innerHTML = SIMPLE_MUSCLE_GROUPS.map((g) => {
        const isExactGroup = activeGroup && activeGroup.id === g.id;
        const isSingleMatch = !activeGroup && g.muscles.length === 1 && g.muscles[0] === state.selectedMuscle;
        const isPartial = !activeGroup && g.muscles.length > 1 && g.muscles.includes(state.selectedMuscle);
        const cls = isExactGroup || isSingleMatch ? "active" : isPartial ? "active partial" : "";
        return `<button type="button" class="chip muscle-chip chip-group-pill ${cls}" data-select-muscle-group="${escapeHtml(g.id)}">${escapeHtml(g.label)}</button>`;
      }).join("");
    }

    const chipBar = document.getElementById("muscleChipBar");
    chipBar.innerHTML = ALL_MUSCLES.map((m) => `
      <button type="button" class="chip muscle-chip ${targetSet.has(m) ? "active" : ""}" data-select-muscle="${escapeHtml(m)}">${escapeHtml(m)}</button>
    `).join("");

    const mapHost = document.getElementById("muscleMapHost");
    mapHost.innerHTML = window.MuscleMap.renderMuscleMapHTML(targetSet);
    mapHost.querySelectorAll("[data-muscle]").forEach((zone) => {
      zone.addEventListener("click", () => {
        state.selectedMuscleGroup = null;
        state.selectedMuscle = zone.dataset.muscle;
        renderMuscleSection();
      });
    });

    const baseInfo = window.MuscleMap.MUSCLE_INFO[state.selectedMuscle] || {
      title: state.selectedMuscle,
      role: "Targeted resistance movement.",
      aestheticCue: "Control 8-15 reps with strict tension.",
      strengthCue: "Focus on progressive overload.",
      equipment: ["Barbell", "Dumbbell", "Cable", "Machine"]
    };
    const info = activeGroup && activeGroup.role
      ? {
          title: `${activeGroup.label} Group (${activeGroup.muscles.join(", ")})`,
          role: activeGroup.role,
          aestheticCue: activeGroup.aestheticCue,
          strengthCue: activeGroup.strengthCue,
          equipment: activeGroup.equipment
        }
      : baseInfo;

    document.getElementById("muscleDetailCard").innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.5rem;">
        <h3 style="margin:0;font-size:1.15rem;color:#f87171;">${escapeHtml(info.title)}</h3>
        <span class="badge badge-red">${activeGroup ? "Muscle Group" : "Target Muscle"}</span>
      </div>
      <p style="margin:0 0 0.65rem;font-size:0.86rem;color:var(--text-muted);"><strong>Anatomical Function:</strong> ${escapeHtml(info.role)}</p>
      <div class="grid grid-2" style="gap:0.65rem;">
        <div style="background:var(--bg-elev);padding:0.7rem;border-radius:10px;border:1px solid var(--border);">
          <strong style="font-size:0.8rem;color:var(--cyan);">Aesthetic / Hypertrophy Cue</strong>
          <p style="margin:0.25rem 0 0;font-size:0.8rem;color:var(--text-muted);">${escapeHtml(info.aestheticCue)}</p>
        </div>
        <div style="background:var(--bg-elev);padding:0.7rem;border-radius:10px;border:1px solid var(--border);">
          <strong style="font-size:0.8rem;color:var(--amber);">Strength Build Cue</strong>
          <p style="margin:0.25rem 0 0;font-size:0.8rem;color:var(--text-muted);">${escapeHtml(info.strengthCue)}</p>
        </div>
      </div>
      <div style="margin-top:0.65rem;display:flex;gap:0.35rem;flex-wrap:wrap;align-items:center;">
        <span style="font-size:0.78rem;color:var(--text-muted);">Recommended Equipment:</span>
        ${info.equipment.map((eq) => `<span class="badge badge-cyan">${escapeHtml(eq)}</span>`).join("")}
      </div>`;

    const user = getActiveUser();
    const matches = EXERCISES.filter((ex) => {
      const prim = (ex.primaryMuscles || []).some((m) => targetSet.has(m));
      const sec = (ex.secondaryMuscles || []).some((m) => targetSet.has(m));
      if (!prim && !sec) return false;
      if (state.muscleEquipFilter !== "all" && ex.equipment !== state.muscleEquipFilter) return false;
      return true;
    }).sort((a, b) => {
      const aPrim = (a.primaryMuscles || []).some((m) => targetSet.has(m)) ? 1 : 0;
      const bPrim = (b.primaryMuscles || []).some((m) => targetSet.has(m)) ? 1 : 0;
      if (bPrim !== aPrim) return bPrim - aPrim;
      return mediaPriorityScore(b) - mediaPriorityScore(a);
    });

    const headingLabel = activeGroup ? activeGroup.label : state.selectedMuscle;
    document.getElementById("muscleExerciseHeading").textContent = `${matches.length} Exercises Targeting ${headingLabel}`;
    const grid = document.getElementById("muscleExerciseGrid");
    grid.innerHTML = matches.slice(0, 24).map((ex) => renderExerciseCardHTML(ex, user)).join("");
    attachCardImageHandlers(grid);
  }

  /* ---------- Weekly Cycles Section ---------- */
  function renderCyclesSection() {
    const activeSched = getActiveSchedule();
    const tabBar = document.getElementById("cycleTabBar");
    tabBar.innerHTML = SCHEDULES.map((s) => `
      <button type="button" class="chip ${state.selectedCycleId === s.id ? "active" : ""}" data-select-cycle="${escapeHtml(s.id)}">
        ${escapeHtml(s.shortName)} ${s.id === activeSched.id ? "(Active)" : ""}
      </button>
    `).join("");

    const sched = SCHEDULES.find((s) => s.id === state.selectedCycleId) || SCHEDULES[0];
    document.getElementById("cycleSummaryCard").innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.6rem;flex-wrap:wrap;margin-bottom:0.45rem;">
        <h3 style="margin:0;font-size:1.18rem;">${escapeHtml(sched.name)}</h3>
        <div style="display:flex;gap:0.4rem;">
          <span class="badge badge-cyan">${escapeHtml(sched.badge)}</span>
          <span class="badge badge-green">${sched.daysPerWeek} Training Days/Week</span>
        </div>
      </div>
      <p style="margin:0;font-size:0.88rem;color:var(--text-muted);">${escapeHtml(sched.summary)}</p>
    `;

    const ob = getActiveOnboarding();
    const daysHost = document.getElementById("cycleDaysContainer");
    daysHost.innerHTML = sched.days.map((d, idx) => {
      const adaptedList = d.exercises.length ? adaptSessionExercises(d.exercises, ob) : [];
      return `
      <div class="schedule-day">
        <div class="schedule-day-head">
          <div>
            <span class="badge ${d.type === "rest" ? "badge-amber" : d.type === "endurance" || d.type === "recovery" ? "badge-cyan" : "badge-red"}">${escapeHtml(d.day)}</span>
            <strong style="margin-left:0.45rem;font-size:1rem;">${escapeHtml(d.focus)}</strong>
            <div style="font-size:0.8rem;color:var(--text-muted);margin-top:0.2rem;">Target: ${escapeHtml(d.target)}</div>
          </div>
          <button type="button" class="btn btn-sm btn-green" data-checkin-cycle="${escapeHtml(sched.id)}" data-checkin-day-idx="${idx}">Check In This Day</button>
        </div>
        ${adaptedList.length ? `
          <table class="schedule-table">
            <thead>
              <tr>
                <th>Exercise</th>
                <th>Equipment</th>
                <th>Volume &amp; Rep Range</th>
                <th>Target Rest</th>
                <th>Demo</th>
              </tr>
            </thead>
            <tbody>
              ${adaptedList.map((item) => `
                <tr>
                  <td>
                    <strong>${escapeHtml(item.name)}</strong>
                    ${item.adaptedFrom ? `<span class="badge badge-green" style="margin-left:0.35rem;">Adapted</span>` : ""}
                  </td>
                  <td><span class="badge badge-cyan">${escapeHtml(item.equipment)}</span></td>
                  <td>${escapeHtml(item.sets)}</td>
                  <td>${escapeHtml(item.rest)}</td>
                  <td><button type="button" class="btn btn-sm" data-open-ex="${escapeHtml(item.exerciseId)}">Watch</button></td>
                </tr>`).join("")}
            </tbody>
          </table>
        ` : `<p style="margin:0;font-size:0.84rem;color:var(--text-muted);">Systemic recovery day — focus on sleep, hydration, and light walking.</p>`}
      </div>
    `;
    }).join("");
  }

  /* ---------- Daily Check-In Section ---------- */
  function renderCheckinSection() {
    const user = getActiveUser();
    const dateInput = document.getElementById("ciDate");
    if (!dateInput.value) dateInput.value = todayISO();
    const selectedDate = dateInput.value;

    const sched = getActiveSchedule();
    const sel = document.getElementById("ciSessionSelect");
    const prevVal = sel.value;
    const options = sched.days.map((d, idx) => `<option value="cycle:${idx}">${escapeHtml(d.day)} — ${escapeHtml(d.focus)}</option>`);
    options.push(`<option value="custom:muscle">Custom Muscle Session</option>`);
    options.push(`<option value="custom:rest">Rest &amp; Recovery Check-In</option>`);
    sel.innerHTML = options.join("");

    if (prevVal && Array.from(sel.options).some((o) => o.value === prevVal)) {
      sel.value = prevVal;
    } else {
      const todayIdx = Math.max(0, (new Date().getDay() === 0 ? 6 : new Date().getDay() - 1));
      sel.value = `cycle:${Math.min(todayIdx, sched.days.length - 1)}`;
    }

    const existing = user && user.checkins && user.checkins[selectedDate];
    if (existing && existing.sessionKey && Array.from(sel.options).some((o) => o.value === existing.sessionKey)) {
      sel.value = existing.sessionKey;
    }

    renderCheckinChecklist();

    if (existing) {
      document.getElementById("ciEnergy").value = String(existing.energy || 4);
      document.getElementById("ciWeight").value = existing.weight || "";
      document.getElementById("ciNotes").value = existing.notes || "";
    } else {
      const ob = getActiveOnboarding();
      document.getElementById("ciEnergy").value = "4";
      document.getElementById("ciWeight").value = ob.weight ? `${ob.weight} ${ob.weightUnit || "kg"}` : "";
      document.getElementById("ciNotes").value = "";
    }

    const streak = computeStreak(user);
    const allDates = user && user.checkins ? Object.keys(user.checkins).sort().reverse() : [];
    const today = todayISO();
    let last7 = 0;
    for (let i = 0; i < 7; i += 1) {
      if (user && user.checkins && user.checkins[shiftISO(today, -i)]) last7 += 1;
    }

    document.getElementById("ciStreakVal").textContent = `${streak}d`;
    document.getElementById("ciTotalVal").textContent = String(allDates.length);
    document.getElementById("ciWeekVal").textContent = `${last7}/7`;

    const calGrid = document.getElementById("ciCalendarGrid");
    const cells = [];
    for (let i = 34; i >= 0; i -= 1) {
      const iso = shiftISO(today, -i);
      const entry = user && user.checkins && user.checkins[iso];
      const dayNum = iso.slice(8);
      const cls = [
        "cal-cell",
        entry ? (entry.isRest ? "rest-checked" : "checked") : "",
        iso === today ? "today" : ""
      ].filter(Boolean).join(" ");
      cells.push(`<div class="${cls}" title="${escapeHtml(iso)}${entry ? ": " + escapeHtml(entry.sessionLabel) : ""}">${dayNum}<div style="font-size:0.62rem;">${entry ? (entry.isRest ? "REST" : "DONE") : "-"}</div></div>`);
    }
    calGrid.innerHTML = cells.join("");

    const histEl = document.getElementById("ciHistoryList");
    if (!user) {
      histEl.innerHTML = `<p style="margin:0;font-size:0.84rem;color:var(--text-muted);">Sign in with a username to save and view your personal check-in history.</p>`;
    } else if (!allDates.length) {
      histEl.innerHTML = `<p style="margin:0;font-size:0.84rem;color:var(--text-muted);">No check-ins yet for @${escapeHtml(user.username)}. Complete today's check-in on the left to start your streak!</p>`;
    } else {
      histEl.innerHTML = allDates.slice(0, 12).map((iso) => {
        const item = user.checkins[iso];
        const doneCount = (item.completedExercises || []).length;
        return `
          <div class="checklist-item">
            <div>
              <strong style="font-size:0.85rem;">${escapeHtml(iso)} — ${escapeHtml(item.sessionLabel)}</strong>
              <div style="font-size:0.76rem;color:var(--text-muted);">
                Energy ${escapeHtml(item.energy)}/5 • ${doneCount} exercises logged${item.weight ? " • " + escapeHtml(item.weight) : ""}
              </div>
              ${item.notes ? `<div style="font-size:0.76rem;color:var(--cyan);margin-top:0.15rem;">"${escapeHtml(item.notes)}"</div>` : ""}
            </div>
            <button type="button" class="btn btn-sm" data-delete-checkin="${escapeHtml(iso)}">Delete</button>
          </div>`;
      }).join("");
    }
  }

  function renderCheckinChecklist() {
    const user = getActiveUser();
    const selectedDate = document.getElementById("ciDate").value || todayISO();
    const existing = user && user.checkins && user.checkins[selectedDate];
    const existingLogs = new Map(((existing && existing.completedExercises) || []).map((x) => [x.name, x]));
    const val = document.getElementById("ciSessionSelect").value;
    const sched = getActiveSchedule();
    const host = document.getElementById("ciExerciseChecklist");

    let exercises = [];
    if (val.startsWith("cycle:")) {
      const idx = Number(val.split(":")[1]);
      const day = sched.days[idx];
      exercises = adaptSessionExercises((day && day.exercises) || [], getActiveOnboarding());
    } else if (val === "custom:muscle") {
      exercises = EXERCISES.filter((e) => (e.primaryMuscles || []).includes(state.selectedMuscle)).slice(0, 6).map((e) => ({
        name: e.name,
        exerciseId: e.id,
        sets: "3 sets × 10-12 reps"
      }));
    }

    if (!exercises.length) {
      host.innerHTML = `<div style="font-size:0.82rem;color:var(--text-muted);padding:0.5rem 0;">Rest / Mobility check-in — no resistance exercises required.</div>`;
      return;
    }

    host.innerHTML = exercises.map((ex, i) => {
      const prev = existingLogs.get(ex.name);
      return `
        <div class="checklist-item">
          <label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;flex:1;">
            <input type="checkbox" class="ci-ex-check" data-ex-name="${escapeHtml(ex.name)}" ${prev ? "checked" : ""} />
            <span>
              <strong style="font-size:0.84rem;">${escapeHtml(ex.name)}</strong>
              <span style="display:block;font-size:0.73rem;color:var(--text-muted);">${escapeHtml(ex.sets || "")}</span>
            </span>
          </label>
          <input type="text" class="input ci-ex-log" data-ex-log-idx="${i}" value="${escapeHtml((prev && prev.log) || "")}" placeholder="Weight x reps" style="max-width:130px;padding:0.35rem 0.55rem;font-size:0.78rem;" />
        </div>`;
    }).join("");
  }

  function getAvailableModalModes(ex) {
    const modes = [];
    if (ex.videoUrl) modes.push("video");
    if (ex.gifUrl) modes.push("gif");
    if (ex.images && ex.images.length) modes.push("photos");
    return modes;
  }

  const ALT_STOP_WORDS = new Set([
    "barbell", "dumbbell", "dumbbells", "cable", "machine", "lever", "smith", "sled",
    "kettlebell", "kettlebells", "band", "bands", "resistance", "body", "bodyweight",
    "ez", "e-z", "assisted", "weighted", "seated", "standing", "lying", "one", "arm",
    "two", "single", "alternate", "alternating", "grip", "wide", "close", "medium",
    "narrow", "male", "female", "with", "on", "over", "the", "a", "in", "v", "2", "3"
  ]);

  function extractMovementTokens(name) {
    return new Set(
      String(name || "")
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 2 && !ALT_STOP_WORDS.has(w))
    );
  }

  function getAlternativeExercises(ex, ob, maxCount = 4) {
    if (!ex) return [];
    const primSet = new Set(ex.primaryMuscles || []);
    const secSet = new Set(ex.secondaryMuscles || []);
    const baseTokens = extractMovementTokens(ex.name);
    const allowedEq = allowedEquipmentsForAccess(ob && ob.equipmentAccess);

    const scoreCandidate = (cand, requirePrimary) => {
      if (cand.id === ex.id || cand.equipment === ex.equipment) return null;
      const cPrim = cand.primaryMuscles || [];
      const cSec = cand.secondaryMuscles || [];
      const primOverlap = cPrim.filter((m) => primSet.has(m)).length;
      const secOverlap = cSec.filter((m) => primSet.has(m) || secSet.has(m)).length;
      if (requirePrimary && primOverlap === 0) return null;
      if (!requirePrimary && primOverlap === 0 && secOverlap === 0) return null;

      let score = primOverlap * 6 + secOverlap * 2;
      const candTokens = extractMovementTokens(cand.name);
      baseTokens.forEach((tok) => {
        if (candTokens.has(tok)) score += 4;
      });
      if (allowedEq && allowedEq.has(cand.equipment)) score += 4;
      if (cand.videoUrl) score += 5;
      if (SCHEDULE_ID_SET.has(cand.id)) score += 2;
      if (cand.gifUrl) score += 1;
      if (getExerciseSafetyNote(cand, ob)) score -= 12;
      return { ex: cand, score };
    };

    const primaryMatches = EXERCISES.map((c) => scoreCandidate(c, true))
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);

    const pool = primaryMatches.length >= maxCount
      ? primaryMatches
      : EXERCISES.map((c) => scoreCandidate(c, false)).filter(Boolean).sort((a, b) => b.score - a.score);

    const picked = [];
    const seenIds = new Set();
    const usedEquip = new Set();

    // First pass: pick top match per distinct alternative equipment type for variety
    for (const item of pool) {
      if (picked.length >= maxCount) break;
      const eq = item.ex.equipment || "other";
      if (!usedEquip.has(eq)) {
        usedEquip.add(eq);
        seenIds.add(item.ex.id);
        picked.push(item.ex);
      }
    }
    // Second pass: top up remaining slots if fewer distinct equipment types exist
    for (const item of pool) {
      if (picked.length >= maxCount) break;
      if (!seenIds.has(item.ex.id)) {
        seenIds.add(item.ex.id);
        picked.push(item.ex);
      }
    }
    return picked;
  }

  function adaptSessionExercises(items, ob) {
    if (!items || !items.length) return [];
    const allowedEq = allowedEquipmentsForAccess(ob && ob.equipmentAccess);
    if (!allowedEq) return items;

    const usedIds = new Set();
    return items.map((item) => {
      const orig = EXERCISE_BY_ID.get(item.exerciseId);
      const itemEq = (orig && orig.equipment) || item.equipment || "other";
      if ((orig && orig.category === "cardio") || (allowedEq.has(itemEq) && (!orig || !getExerciseSafetyNote(orig, ob)))) {
        usedIds.add(item.exerciseId);
        return item;
      }

      const primSet = new Set((orig && orig.primaryMuscles) || []);
      const secSet = new Set((orig && orig.secondaryMuscles) || []);
      const baseTokens = extractMovementTokens(item.name);

      const rank = (requirePrimary) => EXERCISES
        .filter((cand) => allowedEq.has(cand.equipment) && !usedIds.has(cand.id))
        .map((cand) => {
          const primOverlap = (cand.primaryMuscles || []).filter((m) => primSet.has(m)).length;
          const secOverlap = (cand.secondaryMuscles || []).filter((m) => primSet.has(m) || secSet.has(m)).length;
          if (requirePrimary && primOverlap === 0) return null;
          if (!requirePrimary && primOverlap === 0 && secOverlap === 0) return null;

          let score = primOverlap * 8 + secOverlap * 3;
          const candTokens = extractMovementTokens(cand.name);
          baseTokens.forEach((tok) => {
            if (candTokens.has(tok)) score += 4;
          });
          if (cand.videoUrl) score += 5;
          if (SCHEDULE_ID_SET.has(cand.id)) score += 2;
          if (cand.gifUrl) score += 1;
          if (!orig || (orig.category !== "stretching" && orig.category !== "cardio")) {
            if (cand.category === "strength") score += 8;
            if (cand.category === "stretching" || cand.category === "cardio") score -= 14;
          }
          if (getExerciseSafetyNote(cand, ob)) score -= 12;
          return { cand, score };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score);

      const primary = rank(true);
      const best = primary[0] || rank(false)[0];
      if (!best) {
        usedIds.add(item.exerciseId);
        return item;
      }
      usedIds.add(best.cand.id);
      return {
        ...item,
        name: best.cand.name,
        exerciseId: best.cand.id,
        equipment: best.cand.equipment,
        adaptedFrom: item.name
      };
    });
  }

  function renderModalAlternatives(ex, ob) {
    const host = document.getElementById("exModalAlternatives");
    const list = document.getElementById("exModalAltList");
    const sub = document.getElementById("exModalAltSub");
    if (!host || !list) return;

    const alts = getAlternativeExercises(ex, ob, 4);
    if (!alts.length) {
      host.classList.add("hidden");
      list.innerHTML = "";
      return;
    }

    const targetLabel = (ex.primaryMuscles || []).join(", ") || "target muscle";
    if (sub) {
      sub.textContent = `Same target (${targetLabel}) without "${ex.equipment || "this"}"`;
    }

    list.innerHTML = alts.map((alt) => {
      const caution = getExerciseSafetyNote(alt, ob);
      const mediaTag = alt.videoUrl ? "HD Video" : "3D Motion";
      return `
        <button type="button" class="alt-equip-item" data-open-ex="${escapeHtml(alt.id)}" title="Switch to ${escapeHtml(alt.name)}">
          <div>
            <strong style="font-size:0.84rem;display:block;color:var(--text);">${escapeHtml(alt.name)}</strong>
            <div style="display:flex;gap:0.3rem;flex-wrap:wrap;margin-top:0.22rem;">
              <span class="badge badge-cyan">${escapeHtml(alt.equipment || "other")}</span>
              <span class="badge badge-green">${mediaTag}</span>
              ${caution ? `<span class="badge badge-amber">Joint Caution</span>` : ""}
            </div>
          </div>
          <span class="btn btn-sm" style="pointer-events:none;flex-shrink:0;">Swap &rarr;</span>
        </button>`;
    }).join("");
    host.classList.remove("hidden");
  }

  /* ---------- Exercise Video & Equipment Modal ---------- */
  function openExerciseModal(exerciseId) {
    const ex = EXERCISE_BY_ID.get(exerciseId) || EXERCISES[0];
    if (!ex) return;
    state.modalExercise = ex;
    state.modalAnimPlaying = true;
    state.modalCycle = 0;
    const modes = getAvailableModalModes(ex);
    state.modalAnimMode = modes[0] || "canvas";

    const ob = getActiveOnboarding();
    const presc = GOAL_PRESCRIPTIONS[ob.goal] || GOAL_PRESCRIPTIONS.starter;

    document.getElementById("exModalTitle").textContent = ex.name;
    document.getElementById("exModalBadges").innerHTML = `
      <span class="badge badge-cyan">${escapeHtml(ex.equipment || "other")}</span>
      <span class="badge badge-red">${escapeHtml((ex.primaryMuscles || []).join(", "))}</span>
      ${(ex.secondaryMuscles || []).length ? `<span class="badge">Secondary: ${escapeHtml(ex.secondaryMuscles.join(", "))}</span>` : ""}
      <span class="badge">${escapeHtml(ex.level || "beginner")}</span>
    `;

    const guide = EQUIPMENT_GUIDES[ex.equipment] || EQUIPMENT_GUIDES.other;
    const personalSafety = getExerciseSafetyNote(ex, ob);
    document.getElementById("exModalEquipTitle").textContent = guide ? `How to Use: ${guide.label}` : "Gym Equipment Setup";
    document.getElementById("exModalEquipSteps").innerHTML = guide ? guide.setup.map((s) => `<li>${escapeHtml(s)}</li>`).join("") : "";
    document.getElementById("exModalEquipSafety").innerHTML = [
      guide ? `<strong>Safety Cue:</strong> ${escapeHtml(guide.safety)}` : "",
      personalSafety ? `<div style="margin-top:0.35rem;color:#fbbf24;"><strong>Personal Injury / PAR-Q Note:</strong> ${escapeHtml(personalSafety)}</div>` : ""
    ].filter(Boolean).join("");

    document.getElementById("exModalPrescription").innerHTML = `
      <strong>${escapeHtml(presc.label)}:</strong> ${escapeHtml(presc.sets)} &times; ${escapeHtml(presc.reps)} • Rest ${escapeHtml(presc.rest)}<br/>
      <span>${escapeHtml(presc.tempo)}</span>
    `;

    document.getElementById("exModalInstructions").innerHTML = (ex.instructions || ["Perform controlled reps with full range of motion."])
      .map((step) => `<li>${escapeHtml(step)}</li>`).join("");

    renderModalAlternatives(ex, ob);

    const user = getActiveUser();
    const bookmarked = user && user.bookmarks && user.bookmarks.includes(ex.id);
    document.getElementById("exModalBookmarkBtn").textContent = bookmarked ? "Bookmarked (Remove)" : "Bookmark Exercise";

    const refStrip = document.getElementById("exModalRefStrip");
    if (ex.images && ex.images.length) {
      const rel0 = ex.images[0];
      const rel1 = ex.images[1] || ex.images[0];
      refStrip.classList.remove("hidden");
      refStrip.innerHTML = `
        <div class="modal-ref-card">
          <img src="${escapeHtml(buildImageSrc(rel0, 0))}" alt="${escapeHtml(ex.name)} start reference" data-rel="${escapeHtml(rel0)}" data-base-idx="0" />
          <span class="ex-frame-tag">START POSITION</span>
        </div>
        <div class="modal-ref-card">
          <img src="${escapeHtml(buildImageSrc(rel1, 0))}" alt="${escapeHtml(ex.name)} peak reference" data-rel="${escapeHtml(rel1)}" data-base-idx="0" />
          <span class="ex-frame-tag">PEAK POSITION</span>
        </div>`;
      refStrip.querySelectorAll("img[data-rel]").forEach((img) => {
        attachFrameFallback(img, () => {
          if (img.parentElement) img.parentElement.classList.add("hidden");
        });
      });
    } else {
      refStrip.classList.add("hidden");
      refStrip.innerHTML = "";
    }

    const srcNote = document.getElementById("exModalMediaSource");
    if (srcNote) {
      srcNote.textContent = ex.mediaAttribution ? `Video / Animation Source: ${ex.mediaAttribution}` : "";
    }

    const modal = document.getElementById("exerciseModal");
    modal.classList.remove("hidden");
    const box = modal.querySelector(".modal-box");
    if (box) box.scrollTop = 0;
    renderModalAnimationStage();
  }

  function destroyModalCanvas() {
    if (state.modalVideoEl) {
      try {
        state.modalVideoEl.pause();
        state.modalVideoEl.removeAttribute("src");
        state.modalVideoEl.load();
      } catch (_) {}
      state.modalVideoEl = null;
    }
    if (state.modalCanvasCtrl) {
      state.modalCanvasCtrl.destroy();
      state.modalCanvasCtrl = null;
    }
  }

  function updateScrubUI(cycle01) {
    const pct = Math.round(cycle01 * 100);
    const scrub = document.getElementById("exAnimScrub");
    const label = document.getElementById("exAnimPctLabel");
    if (scrub) scrub.value = String(pct);
    if (label) label.textContent = `${pct}%`;
  }

  function renderModalAnimationStage() {
    const ex = state.modalExercise;
    if (!ex) return;
    destroyModalCanvas();

    const viewport = document.getElementById("exModalViewport");
    const modeBtn = document.getElementById("exAnimModeBtn");
    const playBtn = document.getElementById("exAnimPlayBtn");
    const frameBtn = document.getElementById("exFrameStepBtn");
    const speedSel = document.getElementById("exAnimSpeedSelect");
    const scrubRow = document.querySelector(".anim-scrub-row");

    const modes = getAvailableModalModes(ex);
    if (!modes.includes(state.modalAnimMode)) {
      state.modalAnimMode = modes[0] || "canvas";
    }
    const mode = state.modalAnimMode;
    const modeLabels = {
      video: "HD Video",
      gif: "3D Motion GIF",
      photos: "Start & Peak Photos"
    };

    if (modes.length > 1) {
      const nextMode = modes[(modes.indexOf(mode) + 1) % modes.length];
      modeBtn.classList.remove("hidden");
      modeBtn.textContent = `Switch: ${modeLabels[nextMode] || nextMode}`;
    } else {
      modeBtn.classList.add("hidden");
    }

    if (mode === "video" && ex.videoUrl) {
      if (scrubRow) scrubRow.classList.remove("hidden");
      if (playBtn) {
        playBtn.classList.remove("hidden");
        playBtn.textContent = state.modalAnimPlaying ? "Pause" : "Play";
      }
      if (frameBtn) {
        frameBtn.classList.remove("hidden");
        frameBtn.textContent = state.modalCycle >= 0.4 && state.modalCycle <= 0.6 ? "Jump: Start" : "Jump: Peak";
      }
      if (speedSel) speedSel.classList.remove("hidden");

      const poster = ex.posterUrl || (ex.images && ex.images[0] ? buildImageSrc(ex.images[0], 0) : "");
      viewport.innerHTML = `
        <div class="ex-video-stage modal-stage-video">
          <video id="exModalVideo" class="modal-video" src="${escapeHtml(ex.videoUrl)}" loop muted playsinline autoplay preload="auto" data-vid-idx="0" ${poster ? `poster="${escapeHtml(poster)}"` : ""}></video>
        </div>`;

      const vid = document.getElementById("exModalVideo");
      state.modalVideoEl = vid;
      vid.playbackRate = state.modalSpeed;
      vid.addEventListener("loadedmetadata", () => {
        if (state.modalCycle > 0 && Number.isFinite(vid.duration) && vid.duration > 0) {
          vid.currentTime = state.modalCycle * vid.duration;
        }
        if (state.modalAnimPlaying) vid.play().catch(() => {});
        else vid.pause();
      });
      vid.addEventListener("timeupdate", () => {
        if (Number.isFinite(vid.duration) && vid.duration > 0) {
          state.modalCycle = vid.currentTime / vid.duration;
          updateScrubUI(state.modalCycle);
        }
      });
      attachVideoFallback(vid, ex, () => {
        state.modalAnimMode = ex.gifUrl ? "gif" : "photos";
        renderModalAnimationStage();
      });
      updateScrubUI(state.modalCycle);
    } else if (mode === "gif" && ex.gifUrl) {
      if (scrubRow) scrubRow.classList.add("hidden");
      if (playBtn) playBtn.classList.add("hidden");
      if (frameBtn) frameBtn.classList.add("hidden");
      if (speedSel) speedSel.classList.add("hidden");

      viewport.innerHTML = `
        <div class="ex-gif-stage modal-stage-gif">
          <img id="exModalGif" class="modal-gif" src="${escapeHtml(ex.gifUrl)}" alt="${escapeHtml(ex.name)} demonstration" data-gif-idx="0" />
        </div>`;
      const gifImg = document.getElementById("exModalGif");
      attachGifFallback(gifImg, ex, () => {
        if (ex.images && ex.images.length) {
          state.modalAnimMode = "photos";
          renderModalAnimationStage();
        } else {
          state.modalAnimMode = "canvas";
          renderModalAnimationStage();
        }
      });
    } else if (mode === "photos" && ex.images && ex.images.length) {
      if (scrubRow) scrubRow.classList.add("hidden");
      if (playBtn) playBtn.classList.add("hidden");
      if (frameBtn) frameBtn.classList.add("hidden");
      if (speedSel) speedSel.classList.add("hidden");
      const rel0 = ex.images[0];
      const rel1 = ex.images[1] || ex.images[0];
      viewport.innerHTML = `
        <div class="ex-split-photos">
          <div class="ex-split-frame">
            <img src="${escapeHtml(buildImageSrc(rel0, 0))}" alt="${escapeHtml(ex.name)} start" data-rel="${escapeHtml(rel0)}" data-base-idx="0" />
            <span class="ex-frame-tag">START</span>
          </div>
          <div class="ex-split-frame">
            <img src="${escapeHtml(buildImageSrc(rel1, 0))}" alt="${escapeHtml(ex.name)} peak" data-rel="${escapeHtml(rel1)}" data-base-idx="0" />
            <span class="ex-frame-tag">PEAK</span>
          </div>
        </div>`;
      viewport.querySelectorAll("img[data-rel]").forEach((img) => {
        attachFrameFallback(img, () => {
          state.modalAnimMode = "canvas";
          renderModalAnimationStage();
        });
      });
    } else {
      if (scrubRow) scrubRow.classList.remove("hidden");
      if (playBtn) playBtn.classList.remove("hidden");
      if (frameBtn) frameBtn.classList.remove("hidden");
      if (speedSel) speedSel.classList.remove("hidden");
      viewport.innerHTML = `<canvas id="exModalCanvas" aria-label="Offline equipment guide"></canvas>`;
      const canvas = document.getElementById("exModalCanvas");
      if (window.EquipmentAnimator) {
        if (typeof window.EquipmentAnimator.registerCardCanvases === "function") {
          window.EquipmentAnimator.registerCardCanvases(viewport, (id) => EXERCISE_BY_ID.get(id));
        }
        state.modalCanvasCtrl = window.EquipmentAnimator.createCanvasAnimation(canvas, ex, {
          paused: !state.modalAnimPlaying,
          speed: state.modalSpeed,
          onFrame: (cycle01) => {
            state.modalCycle = cycle01;
            updateScrubUI(cycle01);
          }
        });
        state.modalCanvasCtrl.setCycle(state.modalCycle);
        updateScrubUI(state.modalCycle);
      }
    }
  }

  function startModalAnimTimer() {
    // 60fps requestAnimationFrame loop is managed by EquipmentAnimator.createCanvasAnimation.
  }

  function closeExerciseModal() {
    destroyModalCanvas();
    document.getElementById("exerciseModal").classList.add("hidden");
    state.modalExercise = null;
  }

  /* ---------- Username Auth & Onboarding Quiz ---------- */
  function openAuthModal() {
    renderSavedProfilesList();
    document.getElementById("authModal").classList.remove("hidden");
    document.getElementById("authUsernameInput").focus();
  }

  function renderSavedProfilesList() {
    const list = document.getElementById("savedProfilesList");
    const usernames = Object.keys(state.db.users);
    if (!usernames.length) {
      list.innerHTML = `<p style="margin:0;font-size:0.82rem;color:var(--text-muted);">No profiles saved yet. Type a username above to create your first profile.</p>`;
      return;
    }
    list.innerHTML = usernames.map((uname) => {
      const u = state.db.users[uname];
      const active = state.db.currentUser === uname;
      const presc = GOAL_PRESCRIPTIONS[(u.onboarding && u.onboarding.goal) || "starter"] || GOAL_PRESCRIPTIONS.starter;
      const streak = computeStreak(u);
      return `
        <div class="checklist-item">
          <div>
            <strong style="font-size:0.88rem;">@${escapeHtml(uname)} ${active ? "(Signed In)" : ""}</strong>
            <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(presc.label)} • ${streak}d streak • ${Object.keys(u.checkins || {}).length} check-ins</div>
          </div>
          <div style="display:flex;gap:0.35rem;">
            <button type="button" class="btn btn-sm ${active ? "btn-green" : "btn-cyan"}" data-switch-user="${escapeHtml(uname)}">${active ? "Active" : "Sign In"}</button>
            <button type="button" class="btn btn-sm" data-delete-user="${escapeHtml(uname)}">Delete</button>
          </div>
        </div>`;
    }).join("");
  }

  function signInUsername(rawName) {
    const clean = rawName.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
    if (clean.length < 2) {
      showToast("Enter at least 2 alphanumeric characters for username.");
      return;
    }
    const isNew = !state.db.users[clean];
    if (isNew) {
      state.db.users[clean] = createProfile(clean);
    }
    state.db.currentUser = clean;
    saveDB();
    document.getElementById("authModal").classList.add("hidden");
    showToast(`Signed in as @${clean}`);
    renderOverviewSection();
    if (state.activeTab === "checkin") renderCheckinSection();

    if (isNew || !state.db.users[clean].onboardingCompleted) {
      openOnboardingModal();
    }
  }

  function openOnboardingModal() {
    const ob = getActiveOnboarding();
    state.quizDraft = {
      ...defaultOnboarding(),
      ...ob,
      focusMuscles: [...(ob.focusMuscles || [])],
      injuries: [...(ob.injuries || [])]
    };
    syncQuizUI();
    document.getElementById("onboardingModal").classList.remove("hidden");
  }

  function renderVitalsPreview() {
    const host = document.getElementById("obVitalsPreview");
    if (!host) return;
    const m = computeBodyMetrics(state.quizDraft);
    const bits = [];
    if (m.bmi) bits.push(`<strong>BMI:</strong> ${m.bmi.toFixed(1)} (${escapeHtml(m.bmiBand)})`);
    if (m.maintenanceKcal) bits.push(`<strong>Est. Maintenance:</strong> ~${m.maintenanceKcal} kcal/day (Mifflin-St Jeor)`);
    if (state.quizDraft.weight && state.quizDraft.targetWeight) {
      const diff = (Number(state.quizDraft.targetWeight) - Number(state.quizDraft.weight)).toFixed(1);
      const sign = Number(diff) > 0 ? "+" : "";
      bits.push(`<strong>Weight Goal Delta:</strong> ${sign}${diff} ${escapeHtml(state.quizDraft.weightUnit || "kg")}`);
    }
    if (bits.length) {
      host.classList.remove("hidden");
      host.innerHTML = `${bits.join(" • ")} <span style="color:var(--text-muted);font-size:0.74rem;">(Guidance only — not medical advice)</span>`;
    } else {
      host.classList.add("hidden");
      host.innerHTML = "";
    }
  }

  function readVitalsInputsIntoDraft() {
    const d = state.quizDraft;
    const val = (id) => {
      const el = document.getElementById(id);
      return el ? el.value.trim() : "";
    };
    d.age = val("obAge");
    d.weight = val("obWeight");
    d.targetWeight = val("obTargetWeight");
    d.heightCm = val("obHeightCm");
    d.heightFt = val("obHeightFt");
    d.heightIn = val("obHeightIn");
    d.restingHr = val("obRhr");
    d.bloodPressure = val("obBp");
    d.bodyFat = val("obBodyFat");
    d.sleepHours = val("obSleep");
    d.activityLevel = val("obActivity");
    d.parqClearance = val("obParqClearance") || "none";
    d.injuryNotes = val("obInjuryNotes");
  }

  function switchWeightUnit(nextUnit) {
    readVitalsInputsIntoDraft();
    const prevUnit = state.quizDraft.weightUnit || "kg";
    if (prevUnit === nextUnit) return;
    const conv = (raw) => {
      const n = Number(raw);
      if (!n || n <= 0) return "";
      return nextUnit === "lbs" ? String(Math.round(n * 2.20462)) : String((n / 2.20462).toFixed(1));
    };
    state.quizDraft.weight = conv(state.quizDraft.weight);
    state.quizDraft.targetWeight = conv(state.quizDraft.targetWeight);
    state.quizDraft.weightUnit = nextUnit;
    syncQuizUI();
  }

  function switchHeightUnit(nextUnit) {
    readVitalsInputsIntoDraft();
    const prevUnit = state.quizDraft.heightUnit || "cm";
    if (prevUnit === nextUnit) return;
    if (nextUnit === "ft-in") {
      const cm = Number(state.quizDraft.heightCm);
      if (cm >= 80) {
        const totalIn = Math.round(cm / 2.54);
        state.quizDraft.heightFt = String(Math.floor(totalIn / 12));
        state.quizDraft.heightIn = String(totalIn % 12);
      }
    } else {
      const ft = Number(state.quizDraft.heightFt) || 0;
      const inch = Number(state.quizDraft.heightIn) || 0;
      if (ft > 0 || inch > 0) {
        state.quizDraft.heightCm = String(Math.round((ft * 12 + inch) * 2.54));
      }
    }
    state.quizDraft.heightUnit = nextUnit;
    syncQuizUI();
  }

  function syncQuizUI() {
    const d = state.quizDraft;
    document.querySelectorAll("[data-goal]").forEach((el) => {
      el.classList.toggle("selected", el.dataset.goal === d.goal);
    });
    document.querySelectorAll("[data-level]").forEach((el) => {
      el.classList.toggle("selected", el.dataset.level === d.level);
    });
    document.querySelectorAll("[data-days]").forEach((el) => {
      el.classList.toggle("selected", el.dataset.days === d.days);
    });
    document.querySelectorAll("[data-split]").forEach((el) => {
      el.classList.toggle("selected", el.dataset.split === (d.preferredSplit || "auto"));
    });
    document.querySelectorAll("[data-equip]").forEach((el) => {
      el.classList.toggle("selected", el.dataset.equip === d.equipmentAccess);
    });
    document.querySelectorAll("[data-gender]").forEach((el) => {
      el.classList.toggle("selected", el.dataset.gender === d.gender);
    });

    const focusSet = new Set(d.focusMuscles || []);
    const simpleHost = document.getElementById("quizSimpleMuscles");
    if (simpleHost) {
      simpleHost.innerHTML = SIMPLE_MUSCLE_GROUPS.map((g) => {
        const allIn = g.muscles.every((m) => focusSet.has(m));
        const someIn = g.muscles.some((m) => focusSet.has(m));
        const cls = allIn ? "active" : someIn ? "active partial" : "";
        const label = !allIn && someIn ? `${g.label} (Partial)` : g.label;
        return `<button type="button" class="chip muscle-chip chip-group-pill ${cls}" data-quiz-group="${escapeHtml(g.id)}">${escapeHtml(label)}</button>`;
      }).join("");
    }

    const host = document.getElementById("quizFocusMuscles");
    host.innerHTML = ALL_MUSCLES.map((m) => `
      <button type="button" class="chip muscle-chip ${focusSet.has(m) ? "active" : ""}" data-quiz-muscle="${escapeHtml(m)}">${escapeHtml(m)}</button>
    `).join("");

    const injHost = document.getElementById("quizInjuryChips");
    const injSet = new Set(d.injuries || []);
    if (injHost) {
      injHost.innerHTML = INJURY_OPTIONS.map((item) => `
        <button type="button" class="chip injury-chip ${injSet.has(item.id) ? "active" : ""}" data-injury-opt="${escapeHtml(item.id)}" data-injury="${escapeHtml(item.id)}">${escapeHtml(item.label)}</button>
      `).join("");
    }

    const wUnit = d.weightUnit || "kg";
    document.querySelectorAll("[data-weight-unit]").forEach((b) => b.classList.toggle("active", b.dataset.weightUnit === wUnit));
    const wEl = document.getElementById("obWeight");
    const twEl = document.getElementById("obTargetWeight");
    if (wEl) { wEl.value = d.weight || ""; wEl.placeholder = wUnit === "lbs" ? "e.g. 160 lbs" : "e.g. 72 kg"; }
    if (twEl) { twEl.value = d.targetWeight || ""; twEl.placeholder = wUnit === "lbs" ? "e.g. 165 lbs" : "e.g. 75 kg"; }

    const hUnit = d.heightUnit || "cm";
    document.querySelectorAll("[data-height-unit]").forEach((b) => b.classList.toggle("active", b.dataset.heightUnit === hUnit));
    const hCmEl = document.getElementById("obHeightCm");
    const hFtWrap = document.getElementById("obHeightFtInWrap");
    if (hCmEl && hFtWrap) {
      hCmEl.classList.toggle("hidden", hUnit === "ft-in");
      hFtWrap.classList.toggle("hidden", hUnit !== "ft-in");
      hCmEl.value = d.heightCm || "";
    }
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ""; };
    setVal("obAge", d.age);
    setVal("obHeightFt", d.heightFt);
    setVal("obHeightIn", d.heightIn);
    setVal("obRhr", d.restingHr);
    setVal("obBp", d.bloodPressure);
    setVal("obBodyFat", d.bodyFat);
    setVal("obSleep", d.sleepHours);
    setVal("obActivity", d.activityLevel);
    setVal("obParqClearance", d.parqClearance || "none");
    setVal("obInjuryNotes", d.injuryNotes);

    renderVitalsPreview();
  }

  function finalizeOnboarding(options) {
    const skipOptional = Boolean(options && options.skipOptional);
    if (skipOptional) {
      state.quizDraft.optionalSkipped = true;
    } else {
      readVitalsInputsIntoDraft();
      const m = computeBodyMetrics(state.quizDraft);
      state.quizDraft.optionalSkipped = !m.hasAnyVitals && !m.activeInjuries.length && state.quizDraft.parqClearance === "none" && !state.quizDraft.injuryNotes;
    }

    let user = getActiveUser();
    if (!user) {
      const guestName = "starter";
      if (!state.db.users[guestName]) state.db.users[guestName] = createProfile(guestName);
      state.db.currentUser = guestName;
      user = state.db.users[guestName];
    }
    user.onboarding = { ...state.quizDraft };
    user.onboardingCompleted = true;
    user.activeScheduleId = recommendScheduleForOnboarding(user.onboarding);
    state.selectedCycleId = user.activeScheduleId;
    saveDB();
    document.getElementById("onboardingModal").classList.add("hidden");
    showToast(skipOptional
      ? `Plan ready for @${user.username} (optional vitals skipped)!`
      : `Tailored plan generated for @${user.username}!`);
    renderOverviewSection();
    if (state.activeTab === "exercises") renderExercisesSection();
    if (state.activeTab === "muscles") renderMuscleSection();
    if (state.activeTab === "cycles") renderCyclesSection();
  }

  /* ---------- Event Binding ---------- */
  function bindEvents() {
    document.getElementById("brandHomeBtn").addEventListener("click", () => switchTab("overview"));
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.getElementById("themeToggleBtn").addEventListener("click", () => {
      state.db.theme = state.db.theme === "light" ? "dark" : "light";
      saveDB();
      applyTheme();
    });

    document.getElementById("openAuthBtn").addEventListener("click", openAuthModal);
    document.getElementById("closeAuthModalBtn").addEventListener("click", () => {
      document.getElementById("authModal").classList.add("hidden");
    });

    document.getElementById("openOnboardingBtn").addEventListener("click", openOnboardingModal);
    document.getElementById("heroStartQuizBtn").addEventListener("click", openOnboardingModal);
    document.getElementById("closeOnboardingBtn").addEventListener("click", () => {
      document.getElementById("onboardingModal").classList.add("hidden");
    });

    document.getElementById("heroCheckInBtn").addEventListener("click", () => switchTab("checkin"));
    document.getElementById("heroBrowseEquipBtn").addEventListener("click", () => switchTab("exercises"));
    document.getElementById("viewAllRecommendedBtn").addEventListener("click", () => switchTab("exercises"));

    document.getElementById("exSearchInput").addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      state.pageLimit = 24;
      renderExercisesSection();
    });
    document.getElementById("exMuscleSelect").addEventListener("change", (e) => {
      state.muscleFilter = e.target.value;
      state.pageLimit = 24;
      renderExercisesSection();
    });
    document.getElementById("exGoalSelect").addEventListener("change", (e) => {
      state.goalFilter = e.target.value;
      state.pageLimit = 24;
      renderExercisesSection();
    });
    document.getElementById("exLevelSelect").addEventListener("change", (e) => {
      state.levelFilter = e.target.value;
      state.pageLimit = 24;
      renderExercisesSection();
    });
    document.getElementById("autoAnimateCardsToggle").addEventListener("change", (e) => {
      state.autoAnimateCards = e.target.checked;
      renderOverviewSection();
      renderExercisesSection();
      startCardAnimationLoop();
    });
    document.getElementById("bookmarksOnlyToggle").addEventListener("change", (e) => {
      state.bookmarksOnly = e.target.checked;
      state.pageLimit = 24;
      renderExercisesSection();
    });
    document.getElementById("resetFiltersBtn").addEventListener("click", () => {
      state.equipmentFilter = "all";
      state.muscleFilter = "all";
      state.goalFilter = "all";
      state.levelFilter = "all";
      state.searchQuery = "";
      state.bookmarksOnly = false;
      state.pageLimit = 24;
      document.getElementById("exSearchInput").value = "";
      document.getElementById("exMuscleSelect").value = "all";
      document.getElementById("exGoalSelect").value = "all";
      document.getElementById("exLevelSelect").value = "all";
      document.getElementById("bookmarksOnlyToggle").checked = false;
      renderExercisesSection();
    });
    document.getElementById("loadMoreExBtn").addEventListener("click", () => {
      state.pageLimit += 24;
      renderExercisesSection();
    });

    document.getElementById("muscleEquipFilter").addEventListener("change", (e) => {
      state.muscleEquipFilter = e.target.value;
      renderMuscleSection();
    });

    document.getElementById("setActiveCycleBtn").addEventListener("click", () => {
      let user = getActiveUser();
      if (!user) {
        openAuthModal();
        showToast("Sign in with a username first to save your active weekly cycle.");
        return;
      }
      user.activeScheduleId = state.selectedCycleId;
      user.onboarding = { ...defaultOnboarding(), ...(user.onboarding || {}), preferredSplit: state.selectedCycleId };
      saveDB();
      renderCyclesSection();
      renderOverviewSection();
      showToast("Active weekly cycle updated!");
    });

    // Check-in events
    document.getElementById("ciDate").addEventListener("change", renderCheckinSection);
    document.getElementById("ciSessionSelect").addEventListener("change", renderCheckinChecklist);
    document.getElementById("ciCheckAllBtn").addEventListener("click", () => {
      document.querySelectorAll(".ci-ex-check").forEach((cb) => { cb.checked = true; });
    });

    document.getElementById("checkinForm").addEventListener("submit", (e) => {
      e.preventDefault();
      let user = getActiveUser();
      if (!user) {
        openAuthModal();
        showToast("Enter a username first so your check-in is saved under your profile.");
        return;
      }
      const date = document.getElementById("ciDate").value || todayISO();
      const sel = document.getElementById("ciSessionSelect");
      const sessionKey = sel.value;
      const sessionLabel = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent : "Workout";
      const isRest = sessionKey === "custom:rest" || sessionLabel.toLowerCase().includes("rest");

      const completedExercises = [];
      const checks = document.querySelectorAll(".ci-ex-check");
      const logs = document.querySelectorAll(".ci-ex-log");
      checks.forEach((cb, i) => {
        if (cb.checked) {
          completedExercises.push({
            name: cb.dataset.exName,
            log: logs[i] ? logs[i].value.trim() : ""
          });
        }
      });

      user.checkins[date] = {
        date,
        sessionKey,
        sessionLabel,
        isRest,
        energy: Number(document.getElementById("ciEnergy").value || 4),
        weight: document.getElementById("ciWeight").value.trim(),
        notes: document.getElementById("ciNotes").value.trim(),
        completedExercises,
        savedAt: new Date().toISOString()
      };
      saveDB();
      renderCheckinSection();
      renderOverviewSection();
      showToast(`Daily check-in saved for ${date}!`);
    });

    // Modal animation controls & backdrop / Escape close
    document.getElementById("closeExModalBtn").addEventListener("click", closeExerciseModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeExerciseModal();
        document.getElementById("authModal").classList.add("hidden");
        document.getElementById("onboardingModal").classList.add("hidden");
      }
    });
    ["exerciseModal", "authModal", "onboardingModal"].forEach((id) => {
      const backdrop = document.getElementById(id);
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) {
          if (id === "exerciseModal") closeExerciseModal();
          else backdrop.classList.add("hidden");
        }
      });
    });
    document.getElementById("exAnimPlayBtn").addEventListener("click", () => {
      state.modalAnimPlaying = !state.modalAnimPlaying;
      if (state.modalVideoEl) {
        if (state.modalAnimPlaying) state.modalVideoEl.play().catch(() => {});
        else state.modalVideoEl.pause();
        document.getElementById("exAnimPlayBtn").textContent = state.modalAnimPlaying ? "Pause" : "Play";
      } else if (state.modalCanvasCtrl) {
        state.modalCanvasCtrl.setPlaying(state.modalAnimPlaying);
        document.getElementById("exAnimPlayBtn").textContent = state.modalAnimPlaying ? "Pause" : "Play";
      } else {
        renderModalAnimationStage();
      }
    });
    document.getElementById("exAnimModeBtn").addEventListener("click", () => {
      const ex = state.modalExercise;
      if (!ex) return;
      const modes = getAvailableModalModes(ex);
      if (modes.length > 1) {
        state.modalAnimMode = modes[(modes.indexOf(state.modalAnimMode) + 1) % modes.length];
      }
      renderModalAnimationStage();
    });
    document.getElementById("exFrameStepBtn").addEventListener("click", () => {
      state.modalAnimPlaying = false;
      state.modalCycle = state.modalCycle >= 0.4 && state.modalCycle <= 0.6 ? 0 : 0.5;
      if (state.modalVideoEl && Number.isFinite(state.modalVideoEl.duration) && state.modalVideoEl.duration > 0) {
        state.modalVideoEl.pause();
        state.modalVideoEl.currentTime = state.modalCycle * state.modalVideoEl.duration;
        updateScrubUI(state.modalCycle);
        document.getElementById("exAnimPlayBtn").textContent = "Play";
        document.getElementById("exFrameStepBtn").textContent = state.modalCycle >= 0.4 ? "Jump: Start" : "Jump: Peak";
      } else if (state.modalCanvasCtrl) {
        state.modalCanvasCtrl.setPlaying(false);
        state.modalCanvasCtrl.setCycle(state.modalCycle);
        updateScrubUI(state.modalCycle);
        document.getElementById("exAnimPlayBtn").textContent = "Play";
        document.getElementById("exFrameStepBtn").textContent = state.modalCycle >= 0.4 ? "Jump: Start" : "Jump: Peak";
      } else {
        renderModalAnimationStage();
      }
    });
    document.getElementById("exAnimScrub").addEventListener("input", (e) => {
      state.modalAnimPlaying = false;
      state.modalCycle = Number(e.target.value || 0) / 100;
      if (state.modalVideoEl && Number.isFinite(state.modalVideoEl.duration) && state.modalVideoEl.duration > 0) {
        state.modalVideoEl.pause();
        state.modalVideoEl.currentTime = state.modalCycle * state.modalVideoEl.duration;
      } else if (state.modalCanvasCtrl) {
        state.modalCanvasCtrl.setPlaying(false);
        state.modalCanvasCtrl.setCycle(state.modalCycle);
      }
      updateScrubUI(state.modalCycle);
      document.getElementById("exAnimPlayBtn").textContent = "Play";
    });
    document.getElementById("exAnimSpeedSelect").addEventListener("change", (e) => {
      state.modalSpeed = Number(e.target.value || 1);
      if (state.modalVideoEl) {
        state.modalVideoEl.playbackRate = state.modalSpeed;
      }
      if (state.modalCanvasCtrl) {
        state.modalCanvasCtrl.setSpeed(state.modalSpeed);
      }
    });
    document.getElementById("exModalBookmarkBtn").addEventListener("click", () => {
      const user = getActiveUser();
      if (!user) {
        openAuthModal();
        showToast("Sign in with a username to bookmark exercises.");
        return;
      }
      const id = state.modalExercise && state.modalExercise.id;
      if (!id) return;
      const idx = user.bookmarks.indexOf(id);
      if (idx >= 0) user.bookmarks.splice(idx, 1);
      else user.bookmarks.push(id);
      saveDB();
      document.getElementById("exModalBookmarkBtn").textContent = idx >= 0 ? "Bookmark Exercise" : "Bookmarked (Remove)";
      showToast(idx >= 0 ? "Removed from bookmarks." : "Exercise saved to bookmarks!");
    });
    document.getElementById("exModalLogTodayBtn").addEventListener("click", () => {
      const user = getActiveUser();
      if (!user) {
        openAuthModal();
        showToast("Sign in with a username to log workouts.");
        return;
      }
      const ex = state.modalExercise;
      if (!ex) return;
      const today = todayISO();
      if (!user.checkins[today]) {
        user.checkins[today] = {
          date: today,
          sessionKey: "custom:muscle",
          sessionLabel: "Custom Training Session",
          isRest: false,
          energy: 4,
          weight: "",
          notes: "",
          completedExercises: []
        };
      }
      if (!user.checkins[today].completedExercises.some((c) => c.name === ex.name)) {
        user.checkins[today].completedExercises.push({ name: ex.name, log: "" });
      }
      saveDB();
      showToast(`Added "${ex.name}" to today's check-in!`);
    });

    // Auth form + backup export/import
    document.getElementById("authForm").addEventListener("submit", (e) => {
      e.preventDefault();
      signInUsername(document.getElementById("authUsernameInput").value);
      document.getElementById("authUsernameInput").value = "";
    });
    document.getElementById("exportDataBtn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state.db, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ironatlas-profiles-${todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });
    document.getElementById("importDataInput").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result));
          if (imported && imported.users) {
            state.db = imported;
            saveDB();
            renderSavedProfilesList();
            renderOverviewSection();
            showToast("Profiles imported successfully!");
          }
        } catch (_) {
          showToast("Invalid JSON backup file.");
        }
      };
      reader.readAsText(file);
    });

    // Onboarding form submit + 1-click skip + live vitals listeners
    document.getElementById("onboardingForm").addEventListener("submit", (e) => {
      e.preventDefault();
      finalizeOnboarding({ skipOptional: false });
    });

    ["skipOptionalQuizBtn", "skipOptionalQuizFooterBtn"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener("click", () => finalizeOnboarding({ skipOptional: true }));
    });

    ["obAge", "obWeight", "obTargetWeight", "obHeightCm", "obHeightFt", "obHeightIn", "obRhr", "obBp", "obBodyFat", "obSleep", "obActivity", "obParqClearance", "obInjuryNotes"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", () => {
          readVitalsInputsIntoDraft();
          renderVitalsPreview();
        });
        el.addEventListener("change", () => {
          readVitalsInputsIntoDraft();
          renderVitalsPreview();
        });
      }
    });

    // Global click delegation
    document.addEventListener("click", (e) => {
      const openEx = e.target.closest("[data-open-ex]");
      if (openEx) {
        openExerciseModal(openEx.dataset.openEx);
        return;
      }

      const bm = e.target.closest("[data-bookmark-ex]");
      if (bm) {
        const user = getActiveUser();
        if (!user) {
          openAuthModal();
          showToast("Sign in with a username to bookmark exercises.");
          return;
        }
        const id = bm.dataset.bookmarkEx;
        const idx = user.bookmarks.indexOf(id);
        if (idx >= 0) user.bookmarks.splice(idx, 1);
        else user.bookmarks.push(id);
        saveDB();
        bm.textContent = idx >= 0 ? "Save" : "Saved";
        renderOverviewSection();
        return;
      }

      const eqChip = e.target.closest("[data-equip-filter]");
      if (eqChip) {
        state.equipmentFilter = eqChip.dataset.equipFilter;
        state.pageLimit = 24;
        renderExercisesSection();
        return;
      }

      const musGroupChip = e.target.closest("[data-select-muscle-group]");
      if (musGroupChip) {
        const grp = SIMPLE_GROUP_BY_ID.get(musGroupChip.dataset.selectMuscleGroup);
        if (grp) {
          state.selectedMuscleGroup = grp.id;
          state.selectedMuscle = grp.heroMuscle;
          renderMuscleSection();
        }
        return;
      }

      const musChip = e.target.closest("[data-select-muscle]");
      if (musChip) {
        state.selectedMuscleGroup = null;
        state.selectedMuscle = musChip.dataset.selectMuscle;
        renderMuscleSection();
        return;
      }

      const jumpMusGroup = e.target.closest("[data-jump-muscle-group]");
      if (jumpMusGroup) {
        const grp = SIMPLE_GROUP_BY_ID.get(jumpMusGroup.dataset.jumpMuscleGroup);
        if (grp) {
          state.selectedMuscleGroup = grp.id;
          state.selectedMuscle = grp.heroMuscle;
          switchTab("muscles");
        }
        return;
      }

      const jumpMus = e.target.closest("[data-jump-muscle]");
      if (jumpMus) {
        state.selectedMuscleGroup = null;
        state.selectedMuscle = jumpMus.dataset.jumpMuscle;
        switchTab("muscles");
        return;
      }

      const cycBtn = e.target.closest("[data-select-cycle]");
      if (cycBtn) {
        state.selectedCycleId = cycBtn.dataset.selectCycle;
        renderCyclesSection();
        return;
      }

      const ciJump = e.target.closest("[data-checkin-cycle]");
      if (ciJump) {
        let user = getActiveUser();
        if (user) {
          user.activeScheduleId = ciJump.dataset.checkinCycle;
          saveDB();
        }
        switchTab("checkin");
        const sel = document.getElementById("ciSessionSelect");
        sel.value = `cycle:${ciJump.dataset.checkinDayIdx}`;
        renderCheckinChecklist();
        return;
      }

      const delCi = e.target.closest("[data-delete-checkin]");
      if (delCi) {
        const user = getActiveUser();
        if (user && user.checkins) {
          delete user.checkins[delCi.dataset.deleteCheckin];
          saveDB();
          renderCheckinSection();
          renderOverviewSection();
          showToast("Check-in deleted.");
        }
        return;
      }

      const swUser = e.target.closest("[data-switch-user]");
      if (swUser) {
        signInUsername(swUser.dataset.switchUser);
        return;
      }

      const delUser = e.target.closest("[data-delete-user]");
      if (delUser) {
        const uname = delUser.dataset.deleteUser;
        delete state.db.users[uname];
        if (state.db.currentUser === uname) {
          state.db.currentUser = Object.keys(state.db.users)[0] || null;
        }
        saveDB();
        renderSavedProfilesList();
        renderOverviewSection();
        return;
      }

      const gTile = e.target.closest("[data-goal]");
      if (gTile) { readVitalsInputsIntoDraft(); state.quizDraft.goal = gTile.dataset.goal; syncQuizUI(); return; }
      const lTile = e.target.closest("[data-level]");
      if (lTile) { readVitalsInputsIntoDraft(); state.quizDraft.level = lTile.dataset.level; syncQuizUI(); return; }
      const dTile = e.target.closest("[data-days]");
      if (dTile) { readVitalsInputsIntoDraft(); state.quizDraft.days = dTile.dataset.days; syncQuizUI(); return; }
      const sTile = e.target.closest("[data-split]");
      if (sTile) {
        readVitalsInputsIntoDraft();
        const splitId = sTile.dataset.split;
        state.quizDraft.preferredSplit = splitId;
        if (splitId === "starter-full-body") state.quizDraft.days = "3";
        else if (splitId === "upper-lower-endurance") state.quizDraft.days = "4-5";
        else if (splitId === "arnold-6day" || splitId === "bro-6day" || splitId === "ppl-6day") state.quizDraft.days = "6";
        syncQuizUI();
        return;
      }
      const qTile = e.target.closest("[data-equip]");
      if (qTile) { readVitalsInputsIntoDraft(); state.quizDraft.equipmentAccess = qTile.dataset.equip; syncQuizUI(); return; }
      const genTile = e.target.closest("[data-gender]");
      if (genTile) { readVitalsInputsIntoDraft(); state.quizDraft.gender = genTile.dataset.gender; syncQuizUI(); return; }
      const wUnitBtn = e.target.closest("[data-weight-unit]");
      if (wUnitBtn) { switchWeightUnit(wUnitBtn.dataset.weightUnit); return; }
      const hUnitBtn = e.target.closest("[data-height-unit]");
      if (hUnitBtn) { switchHeightUnit(hUnitBtn.dataset.heightUnit); return; }

      if (e.target.closest("#editVitalsFromCardBtn")) {
        openOnboardingModal();
        const opt = document.getElementById("quizOptionalSection");
        if (opt && opt.scrollIntoView) opt.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      const injChip = e.target.closest("[data-injury-opt]");
      if (injChip) {
        readVitalsInputsIntoDraft();
        const id = injChip.dataset.injuryOpt;
        let arr = [...(state.quizDraft.injuries || [])];
        if (id === "none") {
          arr = arr.includes("none") ? [] : ["none"];
        } else {
          arr = arr.filter((x) => x !== "none");
          const idx = arr.indexOf(id);
          if (idx >= 0) arr.splice(idx, 1);
          else arr.push(id);
        }
        state.quizDraft.injuries = arr;
        syncQuizUI();
        return;
      }

      const qGrp = e.target.closest("[data-quiz-group]");
      if (qGrp) {
        readVitalsInputsIntoDraft();
        const grp = SIMPLE_GROUP_BY_ID.get(qGrp.dataset.quizGroup);
        if (grp) {
          const set = new Set(state.quizDraft.focusMuscles || []);
          const allIn = grp.muscles.every((m) => set.has(m));
          if (allIn) grp.muscles.forEach((m) => set.delete(m));
          else grp.muscles.forEach((m) => set.add(m));
          state.quizDraft.focusMuscles = Array.from(set);
          syncQuizUI();
        }
        return;
      }

      const qMus = e.target.closest("[data-quiz-muscle]");
      if (qMus) {
        readVitalsInputsIntoDraft();
        const m = qMus.dataset.quizMuscle;
        const arr = state.quizDraft.focusMuscles || [];
        const idx = arr.indexOf(m);
        if (idx >= 0) arr.splice(idx, 1);
        else arr.push(m);
        state.quizDraft.focusMuscles = arr;
        syncQuizUI();
        return;
      }
    });
  }

  function init() {
    applyTheme();
    populateMuscleDropdowns();
    const animToggle = document.getElementById("autoAnimateCardsToggle");
    if (animToggle) animToggle.checked = state.autoAnimateCards;
    bindEvents();
    const sched = getActiveSchedule();
    state.selectedCycleId = sched ? sched.id : "starter-full-body";
    renderOverviewSection();
    startCardAnimationLoop();

    if (!getActiveUser()) {
      openAuthModal();
    }
  }

  init();
})();
