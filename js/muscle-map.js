(function () {
  const MUSCLE_INFO = {
    chest: {
      title: "Chest (Pectoralis Major & Minor)",
      role: "Horizontal adduction, shoulder flexion, and pressing power.",
      aestheticCue: "Combine 30-deg incline dumbbell/barbell presses (8-12 reps) with cable crossovers or pec-deck flyes (12-20 reps) for full clavicular and sternal fullness.",
      strengthCue: "Prioritize flat/incline barbell bench press in 4-6 rep heavy sets with 2-3 min rest and scapular retraction.",
      equipment: ["Barbell", "Dumbbell", "Cable", "Machine (Pec Deck)"]
    },
    shoulders: {
      title: "Shoulders (Anterior, Lateral & Posterior Deltoids)",
      role: "Overhead pressing, lateral arm abduction, and shoulder joint stability.",
      aestheticCue: "Emphasize cable & dumbbell lateral raises (12-20 reps) and rear delt flyes to build wide 3D deltoid caps.",
      strengthCue: "Seated or standing barbell overhead press and Arnold press (5-8 reps) with strict core bracing.",
      equipment: ["Dumbbell", "Barbell", "Cable", "Machine"]
    },
    biceps: {
      title: "Biceps (Short Head, Long Head & Brachialis)",
      role: "Elbow flexion and forearm supination.",
      aestheticCue: "Mix stretched incline dumbbell curls, preacher curls (E-Z bar), and hammer curls across 8-15 reps.",
      strengthCue: "Strict barbell curls and heavy weighted chin-ups without torso swing.",
      equipment: ["Barbell", "Dumbbell", "E-Z Curl Bar", "Cable"]
    },
    triceps: {
      title: "Triceps (Long, Lateral & Medial Heads)",
      role: "Elbow extension and lockout power on all pressing lifts.",
      aestheticCue: "Pair overhead cable rope extensions (long head stretch) with rope/bar pushdowns and skullcrushers (10-15 reps).",
      strengthCue: "Close-grip barbell bench press, weighted dips, and E-Z bar skullcrushers (6-10 reps).",
      equipment: ["Cable", "E-Z Curl Bar", "Barbell", "Dumbbell", "Body Only"]
    },
    forearms: {
      title: "Forearms & Grip (Flexors, Extensors & Brachioradialis)",
      role: "Wrist flexion/extension, grip endurance, and elbow stabilization.",
      aestheticCue: "Train directly with Behind-the-Back Barbell Wrist Curls, Seated Wrist Curls, Plate Pinches, and Hammer Curls (12-20 reps).",
      strengthCue: "Heavy farmer carries, deadlifts without straps, plate pinches, and wrist roller work.",
      equipment: ["Barbell", "Dumbbell", "Other (Plates)", "Cable"]
    },
    lats: {
      title: "Lats (Latissimus Dorsi)",
      role: "Vertical & horizontal shoulder extension/adduction — creates the V-taper.",
      aestheticCue: "Full stretch at the top of lat pulldowns, pull-ups, and straight-arm cable pulldowns (10-15 reps).",
      strengthCue: "Weighted pull-ups and heavy chest-supported or barbell rows (5-8 reps).",
      equipment: ["Cable", "Body Only (Pull-Up Bar)", "Machine", "Dumbbell"]
    },
    "middle back": {
      title: "Middle Back (Rhomboids & Mid-Trapezius)",
      role: "Scapular retraction, posture support, and upper-back thickness.",
      aestheticCue: "Chest-supported rows, seated cable rows with a pause at the sternum, and face pulls (10-15 reps).",
      strengthCue: "Bent-over barbell rows and T-bar rows (6-10 reps).",
      equipment: ["Barbell", "Machine", "Cable", "Dumbbell"]
    },
    "lower back": {
      title: "Lower Back (Erector Spinae)",
      role: "Spinal extension, anti-flexion bracing, and hip-hinge stability.",
      aestheticCue: "Controlled back extensions and stiff-legged/Romanian deadlifts (10-12 reps).",
      strengthCue: "Conventional deadlifts and heavy barbell hinges (3-5 reps) with neutral spine.",
      equipment: ["Barbell", "Dumbbell", "Machine", "Body Only"]
    },
    traps: {
      title: "Trapezius (Upper & Mid Traps)",
      role: "Scapular elevation, upward rotation, and neck/shoulder yoke thickness.",
      aestheticCue: "Controlled dumbbell/barbell shrugs with 1-second peak pause and upright rows (12-15 reps).",
      strengthCue: "Heavy deadlifts, farmer's walks, and rack pulls.",
      equipment: ["Barbell", "Dumbbell", "Kettlebells"]
    },
    abdominals: {
      title: "Abdominals & Core (Rectus Abdominis & Obliques)",
      role: "Spinal flexion, anti-rotation, and trunk bracing under heavy loads.",
      aestheticCue: "Weighted cable crunches, hanging knee/leg raises, and decline reverse crunches (12-20 reps).",
      strengthCue: "Planks, ab-wheel rollouts, and heavy anti-rotation cable pallof presses.",
      equipment: ["Body Only", "Machine", "Cable", "Exercise Ball"]
    },
    quadriceps: {
      title: "Quadriceps (Vastus Lateralis, Medialis & Rectus Femoris)",
      role: "Knee extension and squat power.",
      aestheticCue: "Deep knee flexion on hack squats, leg press, Bulgarian split squats, and leg extensions (10-20 reps).",
      strengthCue: "Barbell back squats and front squats (4-8 reps, 2-3 min rest).",
      equipment: ["Barbell", "Machine", "Dumbbell"]
    },
    hamstrings: {
      title: "Hamstrings (Biceps Femoris, Semitendinosus & Semimembranosus)",
      role: "Hip extension and knee flexion.",
      aestheticCue: "Pair hip-hinges (RDLs) with seated and lying machine leg curls (10-15 reps).",
      strengthCue: "Heavy Romanian deadlifts and glute-ham raises (6-10 reps).",
      equipment: ["Barbell", "Machine", "Dumbbell"]
    },
    glutes: {
      title: "Glutes (Gluteus Maximus & Medius)",
      role: "Primary hip extensors and pelvic stabilizers.",
      aestheticCue: "Barbell hip thrusts, deep Bulgarian split squats, and cable kickbacks (8-15 reps).",
      strengthCue: "Heavy barbell squats, deadlifts, and hip thrusts.",
      equipment: ["Barbell", "Dumbbell", "Machine", "Cable"]
    },
    calves: {
      title: "Calves (Gastrocnemius & Soleus)",
      role: "Ankle plantarflexion and athletic spring.",
      aestheticCue: "Combine straight-knee standing calf raises (gastrocnemius) with bent-knee seated calf raises (soleus), 12-20 slow reps with full stretch.",
      strengthCue: "Heavy paused standing calf raises on Smith/calf machine.",
      equipment: ["Machine", "Barbell", "Dumbbell"]
    },
    adductors: {
      title: "Adductors (Inner Thigh)",
      role: "Hip adduction and squat stability.",
      aestheticCue: "Hip adduction machine, sumo squats, and wide-stance leg press (12-15 reps).",
      strengthCue: "Deep squats and lateral lunges.",
      equipment: ["Machine", "Barbell", "Bands"]
    },
    abductors: {
      title: "Abductors (Outer Hip / Glute Medius)",
      role: "Hip abduction and knee tracking alignment.",
      aestheticCue: "Seated hip abduction machine and banded lateral walks (15-20 reps).",
      strengthCue: "Single-leg split squats and lateral band resistance.",
      equipment: ["Machine", "Bands", "Body Only"]
    },
    neck: {
      title: "Neck Flexors & Extensors",
      role: "Cervical posture and contact-sport stability.",
      aestheticCue: "Light controlled neck flexion/extension movements (15-20 reps).",
      strengthCue: "Isometric manual or harness holds with strict control.",
      equipment: ["Body Only", "Other"]
    }
  };

  function renderMuscleMapHTML(selectedMuscle) {
    const activeSet = new Set(
      Array.isArray(selectedMuscle)
        ? selectedMuscle
        : selectedMuscle instanceof Set
          ? Array.from(selectedMuscle)
          : selectedMuscle
            ? [selectedMuscle]
            : []
    );
    const sel = (m) => (activeSet.has(m) ? "muscle-zone selected" : "muscle-zone");
    return `
      <div class="anatomy-views">
        <div class="anatomy-figure">
          <div style="font-size:0.74rem;font-weight:700;color:var(--text-muted);margin-bottom:0.25rem;">FRONT VIEW</div>
          <svg viewBox="0 0 180 340" aria-label="Front anatomy muscle selector">
            <!-- Head / Neck -->
            <circle cx="90" cy="24" r="14" fill="#334155"/>
            <rect data-muscle="neck" class="${sel("neck")}" x="82" y="38" width="16" height="12" rx="4"><title>Neck</title></rect>
            <!-- Traps Front -->
            <polygon data-muscle="traps" class="${sel("traps")}" points="62,54 82,46 82,58 56,60"><title>Traps</title></polygon>
            <polygon data-muscle="traps" class="${sel("traps")}" points="118,54 98,46 98,58 124,60"><title>Traps</title></polygon>
            <!-- Shoulders -->
            <ellipse data-muscle="shoulders" class="${sel("shoulders")}" cx="49" cy="68" rx="13" ry="11"><title>Shoulders</title></ellipse>
            <ellipse data-muscle="shoulders" class="${sel("shoulders")}" cx="131" cy="68" rx="13" ry="11"><title>Shoulders</title></ellipse>
            <!-- Chest -->
            <path data-muscle="chest" class="${sel("chest")}" d="M60,58 L88,60 L88,92 L62,88 Z"><title>Chest</title></path>
            <path data-muscle="chest" class="${sel("chest")}" d="M120,58 L92,60 L92,92 L118,88 Z"><title>Chest</title></path>
            <!-- Biceps -->
            <rect data-muscle="biceps" class="${sel("biceps")}" x="36" y="80" width="15" height="38" rx="7"><title>Biceps</title></rect>
            <rect data-muscle="biceps" class="${sel("biceps")}" x="129" y="80" width="15" height="38" rx="7"><title>Biceps</title></rect>
            <!-- Forearms -->
            <rect data-muscle="forearms" class="${sel("forearms")}" x="31" y="122" width="13" height="44" rx="6"><title>Forearms</title></rect>
            <rect data-muscle="forearms" class="${sel("forearms")}" x="136" y="122" width="13" height="44" rx="6"><title>Forearms</title></rect>
            <!-- Abs -->
            <rect data-muscle="abdominals" class="${sel("abdominals")}" x="71" y="95" width="38" height="62" rx="8"><title>Abdominals</title></rect>
            <!-- Abductors / Adductors -->
            <rect data-muscle="abductors" class="${sel("abductors")}" x="56" y="162" width="12" height="34" rx="5"><title>Abductors</title></rect>
            <rect data-muscle="abductors" class="${sel("abductors")}" x="112" y="162" width="12" height="34" rx="5"><title>Abductors</title></rect>
            <polygon data-muscle="adductors" class="${sel("adductors")}" points="78,166 88,166 85,222 76,204"><title>Adductors</title></polygon>
            <polygon data-muscle="adductors" class="${sel("adductors")}" points="92,166 102,166 104,204 95,222"><title>Adductors</title></polygon>
            <!-- Quadriceps -->
            <rect data-muscle="quadriceps" class="${sel("quadriceps")}" x="60" y="168" width="21" height="72" rx="9"><title>Quadriceps</title></rect>
            <rect data-muscle="quadriceps" class="${sel("quadriceps")}" x="99" y="168" width="21" height="72" rx="9"><title>Quadriceps</title></rect>
            <!-- Calves front view -->
            <rect data-muscle="calves" class="${sel("calves")}" x="62" y="250" width="17" height="64" rx="7"><title>Calves</title></rect>
            <rect data-muscle="calves" class="${sel("calves")}" x="101" y="250" width="17" height="64" rx="7"><title>Calves</title></rect>
          </svg>
        </div>

        <div class="anatomy-figure">
          <div style="font-size:0.74rem;font-weight:700;color:var(--text-muted);margin-bottom:0.25rem;">BACK VIEW</div>
          <svg viewBox="0 0 180 340" aria-label="Back anatomy muscle selector">
            <circle cx="90" cy="24" r="14" fill="#334155"/>
            <rect data-muscle="neck" class="${sel("neck")}" x="82" y="38" width="16" height="12" rx="4"><title>Neck</title></rect>
            <!-- Traps -->
            <polygon data-muscle="traps" class="${sel("traps")}" points="60,54 90,44 120,54 96,92 84,92"><title>Traps</title></polygon>
            <!-- Rear Shoulders -->
            <ellipse data-muscle="shoulders" class="${sel("shoulders")}" cx="49" cy="68" rx="13" ry="11"><title>Shoulders</title></ellipse>
            <ellipse data-muscle="shoulders" class="${sel("shoulders")}" cx="131" cy="68" rx="13" ry="11"><title>Shoulders</title></ellipse>
            <!-- Triceps -->
            <rect data-muscle="triceps" class="${sel("triceps")}" x="36" y="80" width="15" height="38" rx="7"><title>Triceps</title></rect>
            <rect data-muscle="triceps" class="${sel("triceps")}" x="129" y="80" width="15" height="38" rx="7"><title>Triceps</title></rect>
            <!-- Forearms -->
            <rect data-muscle="forearms" class="${sel("forearms")}" x="31" y="122" width="13" height="44" rx="6"><title>Forearms</title></rect>
            <rect data-muscle="forearms" class="${sel("forearms")}" x="136" y="122" width="13" height="44" rx="6"><title>Forearms</title></rect>
            <!-- Lats -->
            <polygon data-muscle="lats" class="${sel("lats")}" points="58,82 78,86 78,128 62,118"><title>Lats</title></polygon>
            <polygon data-muscle="lats" class="${sel("lats")}" points="122,82 102,86 102,128 118,118"><title>Lats</title></polygon>
            <!-- Middle Back -->
            <rect data-muscle="middle back" class="${sel("middle back")}" x="78" y="88" width="24" height="36" rx="5"><title>Middle Back</title></rect>
            <!-- Lower Back -->
            <rect data-muscle="lower back" class="${sel("lower back")}" x="74" y="126" width="32" height="30" rx="6"><title>Lower Back</title></rect>
            <!-- Glutes -->
            <ellipse data-muscle="glutes" class="${sel("glutes")}" cx="75" cy="176" rx="16" ry="18"><title>Glutes</title></ellipse>
            <ellipse data-muscle="glutes" class="${sel("glutes")}" cx="105" cy="176" rx="16" ry="18"><title>Glutes</title></ellipse>
            <!-- Hamstrings -->
            <rect data-muscle="hamstrings" class="${sel("hamstrings")}" x="61" y="196" width="20" height="50" rx="8"><title>Hamstrings</title></rect>
            <rect data-muscle="hamstrings" class="${sel("hamstrings")}" x="99" y="196" width="20" height="50" rx="8"><title>Hamstrings</title></rect>
            <!-- Calves -->
            <ellipse data-muscle="calves" class="${sel("calves")}" cx="71" cy="276" rx="10" ry="26"><title>Calves</title></ellipse>
            <ellipse data-muscle="calves" class="${sel("calves")}" cx="109" cy="276" rx="10" ry="26"><title>Calves</title></ellipse>
          </svg>
        </div>
      </div>`;
  }

  window.MuscleMap = {
    MUSCLE_INFO,
    renderMuscleMapHTML
  };
})();
