window.WORKOUT_SCHEDULES = [
  {
    id: "starter-full-body",
    name: "Starter Full-Body Weekly Cycle",
    shortName: "Starter Full-Body",
    badge: "Beginner Recommended",
    daysPerWeek: 3,
    goalTags: ["starter", "fat-loss", "aesthetic", "strength"],
    levelTags: ["beginner"],
    summary: "Ideal for starting up: 3 balanced full-body gym sessions alternating with active recovery and mobility so every muscle is trained 3x/week without burnout.",
    days: [
      {
        day: "Day 1 (Mon)",
        focus: "Full Body A — Squat, Push & Vertical Pull",
        type: "resistance",
        target: "Total Body Foundation (Quads, Chest, Lats, Shoulders, Core)",
        exercises: [
          { name: "Goblet Squat (or Leg Press)", exerciseId: "Goblet_Squat", sets: "3 sets × 10-12 reps", rest: "90s", equipment: "dumbbell" },
          { name: "Dumbbell Bench Press", exerciseId: "Dumbbell_Bench_Press", sets: "3 sets × 8-12 reps", rest: "90s", equipment: "dumbbell" },
          { name: "Wide-Grip Lat Pulldown", exerciseId: "Wide-Grip_Lat_Pulldown", sets: "3 sets × 10-12 reps", rest: "90s", equipment: "cable" },
          { name: "Dumbbell Shoulder Press", exerciseId: "Dumbbell_Shoulder_Press", sets: "2-3 sets × 10-12 reps", rest: "90s", equipment: "dumbbell" },
          { name: "Plank", exerciseId: "Plank", sets: "3 sets × 30-45s", rest: "60s", equipment: "body only" }
        ]
      },
      {
        day: "Day 2 (Tue)",
        focus: "Active Recovery & Mobility",
        type: "recovery",
        target: "Low-impact blood flow, hip & thoracic mobility",
        exercises: [
          { name: "Brisk Incline Walk or Stationary Cycle (25-30 min @ 60-65% MHR)", exerciseId: "Walking_Treadmill", sets: "25-30 min", rest: "N/A", equipment: "machine" },
          { name: "Cat-Cow & Thoracic Mobility", exerciseId: "Cat_Stretch", sets: "2 sets × 8-10 reps", rest: "30s", equipment: "body only" }
        ]
      },
      {
        day: "Day 3 (Wed)",
        focus: "Full Body B — Hinge, Incline & Row",
        type: "resistance",
        target: "Posterior Chain, Upper Chest, Mid-Back & Arms",
        exercises: [
          { name: "Dumbbell Romanian / Stiff-Legged Deadlift", exerciseId: "Stiff-Legged_Dumbbell_Deadlift", sets: "3 sets × 10-12 reps", rest: "90s", equipment: "dumbbell" },
          { name: "Incline Dumbbell Press", exerciseId: "Incline_Dumbbell_Press", sets: "3 sets × 10-12 reps", rest: "90s", equipment: "dumbbell" },
          { name: "Seated Cable Rows", exerciseId: "Seated_Cable_Rows", sets: "3 sets × 10-12 reps", rest: "90s", equipment: "cable" },
          { name: "Side Lateral Raise", exerciseId: "Side_Lateral_Raise", sets: "3 sets × 12-15 reps", rest: "60s", equipment: "dumbbell" },
          { name: "Triceps Pushdown", exerciseId: "Triceps_Pushdown", sets: "2 sets × 12-15 reps", rest: "60s", equipment: "cable" },
          { name: "Dumbbell Bicep Curl", exerciseId: "Dumbbell_Bicep_Curl", sets: "2 sets × 12-15 reps", rest: "60s", equipment: "dumbbell" }
        ]
      },
      {
        day: "Day 4 (Thu)",
        focus: "Rest & Core Stability",
        type: "recovery",
        target: "Systemic recovery & gentle core bracing",
        exercises: [
          { name: "Hanging Knee Raise (or Lying Crunch)", exerciseId: "Hanging_Leg_Raise", sets: "3 sets × 10-12 reps", rest: "60s", equipment: "body only" },
          { name: "Light Walk & Stretching", exerciseId: "Walking_Treadmill", sets: "20 min", rest: "N/A", equipment: "body only" }
        ]
      },
      {
        day: "Day 5 (Fri)",
        focus: "Full Body C — Unilateral Legs, Fly & Back",
        type: "resistance",
        target: "Balance, Glutes, Hamstrings, Chest & Forearms",
        exercises: [
          { name: "Leg Press", exerciseId: "Leg_Press", sets: "3 sets × 10-12 reps", rest: "90s", equipment: "machine" },
          { name: "Butterfly (Pec Deck Fly)", exerciseId: "Butterfly", sets: "3 sets × 12-15 reps", rest: "60-90s", equipment: "machine" },
          { name: "One-Arm Dumbbell Row", exerciseId: "One-Arm_Dumbbell_Row", sets: "3 sets × 10-12 reps", rest: "90s", equipment: "dumbbell" },
          { name: "Lying Leg Curls", exerciseId: "Lying_Leg_Curls", sets: "3 sets × 12-15 reps", rest: "60-90s", equipment: "machine" },
          { name: "Standing Calf Raises", exerciseId: "Standing_Calf_Raises", sets: "3 sets × 12-20 reps", rest: "60s", equipment: "machine" },
          { name: "Hammer Curls", exerciseId: "Hammer_Curls", sets: "2-3 sets × 12-15 reps", rest: "60s", equipment: "dumbbell" }
        ]
      },
      {
        day: "Day 6 (Sat)",
        focus: "Light Conditioning & Forearm Finisher",
        type: "endurance",
        target: "Aerobic base, grip strength & forearm control",
        exercises: [
          { name: "Steady-State Cardio (Bike / Row / Elliptical)", exerciseId: "Bicycling_Stationary", sets: "25-35 min @ 65% MHR", rest: "N/A", equipment: "machine" },
          { name: "Standing Behind-The-Back Barbell Wrist Curl", exerciseId: "Standing_Palms-Up_Barbell_Behind_The_Back_Wrist_Curl", sets: "3 sets × 12-15 reps", rest: "60s", equipment: "barbell" },
          { name: "Seated Barbell Wrist Curl", exerciseId: "Seated_Palm-Up_Barbell_Wrist_Curl", sets: "3 sets × 12-15 reps", rest: "60s", equipment: "barbell" },
          { name: "Plate Pinch / Forearm Hold", exerciseId: "Plate_Pinch", sets: "2-3 sets × 30s hold", rest: "60s", equipment: "other" }
        ]
      },
      {
        day: "Day 7 (Sun)",
        focus: "Complete Systemic Rest",
        type: "rest",
        target: "Full muscle repair, hydration & sleep recovery",
        exercises: []
      }
    ]
  },
  {
    id: "ppl-6day",
    name: "Six-Day Push / Pull / Legs (Phase A Heavy + Phase B Hypertrophy)",
    shortName: "6-Day PPL (A/B)",
    badge: "Strength + Hypertrophy",
    daysPerWeek: 6,
    goalTags: ["strength", "aesthetic"],
    levelTags: ["intermediate", "advanced"],
    summary: "Table 1 & Table 2 schedule: Days 1-3 focus on heavy mechanical tension; Days 4-6 focus on hypertrophy and isolation.",
    days: [
      {
        day: "Day 1",
        focus: "Push A — Heavy Anterior Pressing",
        type: "resistance",
        target: "Chest, Anterior Delts & Triceps (Heavy Tension)",
        exercises: [
          { name: "Barbell Bench Press", exerciseId: "Barbell_Bench_Press_-_Medium_Grip", sets: "4 sets × 5-8 reps", rest: "2-3 min", equipment: "barbell" },
          { name: "Seated Overhead Dumbbell Press", exerciseId: "Seated_Dumbbell_Press", sets: "3 sets × 6-10 reps", rest: "2 min", equipment: "dumbbell" },
          { name: "Incline Dumbbell Press", exerciseId: "Incline_Dumbbell_Press", sets: "3 sets × 8-10 reps", rest: "2 min", equipment: "dumbbell" },
          { name: "Dumbbell Lateral Raises", exerciseId: "Side_Lateral_Raise", sets: "3 sets × 12-15 reps", rest: "60-90s", equipment: "dumbbell" },
          { name: "Cable Triceps Pushdown", exerciseId: "Triceps_Pushdown", sets: "3 sets × 10-15 reps", rest: "60-90s", equipment: "cable" }
        ]
      },
      {
        day: "Day 2",
        focus: "Pull A — Heavy Hinge & Vertical Pull",
        type: "resistance",
        target: "Posterior Chain, Lats, Rear Delts & Biceps",
        exercises: [
          { name: "Conventional Deadlift", exerciseId: "Barbell_Deadlift", sets: "3 sets × 3-5 reps", rest: "3 min", equipment: "barbell" },
          { name: "Weighted Pull-ups (or Lat Pulldown)", exerciseId: "Pullups", sets: "4 sets × 6-10 reps", rest: "2 min", equipment: "body only" },
          { name: "Barbell Bent-Over Row", exerciseId: "Bent_Over_Barbell_Row", sets: "3 sets × 6-10 reps", rest: "2 min", equipment: "barbell" },
          { name: "Cable Face Pulls", exerciseId: "Face_Pull", sets: "3 sets × 12-15 reps", rest: "60-90s", equipment: "cable" },
          { name: "Barbell Biceps Curl", exerciseId: "Barbell_Curl", sets: "3 sets × 8-10 reps", rest: "60-90s", equipment: "barbell" }
        ]
      },
      {
        day: "Day 3",
        focus: "Legs A — Anterior Chain & Core (Quad Focus)",
        type: "resistance",
        target: "Quads, Hamstrings, Calves & Abs (Standard Heavy/Moderate Defaults)",
        exercises: [
          { name: "Barbell Back Squat", exerciseId: "Barbell_Squat", sets: "4 sets × 5-8 reps (suggested)", rest: "2-3 min", equipment: "barbell" },
          { name: "Romanian Deadlift (RDL)", exerciseId: "Romanian_Deadlift", sets: "3 sets × 8-10 reps (suggested)", rest: "2 min", equipment: "barbell" },
          { name: "Machine Leg Press", exerciseId: "Leg_Press", sets: "3 sets × 10-12 reps (suggested)", rest: "2 min", equipment: "machine" },
          { name: "Lying Leg Curls", exerciseId: "Lying_Leg_Curls", sets: "3 sets × 10-15 reps (suggested)", rest: "60-90s", equipment: "machine" },
          { name: "Standing Calf Raise", exerciseId: "Standing_Calf_Raises", sets: "4 sets × 12-15 reps (suggested)", rest: "60s", equipment: "machine" },
          { name: "Hanging Knee-Ups", exerciseId: "Hanging_Leg_Raise", sets: "3 sets × 12-15 reps (suggested)", rest: "60s", equipment: "body only" }
        ]
      },
      {
        day: "Day 4",
        focus: "Push B — Hypertrophy & Isolation",
        type: "resistance",
        target: "Upper Chest, Side Delts & Long-Head Triceps",
        exercises: [
          { name: "Incline Barbell Press", exerciseId: "Barbell_Incline_Bench_Press_-_Medium_Grip", sets: "3 sets × 8-12 reps", rest: "2 min", equipment: "barbell" },
          { name: "Machine Chest Fly (Pec Deck)", exerciseId: "Butterfly", sets: "3 sets × 12-20 reps", rest: "90s", equipment: "machine" },
          { name: "Arnold Press (Dumbbell)", exerciseId: "Arnold_Dumbbell_Press", sets: "3 sets × 8-12 reps", rest: "2 min", equipment: "dumbbell" },
          { name: "Cable Lateral Raises", exerciseId: "Cable_Seated_Lateral_Raise", sets: "3 sets × 15-20 reps", rest: "60s", equipment: "cable" },
          { name: "Overhead Triceps Extension", exerciseId: "Cable_Rope_Overhead_Triceps_Extension", sets: "3 sets × 10-15 reps", rest: "60-90s", equipment: "cable" }
        ]
      },
      {
        day: "Day 5",
        focus: "Pull B — Horizontal Pull (Thickness)",
        type: "resistance",
        target: "Mid-Back Thickness, Lats, Rear Delts & Biceps",
        exercises: [
          { name: "Chest-Supported Machine Row", exerciseId: "Leverage_Iso_Row", sets: "3 sets × 8-12 reps", rest: "2 min", equipment: "machine" },
          { name: "Lat Pulldown (Neutral Grip)", exerciseId: "V-Bar_Pulldown", sets: "3 sets × 10-12 reps", rest: "2 min", equipment: "cable" },
          { name: "Single-Arm Dumbbell Row", exerciseId: "One-Arm_Dumbbell_Row", sets: "3 sets × 10-12 reps", rest: "90s", equipment: "dumbbell" },
          { name: "Rear Delt Machine Fly", exerciseId: "Reverse_Machine_Flyes", sets: "3 sets × 12-15 reps", rest: "60-90s", equipment: "machine" },
          { name: "Incline Dumbbell Curl", exerciseId: "Incline_Dumbbell_Curl", sets: "3 sets × 10-12 reps", rest: "60-90s", equipment: "dumbbell" }
        ]
      },
      {
        day: "Day 6",
        focus: "Legs B — Posterior Chain & Core (Glute/Ham)",
        type: "resistance",
        target: "Glutes, Hamstrings, Quads, Calves & Lower Abs",
        exercises: [
          { name: "Front Squat or Hack Squat", exerciseId: "Front_Barbell_Squat", sets: "4 sets × 6-10 reps", rest: "2-3 min", equipment: "barbell" },
          { name: "Barbell Hip Thrust", exerciseId: "Barbell_Hip_Thrust", sets: "3 sets × 8-12 reps", rest: "2 min", equipment: "barbell" },
          { name: "Dumbbell Bulgarian Split Squat", exerciseId: "Split_Squat_with_Dumbbells", sets: "3 sets × 8-12 reps", rest: "90s", equipment: "dumbbell" },
          { name: "Seated Machine Leg Curl", exerciseId: "Seated_Leg_Curl", sets: "3 sets × 12-15 reps", rest: "60-90s", equipment: "machine" },
          { name: "Seated Calf Raise", exerciseId: "Seated_Calf_Raise", sets: "4 sets × 12-20 reps", rest: "60s", equipment: "machine" },
          { name: "Decline Reverse Crunches", exerciseId: "Decline_Reverse_Crunch", sets: "3 sets × 12-15 reps", rest: "60-90s", equipment: "body only" }
        ]
      },
      {
        day: "Day 7",
        focus: "Rest — Systemic Recovery",
        type: "rest",
        target: "Active Recovery / Mobility",
        exercises: []
      }
    ]
  },
  {
    id: "arnold-6day",
    name: "Six-Day Arnold Split Structure",
    shortName: "6-Day Arnold Split",
    badge: "Classic Aesthetic",
    daysPerWeek: 6,
    goalTags: ["aesthetic"],
    levelTags: ["intermediate", "advanced"],
    summary: "Table 3 schedule: Antagonist Chest & Back pairing, dedicated Shoulders & Arms volume, and Legs twice weekly with Thursday-Saturday exercise rotations.",
    days: [
      {
        day: "Monday",
        focus: "Chest & Back",
        type: "resistance",
        target: "Heavy Compound Antagonist Superset Style",
        exercises: [
          { name: "Flat Barbell Bench Press", exerciseId: "Barbell_Bench_Press_-_Medium_Grip", sets: "4 sets × 6-8 reps", rest: "2 min", equipment: "barbell" },
          { name: "Weighted Pull-Ups", exerciseId: "Pullups", sets: "4 sets × 6-10 reps", rest: "2 min", equipment: "body only" },
          { name: "Incline Dumbbell Press", exerciseId: "Incline_Dumbbell_Press", sets: "3 sets × 8-12 reps", rest: "90s", equipment: "dumbbell" },
          { name: "Bent-Over Barbell Row", exerciseId: "Bent_Over_Barbell_Row", sets: "3 sets × 8-10 reps", rest: "90s", equipment: "barbell" },
          { name: "Dumbbell Pullovers", exerciseId: "Bent-Arm_Dumbbell_Pullover", sets: "3 sets × 12-15 reps", rest: "60-90s", equipment: "dumbbell" }
        ]
      },
      {
        day: "Tuesday",
        focus: "Shoulders & Arms",
        type: "resistance",
        target: "3D Delts, Biceps, Triceps & Forearms",
        exercises: [
          { name: "Seated Overhead Press", exerciseId: "Seated_Barbell_Military_Press", sets: "4 sets × 8-10 reps", rest: "2 min", equipment: "barbell" },
          { name: "Lateral Raises", exerciseId: "Side_Lateral_Raise", sets: "4 sets × 12-15 reps", rest: "60-90s", equipment: "dumbbell" },
          { name: "Barbell Biceps Curl", exerciseId: "Barbell_Curl", sets: "3 sets × 8-12 reps", rest: "60-90s", equipment: "barbell" },
          { name: "Skullcrushers (Lying Triceps Ext)", exerciseId: "Lying_Triceps_Press", sets: "3 sets × 8-12 reps", rest: "60-90s", equipment: "e-z curl bar" },
          { name: "Hammer Curls", exerciseId: "Hammer_Curls", sets: "3 sets × 10-15 reps", rest: "60s", equipment: "dumbbell" }
        ]
      },
      {
        day: "Wednesday",
        focus: "Legs",
        type: "resistance",
        target: "Quads, Hamstrings & Calves",
        exercises: [
          { name: "Back Squats", exerciseId: "Barbell_Squat", sets: "4 sets × 6-8 reps", rest: "2-3 min", equipment: "barbell" },
          { name: "Leg Press", exerciseId: "Leg_Press", sets: "3 sets × 10-12 reps", rest: "2 min", equipment: "machine" },
          { name: "Romanian Deadlifts", exerciseId: "Romanian_Deadlift", sets: "4 sets × 8-10 reps", rest: "2 min", equipment: "barbell" },
          { name: "Leg Extensions", exerciseId: "Leg_Extensions", sets: "3 sets × 15-20 reps", rest: "60s", equipment: "machine" },
          { name: "Standing Calf Raises", exerciseId: "Standing_Calf_Raises", sets: "4 sets × 15-20 reps", rest: "60s", equipment: "machine" }
        ]
      },
      {
        day: "Thursday",
        focus: "Chest & Back (Variation Rotation)",
        type: "resistance",
        target: "Match Monday volume parameters for progressive overload",
        exercises: [
          { name: "Incline Barbell Press", exerciseId: "Barbell_Incline_Bench_Press_-_Medium_Grip", sets: "4 sets × 6-8 reps", rest: "2 min", equipment: "barbell" },
          { name: "T-Bar Rows", exerciseId: "T-Bar_Row_with_Handle", sets: "3 sets × 8-10 reps", rest: "90s", equipment: "barbell" },
          { name: "Cable Crossovers", exerciseId: "Cable_Crossover", sets: "3 sets × 12-15 reps", rest: "60-90s", equipment: "cable" },
          { name: "Lat Pulldowns", exerciseId: "Wide-Grip_Lat_Pulldown", sets: "4 sets × 6-10 reps", rest: "2 min", equipment: "cable" }
        ]
      },
      {
        day: "Friday",
        focus: "Shoulders & Arms (Variation Rotation)",
        type: "resistance",
        target: "Match Tuesday volume parameters",
        exercises: [
          { name: "Arnold Press", exerciseId: "Arnold_Dumbbell_Press", sets: "4 sets × 8-10 reps", rest: "2 min", equipment: "dumbbell" },
          { name: "Cable Lateral Raises", exerciseId: "Cable_Seated_Lateral_Raise", sets: "4 sets × 12-15 reps", rest: "60s", equipment: "cable" },
          { name: "Preacher Curls", exerciseId: "Preacher_Curl", sets: "3 sets × 8-12 reps", rest: "60-90s", equipment: "e-z curl bar" },
          { name: "Triceps Pushdowns", exerciseId: "Triceps_Pushdown", sets: "3 sets × 10-15 reps", rest: "60-90s", equipment: "cable" }
        ]
      },
      {
        day: "Saturday",
        focus: "Legs (Variation Rotation)",
        type: "resistance",
        target: "Match Wednesday volume parameters",
        exercises: [
          { name: "Front Squats", exerciseId: "Front_Barbell_Squat", sets: "4 sets × 6-8 reps", rest: "2-3 min", equipment: "barbell" },
          { name: "Bulgarian Split Squats", exerciseId: "Split_Squat_with_Dumbbells", sets: "3 sets × 10-12 reps", rest: "90s", equipment: "dumbbell" },
          { name: "Lying Leg Curls", exerciseId: "Lying_Leg_Curls", sets: "4 sets × 10-12 reps", rest: "90s", equipment: "machine" },
          { name: "Seated Calf Raises", exerciseId: "Seated_Calf_Raise", sets: "4 sets × 15-20 reps", rest: "60s", equipment: "machine" }
        ]
      },
      {
        day: "Sunday",
        focus: "Rest",
        type: "rest",
        target: "Complete Systemic Rest",
        exercises: []
      }
    ]
  },
  {
    id: "bro-6day",
    name: "Six-Day Bro Split Structure",
    shortName: "6-Day Bro Split",
    badge: "Single-Bodypart Focus",
    daysPerWeek: 6,
    goalTags: ["aesthetic"],
    levelTags: ["intermediate", "advanced"],
    summary: "Table 4 schedule: Dedicated daily focus per muscle group with maximum local pump and isolation detail.",
    days: [
      {
        day: "Monday",
        focus: "Chest",
        type: "resistance",
        target: "Full Pectoral Development",
        exercises: [
          { name: "Bench Press", exerciseId: "Barbell_Bench_Press_-_Medium_Grip", sets: "4 sets × 8-10 reps", rest: "2 min", equipment: "barbell" },
          { name: "Incline Dumbbell Press", exerciseId: "Incline_Dumbbell_Press", sets: "3 sets × 8-12 reps", rest: "90s", equipment: "dumbbell" },
          { name: "Chest Dips", exerciseId: "Dips_-_Chest_Version", sets: "3 sets × 8-12 reps", rest: "90s", equipment: "body only" },
          { name: "Pec Deck Fly", exerciseId: "Butterfly", sets: "3 sets × 12-15 reps", rest: "60s", equipment: "machine" }
        ]
      },
      {
        day: "Tuesday",
        focus: "Back",
        type: "resistance",
        target: "Back Width & Thickness",
        exercises: [
          { name: "Deadlift", exerciseId: "Barbell_Deadlift", sets: "3 sets × 5-8 reps", rest: "3 min", equipment: "barbell" },
          { name: "Lat Pulldown", exerciseId: "Wide-Grip_Lat_Pulldown", sets: "4 sets × 8-12 reps", rest: "90s", equipment: "cable" },
          { name: "T-Bar Row", exerciseId: "T-Bar_Row_with_Handle", sets: "3 sets × 8-12 reps", rest: "90s", equipment: "barbell" },
          { name: "Straight-Arm Pulldown", exerciseId: "Straight-Arm_Pulldown", sets: "3 sets × 12-15 reps", rest: "60s", equipment: "cable" }
        ]
      },
      {
        day: "Wednesday",
        focus: "Legs (Quads)",
        type: "resistance",
        target: "Quadriceps Emphasis",
        exercises: [
          { name: "Back Squat", exerciseId: "Barbell_Squat", sets: "4 sets × 6-10 reps", rest: "2-3 min", equipment: "barbell" },
          { name: "Leg Press", exerciseId: "Leg_Press", sets: "3 sets × 10-12 reps", rest: "2 min", equipment: "machine" },
          { name: "Walking Lunges", exerciseId: "Dumbbell_Lunges", sets: "3 sets × 10-12 reps/leg", rest: "90s", equipment: "dumbbell" },
          { name: "Leg Extensions", exerciseId: "Leg_Extensions", sets: "3 sets × 15-20 reps", rest: "60s", equipment: "machine" }
        ]
      },
      {
        day: "Thursday",
        focus: "Shoulders",
        type: "resistance",
        target: "Anterior, Lateral & Rear Delts",
        exercises: [
          { name: "Overhead Press", exerciseId: "Standing_Military_Press", sets: "4 sets × 6-10 reps", rest: "2 min", equipment: "barbell" },
          { name: "Lateral Raises", exerciseId: "Side_Lateral_Raise", sets: "4 sets × 12-15 reps", rest: "60s", equipment: "dumbbell" },
          { name: "Front Raises", exerciseId: "Front_Dumbbell_Raise", sets: "3 sets × 12-15 reps", rest: "60s", equipment: "dumbbell" },
          { name: "Reverse Pec Deck", exerciseId: "Reverse_Machine_Flyes", sets: "3 sets × 12-15 reps", rest: "60s", equipment: "machine" }
        ]
      },
      {
        day: "Friday",
        focus: "Arms",
        type: "resistance",
        target: "Biceps, Triceps & Forearm Support",
        exercises: [
          { name: "Barbell Curls", exerciseId: "Barbell_Curl", sets: "3 sets × 8-12 reps", rest: "60-90s", equipment: "barbell" },
          { name: "Skullcrushers", exerciseId: "Lying_Triceps_Press", sets: "3 sets × 8-12 reps", rest: "60-90s", equipment: "e-z curl bar" },
          { name: "Preacher Curls", exerciseId: "Preacher_Curl", sets: "3 sets × 10-12 reps", rest: "60s", equipment: "e-z curl bar" },
          { name: "Triceps Pushdowns", exerciseId: "Triceps_Pushdown", sets: "3 sets × 12-15 reps", rest: "60s", equipment: "cable" }
        ]
      },
      {
        day: "Saturday",
        focus: "Legs (Ham/Glute)",
        type: "resistance",
        target: "Hamstrings & Glute Posterior Chain",
        exercises: [
          { name: "Romanian Deadlift", exerciseId: "Romanian_Deadlift", sets: "4 sets × 8-10 reps", rest: "2 min", equipment: "barbell" },
          { name: "Hip Thrusts", exerciseId: "Barbell_Hip_Thrust", sets: "3 sets × 8-12 reps", rest: "2 min", equipment: "barbell" },
          { name: "Glute Ham Raises", exerciseId: "Glute_Ham_Raise", sets: "3 sets × 8-12 reps", rest: "90s", equipment: "machine" },
          { name: "Leg Curls", exerciseId: "Lying_Leg_Curls", sets: "3 sets × 12-15 reps", rest: "60-90s", equipment: "machine" }
        ]
      },
      {
        day: "Sunday",
        focus: "Rest",
        type: "rest",
        target: "Complete Systemic Rest",
        exercises: []
      }
    ]
  },
  {
    id: "upper-lower-endurance",
    name: "Upper / Lower + Endurance Hybrid",
    shortName: "Upper/Lower Hybrid",
    badge: "Athletic Conditioning",
    daysPerWeek: 6,
    goalTags: ["athletic", "fat-loss", "strength"],
    levelTags: ["beginner", "intermediate"],
    summary: "Resistance + Endurance schedule: 2 Upper resistance days (15-18 sets), 2 Lower resistance days (12-15 sets), and 2 structured aerobic endurance days.",
    days: [
      {
        day: "Monday",
        focus: "Resistance — Upper Body A",
        type: "resistance",
        target: "Upper Body (5-6 exercises, 15-18 working sets)",
        exercises: [
          { name: "Barbell Bench Press", exerciseId: "Barbell_Bench_Press_-_Medium_Grip", sets: "3 sets × 6-10 reps", rest: "2 min", equipment: "barbell" },
          { name: "Lat Pulldown", exerciseId: "Wide-Grip_Lat_Pulldown", sets: "3 sets × 8-12 reps", rest: "90s", equipment: "cable" },
          { name: "Seated Overhead Dumbbell Press", exerciseId: "Seated_Dumbbell_Press", sets: "3 sets × 8-10 reps", rest: "90s", equipment: "dumbbell" },
          { name: "Chest-Supported Machine Row", exerciseId: "Leverage_Iso_Row", sets: "3 sets × 8-12 reps", rest: "90s", equipment: "machine" },
          { name: "Dumbbell Lateral Raises", exerciseId: "Side_Lateral_Raise", sets: "3 sets × 12-15 reps", rest: "60s", equipment: "dumbbell" },
          { name: "Cable Triceps Pushdown", exerciseId: "Triceps_Pushdown", sets: "2-3 sets × 10-15 reps", rest: "60s", equipment: "cable" }
        ]
      },
      {
        day: "Tuesday",
        focus: "Resistance — Lower Body A",
        type: "resistance",
        target: "Lower Body (4-5 exercises, 12-15 working sets)",
        exercises: [
          { name: "Barbell Back Squat", exerciseId: "Barbell_Squat", sets: "3 sets × 6-10 reps", rest: "2-3 min", equipment: "barbell" },
          { name: "Romanian Deadlift", exerciseId: "Romanian_Deadlift", sets: "3 sets × 8-10 reps", rest: "2 min", equipment: "barbell" },
          { name: "Machine Leg Press", exerciseId: "Leg_Press", sets: "3 sets × 10-12 reps", rest: "90s", equipment: "machine" },
          { name: "Lying Leg Curls", exerciseId: "Lying_Leg_Curls", sets: "3 sets × 12-15 reps", rest: "60s", equipment: "machine" },
          { name: "Standing Calf Raise", exerciseId: "Standing_Calf_Raises", sets: "3 sets × 12-20 reps", rest: "60s", equipment: "machine" }
        ]
      },
      {
        day: "Wednesday",
        focus: "Endurance — Steady-State Cardio",
        type: "endurance",
        target: "Steady-State Cardio (30-45 mins at 65-70% max heart rate)",
        exercises: [
          { name: "Steady-State Treadmill Run / Elliptical / Rowing", exerciseId: "Running_Treadmill", sets: "30-45 min @ 65-70% MHR", rest: "N/A", equipment: "machine" }
        ]
      },
      {
        day: "Thursday",
        focus: "Resistance — Upper Body B",
        type: "resistance",
        target: "Upper Body (5-6 exercises, 15-18 working sets)",
        exercises: [
          { name: "Incline Dumbbell Press", exerciseId: "Incline_Dumbbell_Press", sets: "3 sets × 8-12 reps", rest: "2 min", equipment: "dumbbell" },
          { name: "Barbell Bent-Over Row", exerciseId: "Bent_Over_Barbell_Row", sets: "3 sets × 8-10 reps", rest: "2 min", equipment: "barbell" },
          { name: "Arnold Press", exerciseId: "Arnold_Dumbbell_Press", sets: "3 sets × 8-12 reps", rest: "90s", equipment: "dumbbell" },
          { name: "Cable Face Pulls", exerciseId: "Face_Pull", sets: "3 sets × 12-15 reps", rest: "60s", equipment: "cable" },
          { name: "Barbell Biceps Curl", exerciseId: "Barbell_Curl", sets: "3 sets × 8-12 reps", rest: "60s", equipment: "barbell" }
        ]
      },
      {
        day: "Friday",
        focus: "Resistance — Lower Body B",
        type: "resistance",
        target: "Lower Body (4-5 exercises, 12-15 working sets)",
        exercises: [
          { name: "Front Squat (or Hack Squat)", exerciseId: "Front_Barbell_Squat", sets: "3 sets × 6-10 reps", rest: "2-3 min", equipment: "barbell" },
          { name: "Barbell Hip Thrust", exerciseId: "Barbell_Hip_Thrust", sets: "3 sets × 8-12 reps", rest: "2 min", equipment: "barbell" },
          { name: "Dumbbell Bulgarian Split Squat", exerciseId: "Split_Squat_with_Dumbbells", sets: "3 sets × 8-12 reps", rest: "90s", equipment: "dumbbell" },
          { name: "Seated Leg Curl", exerciseId: "Seated_Leg_Curl", sets: "3 sets × 12-15 reps", rest: "60s", equipment: "machine" },
          { name: "Seated Calf Raise", exerciseId: "Seated_Calf_Raise", sets: "3 sets × 15-20 reps", rest: "60s", equipment: "machine" }
        ]
      },
      {
        day: "Saturday",
        focus: "Endurance — Long Run / Cycle",
        type: "endurance",
        target: "Long Run / Cycle (45-60 mins at 60-65% max heart rate)",
        exercises: [
          { name: "Long Zone-2 Run or Stationary Cycle", exerciseId: "Bicycling_Stationary", sets: "45-60 min @ 60-65% MHR", rest: "N/A", equipment: "machine" }
        ]
      },
      {
        day: "Sunday",
        focus: "Rest",
        type: "rest",
        target: "Complete Systemic Rest",
        exercises: []
      }
    ]
  }
];
