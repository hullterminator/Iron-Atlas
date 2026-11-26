(function () {
  function inferPreset(exercise) {
    if (!exercise) return "bicep-curl";
    if (exercise.animPreset) return exercise.animPreset;
    const eq = (exercise.equipment || "other").toLowerCase();
    const name = (exercise.name || "").toLowerCase();
    const cat = (exercise.category || "").toLowerCase();
    const muscles = (exercise.primaryMuscles || []).join(" ").toLowerCase();

    if (name.includes("wrist") || name.includes("forearm") || name.includes("pronation") || name.includes("supination")) {
      return "wrist-curl";
    }
    if (name.includes("pinch") || name.includes("plate") || name.includes("squeeze")) {
      return "plate-pinch";
    }
    if (name.includes("smr") || name.includes("foam") || eq === "foam roll") {
      return "foam-roll";
    }
    if (name.includes("ab roller") || name.includes("ab wheel") || name.includes("rollout") || name.includes("roll out")) {
      return "ab-roller";
    }
    if (name.includes("ab crunch machine") || (name.includes("crunch") && eq === "machine")) {
      return "crunch-machine";
    }
    if (eq === "exercise ball" || name.includes("exercise ball") || name.includes("swiss ball") || name.includes("stability ball")) {
      return "exercise-ball";
    }
    if (eq === "medicine ball" || name.includes("medicine ball") || name.includes("slam") || name.includes("wall ball")) {
      return "medicine-ball";
    }
    if (name.includes("plank") || name.includes("vacuum")) {
      return "plank";
    }
    if (!(eq === "body only" && muscles.includes("abdominals")) && (name.includes("cycle") || name.includes("bike") || name.includes("bicycle") || name.includes("elliptical"))) {
      return "cardio";
    }
    if (name.includes("treadmill") || name.includes("running") || name.includes("jog") || name.includes("sprint") || name.includes("jump rope") || name.includes("jumping jack") || name.includes("burpee")) {
      return "run-stride";
    }
    if (name.includes("calf")) {
      return "calf-raise";
    }
    if (name.includes("push-up") || name.includes("pushup") || name.includes("push up")) {
      return "pushup";
    }
    if (name.includes("dip")) {
      return "dip";
    }
    if (name.includes("bench press") || name.includes("floor press") || name.includes("chest press")) {
      return "bench-press";
    }
    if (name.includes("fly") || name.includes("crossover") || name.includes("butterfly") || name.includes("pec")) {
      return "fly";
    }
    if (name.includes("leg extension") || name.includes("quad extension")) {
      return "leg-ext";
    }
    if (name.includes("leg press") || name.includes("hack squat")) {
      return "leg-press";
    }
    if (name.includes("leg curl") || name.includes("glute ham")) {
      return "leg-curl";
    }
    if (name.includes("lunge") || name.includes("split squat") || name.includes("step-up") || name.includes("step up")) {
      return "lunge";
    }
    if (name.includes("squat")) {
      return "squat";
    }
    if (name.includes("hip thrust") || name.includes("glute bridge") || name.includes("pelvic")) {
      return "hip-thrust";
    }
    if (name.includes("deadlift") || name.includes("good morning") || name.includes("hyperextension") || name.includes("back extension")) {
      return "deadlift";
    }
    if (name.includes("pulldown")) {
      return "cable-pulldown";
    }
    if (name.includes("pull-up") || name.includes("pullup") || name.includes("chin-up") || name.includes("chin up") || name.includes("muscle up")) {
      return "pullup";
    }
    if (name.includes("shrug") || name.includes("upright row")) {
      return "shrug";
    }
    if (name.includes("pushdown") || name.includes("skullcrusher") || name.includes("tricep") || name.includes("triceps")) {
      return eq === "cable" ? "cable-pushdown" : "tricep-ext";
    }
    if (name.includes("row") || name.includes("face pull")) {
      return eq === "cable" ? "cable-row" : "bent-row";
    }
    if (name.includes("lateral") || name.includes("front raise") || name.includes("deltoid raise") || name.includes("rear delt")) {
      return "lateral-raise";
    }
    if (name.includes("military") || name.includes("shoulder press") || name.includes("arnold") || name.includes("overhead press") || name.includes("anti-gravity") || name.includes("push press")) {
      return "shoulder-press";
    }
    if (name.includes("leg raise") || name.includes("knee raise") || name.includes("hip raise") || name.includes("90/90") || name.includes("flutter") || name.includes("scissor")) {
      return "leg-raise";
    }
    if (name.includes("twist") || name.includes("woodchop") || name.includes("oblique") || name.includes("side bend")) {
      return "russian-twist";
    }
    if (name.includes("crunch") || name.includes("sit-up") || name.includes("situp") || name.includes("jackknife") || name.includes("cocoon") || muscles.includes("abdominals")) {
      return "core-crunch";
    }
    if (name.includes("curl") || muscles.includes("biceps")) {
      return "bicep-curl";
    }
    if (cat === "stretching" || name.includes("stretch") || name.includes("circles") || name.includes("mobility") || name.includes("ankle")) {
      return "stretch";
    }
    if (eq === "bands") return "band-pull";
    if (eq === "kettlebells") return "kettlebell";
    if (eq === "cable") return "cable-row";
    if (eq === "barbell") return "squat";
    if (eq === "machine") return "leg-press";
    if (eq === "body only") return "pushup";
    return "bicep-curl";
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  // Smooth sinusoidal biomechanical curve with natural turnaround dwell
  function smoothRepCurve(cycle01) {
    const raw = 0.5 - 0.5 * Math.cos(cycle01 * Math.PI * 2);
    return raw * raw * (3 - 2 * raw);
  }

  function phaseLabel(cycle01) {
    if (cycle01 < 0.08 || cycle01 > 0.92) return "START POSITION";
    if (cycle01 >= 0.42 && cycle01 <= 0.58) return "PEAK CONTRACTION";
    return cycle01 < 0.5 ? "CONCENTRIC (LIFT)" : "ECCENTRIC (LOWER)";
  }

  function hasMuscle(exercise, list) {
    const prim = (exercise && exercise.primaryMuscles) || [];
    const sec = (exercise && exercise.secondaryMuscles) || [];
    return list.some((m) => prim.includes(m)) ? 1 : list.some((m) => sec.includes(m)) ? 0.5 : 0;
  }

  function extractWeights(exercise) {
    return {
      chest: hasMuscle(exercise, ["chest"]),
      delt: hasMuscle(exercise, ["shoulders"]),
      bi: hasMuscle(exercise, ["biceps"]),
      tri: hasMuscle(exercise, ["triceps"]),
      fore: hasMuscle(exercise, ["forearms"]),
      back: hasMuscle(exercise, ["lats", "middle back", "traps"]),
      lowBack: hasMuscle(exercise, ["lower back"]),
      quad: hasMuscle(exercise, ["quadriceps"]),
      ham: hasMuscle(exercise, ["hamstrings"]),
      glute: hasMuscle(exercise, ["glutes"]),
      calf: hasMuscle(exercise, ["calves"]),
      abs: hasMuscle(exercise, ["abdominals"])
    };
  }

  function muscleColor(weight, p) {
    if (weight <= 0) return "#64748b";
    const intensity = 0.35 + 0.65 * p * weight;
    const r = Math.round(lerp(185, 244, intensity));
    const g = Math.round(lerp(56, 63, intensity));
    const b = Math.round(lerp(56, 72, intensity));
    return `rgb(${r}, ${g}, ${b})`;
  }

  function drawTaperedSegment(ctx, x1, y1, x2, y2, r1, r2, color, glowAlpha) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    ctx.save();
    if (glowAlpha > 0.02) {
      ctx.shadowColor = `rgba(239, 68, 68, ${0.35 + glowAlpha * 0.55})`;
      ctx.shadowBlur = 10 + glowAlpha * 10;
    }
    ctx.beginPath();
    ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
    ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
    ctx.arc(x2, y2, r2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
    ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
    ctx.arc(x1, y1, r1, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(x1, y1, r1 * 0.78, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(226, 232, 240, 0.24)";
    ctx.fill();
  }

  function drawHead(ctx, x, y, r) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r || 12, 0, Math.PI * 2);
    ctx.fillStyle = "#94a3b8";
    ctx.fill();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawPlate(ctx, x, y, radius, label) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = "#0ea5e9";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#e0f2fe";
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    if (label) {
      ctx.fillStyle = "#082f49";
      ctx.font = "bold 9px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x, y + radius * 0.6);
    }
    ctx.restore();
  }

  function drawBarbell(ctx, x1, y1, x2, y2, plateRadius) {
    ctx.save();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    drawPlate(ctx, x1 + 6, y1, plateRadius || 16);
    drawPlate(ctx, x2 - 6, y2, plateRadius || 16);
    ctx.restore();
  }

  function drawDumbbell(ctx, x, y, angleRad) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angleRad || 0);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(-13, -2.5, 26, 5);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(-17, -9, 7, 18);
    ctx.fillRect(10, -9, 7, 18);
    ctx.restore();
  }

  function drawMotionArc(ctx, x1, y1, x2, y2) {
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.36)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  /* ---------- Modular Scene Renderers (Normalized 400x300 Studio) ---------- */
  function drawBenchAndPushScene(s) {
    const { ctx, p, w, name, eq, floor, preset } = s;
    if (preset === "pushup") {
      // Floor mat + athletic push-up
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(74, floor - 5, 252, 7);
      const dip = lerp(0, 34, p);
      const handX = 128;
      const handY = floor - 8;
      const shX = 132;
      const shY = 186 + dip;
      const hipX = 212;
      const hipY = 196 + dip * 0.72;
      const footX = 292;
      const footY = floor - 8;

      drawMotionArc(ctx, shX, 186, shX, 220);
      drawHead(ctx, shX - 18, shY - 8, 11);
      drawTaperedSegment(ctx, shX, shY, hipX, hipY, 13, 10, muscleColor(Math.max(w.chest, w.abs, 0.9), p), Math.max(w.chest, w.abs) * p);
      drawTaperedSegment(ctx, hipX, hipY, footX, footY, 10, 6, muscleColor(w.quad, p), w.quad * p);
      const elbowX = shX + lerp(12, 24, p);
      const elbowY = lerp(214, shY - 6, p);
      drawTaperedSegment(ctx, shX, shY + 4, elbowX, elbowY, 8, 6, muscleColor(Math.max(w.delt, w.chest), p), w.chest * p);
      drawTaperedSegment(ctx, elbowX, elbowY, handX, handY, 6, 5, muscleColor(Math.max(w.tri, 0.7), p), w.tri * p);
      return;
    }

    if (preset === "dip") {
      // Parallel dip station
      ctx.fillStyle = "#334155";
      ctx.fillRect(142, 128, 10, 124);
      ctx.fillRect(248, 128, 10, 124);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(136, 122, 128, 7);

      const drop = lerp(42, 0, p);
      const shY = 114 + drop;
      drawMotionArc(ctx, 200, 114, 200, 156);
      drawHead(ctx, 200, shY - 22, 11);
      drawTaperedSegment(ctx, 200, shY - 4, 200, shY + 56, 15, 11, muscleColor(Math.max(w.chest, w.tri, 0.8), p), p);
      drawTaperedSegment(ctx, 195, shY + 56, 202, shY + 98, 9, 6, "#475569", 0);
      const elbowX = lerp(236, 224, p);
      const elbowY = lerp(shY + 8, shY + 26, p);
      drawTaperedSegment(ctx, 208, shY, elbowX, elbowY, 8, 6, muscleColor(Math.max(w.tri, w.delt), p), p);
      drawTaperedSegment(ctx, elbowX, elbowY, 218, 125, 6, 5, "#64748b", 0);
      return;
    }

    // Bench Press (Flat / Incline / Decline)
    const isIncline = name.includes("incline");
    const isDecline = name.includes("decline");
    const tilt = isIncline ? -0.35 : isDecline ? 0.2 : 0;

    ctx.fillStyle = "#334155";
    ctx.fillRect(102, 175, 16, 77);
    ctx.fillRect(256, 198, 14, 54);
    ctx.fillStyle = "#475569";
    ctx.fillRect(92, 92, 10, 160);
    ctx.fillRect(88, 126, 20, 6);

    ctx.save();
    ctx.translate(210, 196);
    ctx.rotate(tilt);
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.fillRect(-102, -8, 140, 14);
    ctx.strokeRect(-102, -8, 140, 14);
    ctx.restore();

    const shX = isIncline ? 142 : 138;
    const shY = isIncline ? 166 : 182;
    const hipX = 212;
    const hipY = 186;
    drawHead(ctx, shX - 24, shY - 8, 12);
    drawTaperedSegment(ctx, shX, shY, hipX, hipY, 13, 11, muscleColor(Math.max(w.chest, 0.5), p), w.chest * p);
    drawTaperedSegment(ctx, hipX, hipY, 254, 194, 10, 8, "#64748b", 0);
    drawTaperedSegment(ctx, 254, 194, 262, floor, 8, 6, "#475569", 0);

    const handY = lerp(shY - 22, shY - 88, p);
    const handX = isIncline ? lerp(shX + 10, shX + 16, p) : shX + 10;
    const elbowX = lerp(shX - 6, handX - 2, p);
    const elbowY = lerp(shY + 12, (shY + handY) / 2, p);
    drawMotionArc(ctx, handX, shY - 22, handX, shY - 88);
    drawTaperedSegment(ctx, shX, shY, elbowX, elbowY, 9, 7, muscleColor(Math.max(w.delt, w.chest), p), Math.max(w.delt, w.chest) * p);
    drawTaperedSegment(ctx, elbowX, elbowY, handX, handY, 7, 5, muscleColor(Math.max(w.tri, w.fore), p), w.tri * p);
    if (eq === "dumbbell") drawDumbbell(ctx, handX, handY, 0);
    else drawBarbell(ctx, handX - 58, handY, handX + 58, handY, 17);
  }

  function drawSquatHingeScene(s) {
    const { ctx, p, w, eq, floor, preset } = s;
    if (preset === "hip-thrust") {
      ctx.fillStyle = "#334155";
      ctx.fillRect(92, 174, 68, 78);
      const hipX = 186;
      const hipY = lerp(224, 176, p);
      const shX = 144;
      const shY = 176;
      const kneeX = 248;
      const kneeY = 180;
      drawHead(ctx, shX - 18, shY - 10, 11);
      drawTaperedSegment(ctx, shX, shY, hipX, hipY, 13, 12, muscleColor(Math.max(w.glute, 0.8), p), p);
      drawTaperedSegment(ctx, hipX, hipY, kneeX, kneeY, 12, 9, muscleColor(Math.max(w.glute, w.ham, 0.9), p), p);
      drawTaperedSegment(ctx, kneeX, kneeY, 250, floor - 4, 9, 6, "#64748b", 0);
      drawMotionArc(ctx, hipX, 224, hipX, 176);
      drawBarbell(ctx, hipX - 54, hipY - 6, hipX + 54, hipY - 6, 17);
      return;
    }

    if (preset === "bent-row") {
      const hipX = 164;
      const hipY = 158;
      const shX = 222;
      const shY = 114;
      drawHead(ctx, shX + 18, shY - 12, 11);
      drawTaperedSegment(ctx, hipX, hipY, 178, 206, 11, 8, "#64748b", 0);
      drawTaperedSegment(ctx, 178, 206, 172, floor - 4, 8, 6, "#475569", 0);
      drawTaperedSegment(ctx, shX, shY, hipX, hipY, 13, 11, muscleColor(Math.max(w.back, w.lowBack, 0.9), p), p);

      const handX = lerp(222, 198, p);
      const handY = lerp(192, 146, p);
      const elbowX = lerp(218, 182, p);
      const elbowY = lerp(152, 94, p);
      drawMotionArc(ctx, 222, 192, 198, 146);
      drawTaperedSegment(ctx, shX, shY, elbowX, elbowY, 8, 6, muscleColor(Math.max(w.back, w.delt, 0.8), p), p);
      drawTaperedSegment(ctx, elbowX, elbowY, handX, handY, 6, 5, muscleColor(Math.max(w.bi, w.fore), p), w.bi * p);
      if (eq === "dumbbell") drawDumbbell(ctx, handX, handY, 0);
      else drawBarbell(ctx, handX - 52, handY, handX + 52, handY, 15);
      return;
    }

    if (preset === "deadlift") {
      const hipX = lerp(152, 196, p);
      const hipY = lerp(164, 148, p);
      const shX = lerp(234, 200, p);
      const shY = lerp(136, 86, p);
      const kneeX = lerp(194, 202, p);
      const handX = lerp(228, 212, p);
      const handY = lerp(228, 158, p);

      drawHead(ctx, shX + 12, shY - 16, 11);
      drawTaperedSegment(ctx, hipX, hipY, kneeX, 198, 12, 9, muscleColor(Math.max(w.ham, w.glute, 0.9), p), p);
      drawTaperedSegment(ctx, kneeX, 198, 198, floor - 4, 9, 6, muscleColor(w.calf, p), w.calf * p);
      drawTaperedSegment(ctx, shX, shY, hipX, hipY, 13, 11, muscleColor(Math.max(w.lowBack, w.back, 0.8), p), p);
      drawTaperedSegment(ctx, shX, shY + 4, handX, handY, 7, 5, muscleColor(w.fore, p), w.fore * p);
      drawMotionArc(ctx, 228, 228, 212, 158);
      if (eq === "dumbbell") drawDumbbell(ctx, handX, handY, 0);
      else drawBarbell(ctx, handX - 58, handY, handX + 58, handY, 20);
      return;
    }

    // Squat / Lunge in Rack
    ctx.fillStyle = "#334155";
    ctx.fillRect(110, 48, 10, 204);
    ctx.fillRect(280, 48, 10, 204);
    ctx.fillStyle = "#475569";
    ctx.fillRect(110, 168, 42, 6);
    ctx.fillRect(248, 168, 42, 6);

    const hipY = lerp(146, 196, p);
    const hipX = lerp(196, 174, p);
    const shX = lerp(200, 194, p);
    const shY = hipY - 58;
    const kneeX = lerp(204, 228, p);
    const kneeY = lerp(196, 202, p);

    drawHead(ctx, shX + 2, shY - 20, 12);
    drawTaperedSegment(ctx, shX, shY, hipX, hipY, 13, 12, muscleColor(Math.max(w.lowBack, w.glute * 0.4), p), w.lowBack * p);
    drawTaperedSegment(ctx, hipX, hipY, kneeX, kneeY, 12, 9, muscleColor(Math.max(w.quad, w.glute, 0.85), p), p);
    drawTaperedSegment(ctx, kneeX, kneeY, 200, floor - 4, 9, 6, muscleColor(w.calf, p), w.calf * p);

    if (preset === "lunge") {
      const bKneeX = lerp(186, 168, p);
      const bKneeY = lerp(200, 232, p);
      drawTaperedSegment(ctx, hipX, hipY, bKneeX, bKneeY, 11, 8, muscleColor(Math.max(w.glute, 0.7), p), p);
      drawTaperedSegment(ctx, bKneeX, bKneeY, 138, floor - 4, 8, 6, "#475569", 0);
    }

    if (eq === "dumbbell" || eq === "kettlebells") {
      drawTaperedSegment(ctx, shX, shY + 6, shX + 18, shY + 34, 7, 5, "#64748b", 0);
      drawDumbbell(ctx, shX + 20, shY + 38, 0.2);
    } else if (eq === "body only") {
      drawTaperedSegment(ctx, shX, shY + 6, shX + 34, shY + 12, 7, 5, "#64748b", 0);
    } else {
      drawTaperedSegment(ctx, shX, shY + 4, shX - 16, shY + 14, 7, 5, "#64748b", 0);
      drawBarbell(ctx, shX - 66, shY + 2, shX + 66, shY + 2, 18);
    }
  }

  function drawCableScene(s) {
    const { ctx, p, w, floor, preset } = s;
    ctx.fillStyle = "#334155";
    ctx.fillRect(58, 34, 14, 218);
    ctx.fillRect(58, 34, 180, 10);
    ctx.fillRect(78, 86, 36, 124);
    const stackY = lerp(164, 112, p);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(82, stackY, 28, 24);
    ctx.beginPath();
    ctx.arc(226, 46, 8, 0, Math.PI * 2);
    ctx.fill();

    if (preset === "cable-pulldown") {
      ctx.fillStyle = "#334155";
      ctx.fillRect(194, 206, 66, 12);
      ctx.fillRect(220, 218, 14, 34);
      drawHead(ctx, 226, 118, 11);
      drawTaperedSegment(ctx, 226, 132, 226, 202, 14, 11, muscleColor(Math.max(w.back, 0.9), p), p);
      drawTaperedSegment(ctx, 226, 202, 264, 206, 10, 8, "#64748b", 0);
      drawTaperedSegment(ctx, 264, 206, 264, floor - 4, 8, 6, "#475569", 0);

      const barY = lerp(74, 132, p);
      const elbowX = lerp(212, 198, p);
      const elbowY = lerp(96, 152, p);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(226, 46);
      ctx.lineTo(226, barY);
      ctx.stroke();
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(192, barY);
      ctx.lineTo(260, barY);
      ctx.stroke();

      drawTaperedSegment(ctx, 222, 136, elbowX, elbowY, 8, 6, muscleColor(Math.max(w.back, 0.8), p), p);
      drawTaperedSegment(ctx, elbowX, elbowY, 202, barY, 6, 5, muscleColor(w.bi, p), w.bi * p);
      return;
    }

    if (preset === "cable-pushdown") {
      const shX = 226;
      const shY = 114;
      const elbowX = 220;
      const elbowY = 152;
      const handX = lerp(206, 212, p);
      const handY = lerp(128, 196, p);
      drawHead(ctx, shX, 94, 11);
      drawTaperedSegment(ctx, shX, shY, shX + 4, 178, 13, 11, "#64748b", 0);
      drawTaperedSegment(ctx, shX + 4, 178, shX, floor - 4, 10, 6, "#475569", 0);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(206, 46);
      ctx.lineTo(handX, handY);
      ctx.stroke();
      drawTaperedSegment(ctx, shX, shY, elbowX, elbowY, 8, 6, muscleColor(Math.max(w.tri, 0.9), p), p);
      drawTaperedSegment(ctx, elbowX, elbowY, handX, handY, 6, 5, muscleColor(w.fore, p), w.fore * p);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(handX - 10, handY - 3, 20, 6);
      return;
    }

    // Cable row
    ctx.fillStyle = "#334155";
    ctx.fillRect(160, 206, 110, 12);
    const shX = lerp(218, 246, p);
    const handX = lerp(132, 202, p);
    const elbowX = lerp(180, 258, p);
    const elbowY = lerp(154, 166, p);
    drawHead(ctx, shX, 114, 11);
    drawTaperedSegment(ctx, shX, 132, 226, 198, 13, 11, muscleColor(Math.max(w.back, 0.9), p), p);
    drawTaperedSegment(ctx, 226, 198, 162, 206, 10, 7, "#64748b", 0);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(72, 168);
    ctx.lineTo(handX, 168);
    ctx.stroke();
    drawTaperedSegment(ctx, shX, 132, elbowX, elbowY, 8, 6, muscleColor(Math.max(w.back, 0.8), p), p);
    drawTaperedSegment(ctx, elbowX, elbowY, handX, 168, 6, 5, muscleColor(w.bi, p), w.bi * p);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(handX - 5, 159, 10, 18);
  }

  function drawArmWristScene(s) {
    const { ctx, p, w, name, eq, floor, preset } = s;
    if (preset === "wrist-curl") {
      if (name.includes("behind")) {
        drawHead(ctx, 200, 62, 12);
        drawTaperedSegment(ctx, 200, 78, 200, 146, 15, 12, "#64748b", 0);
        drawTaperedSegment(ctx, 190, 146, 184, floor - 4, 10, 6, "#475569", 0);
        drawTaperedSegment(ctx, 210, 146, 216, floor - 4, 10, 6, "#475569", 0);
        drawTaperedSegment(ctx, 182, 82, 176, 124, 7, 6, "#64748b", 0);
        drawTaperedSegment(ctx, 218, 82, 224, 124, 7, 6, "#64748b", 0);
        const handY = lerp(164, 150, p);
        drawTaperedSegment(ctx, 176, 124, 174, handY, 6, 5, muscleColor(1, p), p);
        drawTaperedSegment(ctx, 224, 124, 226, handY, 6, 5, muscleColor(1, p), p);
        drawBarbell(ctx, 144, handY, 256, handY, 13);
        return;
      }
      ctx.fillStyle = "#334155";
      ctx.fillRect(102, 188, 146, 14);
      ctx.fillRect(120, 202, 14, 50);
      ctx.fillRect(216, 202, 14, 50);
      drawHead(ctx, 156, 94, 12);
      drawTaperedSegment(ctx, 160, 110, 142, 180, 14, 11, "#64748b", 0);
      drawTaperedSegment(ctx, 142, 180, 208, 182, 11, 8, "#475569", 0);
      drawTaperedSegment(ctx, 208, 182, 212, floor - 4, 8, 6, "#475569", 0);
      drawTaperedSegment(ctx, 164, 116, 194, 158, 8, 6, "#64748b", 0);
      drawTaperedSegment(ctx, 194, 158, 252, 160, 7, 5, muscleColor(1, p), p);
      const handX = 278;
      const handY = lerp(176, 140, p);
      drawTaperedSegment(ctx, 252, 160, handX, handY, 5, 4, muscleColor(1, p), p);
      drawMotionArc(ctx, handX, 176, handX, 140);
      if (eq === "dumbbell") drawDumbbell(ctx, handX, handY, 0);
      else drawBarbell(ctx, handX - 24, handY, handX + 24, handY, 12);
      return;
    }

    if (preset === "plate-pinch") {
      drawHead(ctx, 192, 64, 12);
      drawTaperedSegment(ctx, 192, 80, 192, 152, 15, 12, "#64748b", 0);
      drawTaperedSegment(ctx, 192, 152, 192, floor - 4, 11, 6, "#475569", 0);
      const holdY = lerp(142, 128, p);
      drawTaperedSegment(ctx, 198, 86, 206, 122, 8, 6, "#64748b", 0);
      drawTaperedSegment(ctx, 206, 122, 232, holdY, 7, 5, muscleColor(1, 0.4 + 0.6 * p), p);
      drawPlate(ctx, 242, holdY + 12, 24, "PLATE");
      return;
    }

    if (preset === "tricep-ext") {
      ctx.fillStyle = "#334155";
      ctx.fillRect(102, 188, 150, 12);
      ctx.fillRect(122, 200, 12, 52);
      ctx.fillRect(222, 200, 12, 52);
      drawHead(ctx, 126, 174, 11);
      drawTaperedSegment(ctx, 144, 180, 214, 182, 13, 11, "#64748b", 0);
      drawTaperedSegment(ctx, 214, 182, 250, 188, 10, 7, "#475569", 0);
      drawTaperedSegment(ctx, 250, 188, 256, floor - 4, 7, 5, "#475569", 0);
      const elbowX = 148;
      const elbowY = 128;
      const handX = lerp(118, 152, p);
      const handY = lerp(152, 82, p);
      drawTaperedSegment(ctx, 148, 176, elbowX, elbowY, 9, 7, muscleColor(1, p), p);
      drawTaperedSegment(ctx, elbowX, elbowY, handX, handY, 6, 5, muscleColor(w.fore, p), w.fore * p);
      drawMotionArc(ctx, 118, 152, 152, 82);
      if (eq === "dumbbell") drawDumbbell(ctx, handX, handY, 0.3);
      else drawBarbell(ctx, handX - 36, handY, handX + 36, handY, 13);
      return;
    }

    // Bicep curl (standing / preacher)
    const isPreacher = name.includes("preacher");
    if (isPreacher) {
      ctx.fillStyle = "#334155";
      ctx.fillRect(172, 126, 14, 126);
      ctx.save();
      ctx.translate(182, 128);
      ctx.rotate(0.5);
      ctx.fillStyle = "#475569";
      ctx.fillRect(-10, -4, 34, 42);
      ctx.restore();
    }
    const shX = isPreacher ? 156 : 186;
    const shY = isPreacher ? 116 : 94;
    const hipX = isPreacher ? 148 : 186;
    const hipY = isPreacher ? 182 : 164;
    drawHead(ctx, shX, shY - 20, 12);
    drawTaperedSegment(ctx, shX, shY, hipX, hipY, 14, 12, "#64748b", 0);
    drawTaperedSegment(ctx, hipX, hipY, hipX + 4, floor - 4, 10, 6, "#475569", 0);

    const elbowX = isPreacher ? 196 : 188;
    const elbowY = isPreacher ? 154 : 140;
    const angle = lerp(1.35, -0.75, p);
    const handX = elbowX + Math.cos(angle) * 46;
    const handY = elbowY + Math.sin(angle) * 46;
    drawTaperedSegment(ctx, shX + 4, shY + 4, elbowX, elbowY, 9, 7, muscleColor(Math.max(w.bi, 0.9), p), p);
    drawTaperedSegment(ctx, elbowX, elbowY, handX, handY, 6, 5, muscleColor(w.fore, p), w.fore * p);
    if (eq === "dumbbell") drawDumbbell(ctx, handX, handY, angle + 1.57);
    else drawBarbell(ctx, handX - 38, handY, handX + 38, handY, 13);
  }

  function drawShoulderFlyShrugScene(s) {
    const { ctx, p, w, eq, floor, preset } = s;
    const shLift = preset === "shrug" ? lerp(4, -14, p) : 0;
    drawHead(ctx, 200, 66 + shLift * 0.3, 12);
    drawTaperedSegment(ctx, 200, 82 + shLift * 0.4, 200, 162, 18, 13, muscleColor(preset === "fly" ? Math.max(w.chest, 0.9) : preset === "shrug" ? Math.max(w.back, 0.9) : 0, p), p);
    drawTaperedSegment(ctx, 188, 162, 182, floor - 4, 10, 6, "#475569", 0);
    drawTaperedSegment(ctx, 212, 162, 218, floor - 4, 10, 6, "#475569", 0);

    if (preset === "shrug") {
      const handY = 148 + shLift;
      drawMotionArc(ctx, 174, 152, 174, 134);
      drawTaperedSegment(ctx, 178, 88 + shLift, 174, handY, 8, 5, muscleColor(Math.max(w.back, 0.9), p), p);
      drawTaperedSegment(ctx, 222, 88 + shLift, 226, handY, 8, 5, muscleColor(Math.max(w.back, 0.9), p), p);
      drawDumbbell(ctx, 172, handY + 4, 1.57);
      drawDumbbell(ctx, 228, handY + 4, 1.57);
      return;
    }

    if (preset === "shoulder-press") {
      const hY = lerp(88, 36, p);
      const hXOff = lerp(42, 30, p);
      const eY = lerp(112, 62, p);
      const eXOff = lerp(48, 34, p);
      drawTaperedSegment(ctx, 178, 90, 200 - eXOff, eY, 8, 6, muscleColor(Math.max(w.delt, 0.9), p), p);
      drawTaperedSegment(ctx, 222, 90, 200 + eXOff, eY, 8, 6, muscleColor(Math.max(w.delt, 0.9), p), p);
      drawTaperedSegment(ctx, 200 - eXOff, eY, 200 - hXOff, hY, 6, 5, muscleColor(w.tri, p), w.tri * p);
      drawTaperedSegment(ctx, 200 + eXOff, eY, 200 + hXOff, hY, 6, 5, muscleColor(w.tri, p), w.tri * p);
      if (eq === "barbell") drawBarbell(ctx, 132, hY, 268, hY, 15);
      else {
        drawDumbbell(ctx, 200 - hXOff, hY, 0);
        drawDumbbell(ctx, 200 + hXOff, hY, 0);
      }
      return;
    }

    if (preset === "lateral-raise") {
      const ang = lerp(1.35, 0.05, p);
      const lx = 178 - Math.cos(ang) * 64;
      const ly = 92 + Math.sin(ang) * 64;
      const rx = 222 + Math.cos(ang) * 64;
      const ry = 92 + Math.sin(ang) * 64;
      drawMotionArc(ctx, 164, 154, 114, 96);
      drawTaperedSegment(ctx, 178, 92, lx, ly, 8, 5, muscleColor(Math.max(w.delt, 0.9), p), p);
      drawTaperedSegment(ctx, 222, 92, rx, ry, 8, 5, muscleColor(Math.max(w.delt, 0.9), p), p);
      drawDumbbell(ctx, lx, ly, -ang);
      drawDumbbell(ctx, rx, ry, ang);
      return;
    }

    // Fly / Pec Deck
    const spread = lerp(66, 16, p);
    drawTaperedSegment(ctx, 178, 92, 200 - spread, 96, 8, 5, muscleColor(1, p), p);
    drawTaperedSegment(ctx, 222, 92, 200 + spread, 96, 8, 5, muscleColor(1, p), p);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(196 - spread, 86, 7, 20);
    ctx.fillRect(200 + spread - 3, 86, 7, 20);
  }

  function drawMachineLowerScene(s) {
    const { ctx, p, w, floor, preset } = s;
    if (preset === "leg-press") {
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(156, 214);
      ctx.lineTo(314, 72);
      ctx.stroke();
      ctx.fillStyle = "#334155";
      ctx.fillRect(88, 196, 68, 16);
      drawHead(ctx, 94, 152, 11);
      drawTaperedSegment(ctx, 102, 166, 146, 198, 13, 11, "#64748b", 0);

      const footX = lerp(228, 286, p);
      const footY = lerp(146, 94, p);
      const kneeX = lerp(176, 216, p);
      const kneeY = lerp(158, 148, p);
      drawTaperedSegment(ctx, 146, 198, kneeX, kneeY, 12, 9, muscleColor(Math.max(w.quad, w.glute, 0.9), p), p);
      drawTaperedSegment(ctx, kneeX, kneeY, footX, footY, 9, 6, "#64748b", 0);
      ctx.save();
      ctx.translate(footX + 8, footY - 8);
      ctx.rotate(-0.72);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(-10, -28, 14, 56);
      ctx.restore();
      return;
    }

    if (preset === "leg-ext" || preset === "leg-curl") {
      const isExt = preset === "leg-ext";
      ctx.fillStyle = "#334155";
      ctx.fillRect(114, 168, 124, 14);
      ctx.fillRect(128, 182, 12, 70);
      ctx.fillRect(216, 182, 12, 70);
      if (isExt) {
        drawHead(ctx, 138, 92, 11);
        drawTaperedSegment(ctx, 142, 108, 146, 166, 13, 11, "#64748b", 0);
        const pivotX = 216;
        const pivotY = 166;
        const ang = lerp(1.45, 0.08, p);
        const ankleX = pivotX + Math.cos(ang) * 58;
        const ankleY = pivotY + Math.sin(ang) * 58;
        drawTaperedSegment(ctx, 146, 166, pivotX, pivotY, 12, 9, muscleColor(Math.max(w.quad, 0.95), p), p);
        drawTaperedSegment(ctx, pivotX, pivotY, ankleX, ankleY, 9, 6, "#64748b", 0);
        ctx.beginPath();
        ctx.arc(ankleX, ankleY, 9, 0, Math.PI * 2);
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
      } else {
        drawHead(ctx, 114, 150, 11);
        drawTaperedSegment(ctx, 128, 156, 196, 160, 13, 11, "#64748b", 0);
        const pivotX = 230;
        const pivotY = 166;
        const ang = lerp(0.15, -1.65, p);
        const ankleX = pivotX + Math.cos(ang) * 58;
        const ankleY = pivotY + Math.sin(ang) * 58;
        drawTaperedSegment(ctx, 196, 160, pivotX, pivotY, 12, 9, muscleColor(Math.max(w.ham, 0.95), p), p);
        drawTaperedSegment(ctx, pivotX, pivotY, ankleX, ankleY, 9, 6, muscleColor(w.calf, p), w.calf * p);
        ctx.beginPath();
        ctx.arc(ankleX, ankleY, 9, 0, Math.PI * 2);
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
      }
      return;
    }

    // Calf raise
    ctx.fillStyle = "#334155";
    ctx.fillRect(170, floor - 14, 62, 14);
    const liftY = lerp(8, -18, p);
    drawHead(ctx, 200, 62 + liftY, 12);
    drawTaperedSegment(ctx, 200, 78 + liftY, 200, 146 + liftY, 14, 12, "#64748b", 0);
    drawTaperedSegment(ctx, 200, 146 + liftY, 200, 196 + liftY, 11, 9, "#64748b", 0);
    drawTaperedSegment(ctx, 200, 196 + liftY, 200, floor - 16 + liftY * 0.6, 9, 6, muscleColor(1, p), p);
  }

  function drawCoreAndSpecialtyScene(s) {
    const { ctx, p, w, cycle01, floor, preset } = s;
    if (preset === "ab-roller") {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(68, floor - 5, 264, 7);
      const rollX = lerp(196, 294, p);
      const shX = lerp(192, 262, p);
      const shY = lerp(164, 212, p);
      const hipX = lerp(140, 174, p);
      const hipY = lerp(176, 218, p);
      const kneeX = 114;
      const kneeY = floor - 10;

      drawMotionArc(ctx, 196, floor - 16, 294, floor - 16);
      drawHead(ctx, shX - 6, shY - 16, 11);
      drawTaperedSegment(ctx, hipX, hipY, kneeX, kneeY, 10, 7, "#64748b", 0);
      drawTaperedSegment(ctx, kneeX, kneeY, 82, floor - 8, 7, 5, "#475569", 0);
      drawTaperedSegment(ctx, shX, shY, hipX, hipY, 14, 11, muscleColor(Math.max(w.abs, 0.95), p), p);
      drawTaperedSegment(ctx, shX, shY + 4, rollX, floor - 16, 8, 6, muscleColor(Math.max(w.back, w.delt, 0.6), p), p);

      // Ab Wheel
      ctx.save();
      ctx.translate(rollX, floor - 16);
      ctx.rotate(p * 3.14);
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fillStyle = "#0ea5e9";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#e0f2fe";
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-2, -13, 4, 26);
      ctx.restore();
      return;
    }

    if (preset === "crunch-machine") {
      ctx.fillStyle = "#334155";
      ctx.fillRect(102, 54, 14, 198);
      ctx.fillRect(184, 192, 66, 14);
      ctx.fillRect(212, 206, 14, 46);
      const stackY = lerp(164, 118, p);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(120, stackY, 26, 22);

      const torsoAng = lerp(0, 0.42, p);
      const hipX = 212;
      const hipY = 186;
      const shX = hipX - Math.sin(torsoAng) * 58;
      const shY = hipY - Math.cos(torsoAng) * 58;
      drawHead(ctx, shX, shY - 18, 11);
      drawTaperedSegment(ctx, shX, shY, hipX, hipY, 14, 11, muscleColor(1, p), p);
      drawTaperedSegment(ctx, hipX, hipY, 250, 194, 10, 8, "#64748b", 0);
      drawTaperedSegment(ctx, 250, 194, 250, floor - 4, 8, 6, "#475569", 0);
      drawTaperedSegment(ctx, shX, shY + 6, shX - 18, shY + 18, 8, 5, "#94a3b8", 0);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(shX - 24, shY + 6, 14, 24);
      return;
    }

    if (preset === "plank") {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(72, floor - 5, 256, 7);
      const breath = Math.sin(cycle01 * Math.PI * 2) * 3;
      const shX = 132;
      const shY = 202 + breath;
      const hipX = 210;
      const hipY = 198 + breath * 1.1;
      drawHead(ctx, shX - 16, shY - 8, 11);
      drawTaperedSegment(ctx, shX, shY, shX + 6, floor - 8, 8, 6, "#64748b", 0);
      drawTaperedSegment(ctx, shX, shY, hipX, hipY, 13, 11, muscleColor(Math.max(w.abs, 0.9), 0.55 + 0.45 * p), 0.8);
      drawTaperedSegment(ctx, hipX, hipY, 290, floor - 8, 10, 6, muscleColor(w.glute, 0.5), 0.4);
      // Isometric brace waves
      ctx.strokeStyle = "rgba(239, 68, 68, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hipX - 22, hipY + 12, 10 + p * 6, 0.3, 2.8);
      ctx.stroke();
      return;
    }

    if (preset === "leg-raise" || preset === "stretch") {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(76, floor - 5, 248, 7);
      const hipX = 188;
      const hipY = floor - 14;
      drawHead(ctx, 114, floor - 22, 11);
      drawTaperedSegment(ctx, 128, floor - 16, hipX, hipY, 13, 11, muscleColor(w.abs, p), w.abs * p);
      const legAng = lerp(-0.1, -1.52, p);
      const kneeX = hipX + Math.cos(legAng) * 44;
      const kneeY = hipY + Math.sin(legAng) * 44;
      const footX = kneeX + Math.cos(legAng - 0.1) * 40;
      const footY = kneeY + Math.sin(legAng - 0.1) * 40;
      drawMotionArc(ctx, hipX + 82, floor - 22, hipX, floor - 96);
      drawTaperedSegment(ctx, hipX, hipY, kneeX, kneeY, 11, 8, muscleColor(Math.max(w.ham, w.quad, w.abs, 0.85), p), p);
      drawTaperedSegment(ctx, kneeX, kneeY, footX, footY, 8, 5, muscleColor(Math.max(w.calf, w.ham * 0.5), p), p);
      return;
    }

    if (preset === "foam-roll") {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(70, floor - 5, 260, 7);
      const rollX = lerp(176, 224, p);
      ctx.beginPath();
      ctx.arc(rollX, floor - 16, 13, 0, Math.PI * 2);
      ctx.fillStyle = "#38bdf8";
      ctx.fill();
      const bodyX = lerp(-14, 16, p);
      drawHead(ctx, 124 + bodyX, floor - 52, 11);
      drawTaperedSegment(ctx, 136 + bodyX, floor - 42, 196 + bodyX, floor - 30, 13, 11, "#64748b", 0);
      drawTaperedSegment(ctx, 196 + bodyX, floor - 30, 262 + bodyX, floor - 28, 11, 6, muscleColor(Math.max(w.quad, w.ham, w.calf, 0.9), p), p);
      drawTaperedSegment(ctx, 140 + bodyX, floor - 42, 142 + bodyX, floor - 8, 7, 5, "#475569", 0);
      return;
    }

    if (preset === "exercise-ball" || preset === "medicine-ball" || preset === "russian-twist") {
      if (preset === "exercise-ball") {
        ctx.beginPath();
        ctx.arc(198, floor - 36, 36, 0, Math.PI * 2);
        ctx.fillStyle = "#0ea5e9";
        ctx.fill();
        const hipX = 200;
        const hipY = floor - 72;
        const shX = lerp(136, 168, p);
        const shY = lerp(floor - 68, floor - 108, p);
        drawHead(ctx, shX - 14, shY - 12, 11);
        drawTaperedSegment(ctx, shX, shY, hipX, hipY, 13, 11, muscleColor(Math.max(w.abs, 0.9), p), p);
        drawTaperedSegment(ctx, hipX, hipY, 248, floor - 46, 10, 8, "#64748b", 0);
        drawTaperedSegment(ctx, 248, floor - 46, 256, floor - 4, 8, 6, "#475569", 0);
        return;
      }
      // Med ball / Russian Twist seated V-sit
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(88, floor - 5, 224, 7);
      drawHead(ctx, 168, 136, 11);
      drawTaperedSegment(ctx, 174, 152, 200, 212, 13, 11, muscleColor(Math.max(w.abs, 0.9), p), p);
      drawTaperedSegment(ctx, 200, 212, 244, 192, 10, 8, "#64748b", 0);
      drawTaperedSegment(ctx, 244, 192, 274, floor - 16, 8, 6, "#475569", 0);
      const ballX = lerp(164, 232, p);
      const ballY = 176 - Math.sin(p * Math.PI) * 14;
      drawTaperedSegment(ctx, 178, 158, ballX, ballY, 7, 5, "#64748b", 0);
      ctx.beginPath();
      ctx.arc(ballX, ballY, 13, 0, Math.PI * 2);
      ctx.fillStyle = "#38bdf8";
      ctx.fill();
      return;
    }

    if (preset === "band-pull") {
      // Anchored resistance band stretch / pull-apart
      drawHead(ctx, 200, 68, 12);
      drawTaperedSegment(ctx, 200, 84, 200, 160, 16, 12, muscleColor(Math.max(w.back, w.delt, 0.8), p), p);
      drawTaperedSegment(ctx, 192, 160, 186, floor - 4, 10, 6, "#475569", 0);
      drawTaperedSegment(ctx, 208, 160, 214, floor - 4, 10, 6, "#475569", 0);
      const spread = lerp(18, 72, p);
      drawTaperedSegment(ctx, 182, 92, 200 - spread, 104, 8, 5, muscleColor(Math.max(w.delt, w.back, 0.9), p), p);
      drawTaperedSegment(ctx, 218, 92, 200 + spread, 104, 8, 5, muscleColor(Math.max(w.delt, w.back, 0.9), p), p);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(200 - spread, 104);
      ctx.lineTo(200 + spread, 104);
      ctx.stroke();
      return;
    }

    if (preset === "run-stride") {
      ctx.fillStyle = "#334155";
      ctx.fillRect(104, floor - 14, 192, 12);
      const phase = cycle01 * Math.PI * 2;
      const bob = Math.abs(Math.sin(phase)) * 6;
      const hipX = 200;
      const hipY = 148 - bob;
      drawHead(ctx, 206, 62 - bob, 11);
      drawTaperedSegment(ctx, 204, 78 - bob, hipX, hipY, 14, 11, "#64748b", 0);
      const a1 = Math.sin(phase) * 0.65;
      const a2 = -Math.sin(phase) * 0.65;
      drawTaperedSegment(ctx, hipX, hipY, hipX + Math.sin(a1) * 44, hipY + Math.cos(a1) * 44, 10, 7, muscleColor(Math.max(w.quad, 0.8), 0.7), 0.6);
      drawTaperedSegment(ctx, hipX + Math.sin(a1) * 44, hipY + Math.cos(a1) * 44, hipX + Math.sin(a1) * 44 - 14, floor - 16, 7, 5, muscleColor(Math.max(w.calf, 0.6), 0.5), 0.4);
      drawTaperedSegment(ctx, hipX, hipY, hipX + Math.sin(a2) * 44, hipY + Math.cos(a2) * 44, 10, 7, "#475569", 0);
      drawTaperedSegment(ctx, 204, 86 - bob, 204 - Math.sin(a1) * 34, 118 - bob, 7, 5, "#94a3b8", 0);
      return;
    }

    if (preset === "pullup") {
      ctx.fillStyle = "#475569";
      ctx.fillRect(110, 32, 10, 220);
      ctx.fillRect(280, 32, 10, 220);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(106, 32, 188, 7);
      const bodyOffset = lerp(52, 0, p);
      drawHead(ctx, 200, 62 + bodyOffset, 12);
      drawTaperedSegment(ctx, 200, 78 + bodyOffset, 200, 142 + bodyOffset, 16, 12, muscleColor(Math.max(w.back, w.chest, 0.9), p), p);
      drawTaperedSegment(ctx, 194, 142 + bodyOffset, 190, 198 + bodyOffset, 10, 6, "#475569", 0);
      drawTaperedSegment(ctx, 206, 142 + bodyOffset, 210, 198 + bodyOffset, 10, 6, "#475569", 0);
      const eOff = lerp(22, 46, p);
      const eY = lerp(64 + bodyOffset, 98 + bodyOffset, p);
      drawTaperedSegment(ctx, 182, 82 + bodyOffset, 200 - eOff, eY, 8, 6, muscleColor(Math.max(w.back, 0.8), p), p);
      drawTaperedSegment(ctx, 218, 82 + bodyOffset, 200 + eOff, eY, 8, 6, muscleColor(Math.max(w.back, 0.8), p), p);
      drawTaperedSegment(ctx, 200 - eOff, eY, 164, 38, 6, 5, muscleColor(w.bi, p), w.bi * p);
      drawTaperedSegment(ctx, 200 + eOff, eY, 236, 38, 6, 5, muscleColor(w.bi, p), w.bi * p);
      return;
    }

    if (preset === "kettlebell") {
      const shX = lerp(218, 196, p);
      const shY = lerp(124, 92, p);
      const hipX = lerp(164, 196, p);
      const hipY = lerp(162, 152, p);
      drawHead(ctx, shX + 6, shY - 18, 11);
      drawTaperedSegment(ctx, shX, shY, hipX, hipY, 13, 11, muscleColor(Math.max(w.glute, w.lowBack, 0.8), p), p);
      drawTaperedSegment(ctx, hipX, hipY, 198, floor - 4, 11, 7, muscleColor(w.ham, p), w.ham * p);
      const ang = lerp(1.3, 0.05, p);
      const hx = shX + Math.cos(ang) * 68;
      const hy = shY + Math.sin(ang) * 68;
      drawTaperedSegment(ctx, shX, shY, hx, hy, 8, 5, muscleColor(w.delt, p), w.delt * p);
      ctx.beginPath();
      ctx.arc(hx + 8, hy + 8, 11, 0, Math.PI * 2);
      ctx.fillStyle = "#38bdf8";
      ctx.fill();
      return;
    }

    if (preset === "cardio") {
      ctx.fillStyle = "#334155";
      ctx.fillRect(104, floor - 10, 192, 10);
      ctx.beginPath();
      ctx.arc(204, 198, 34, 0, Math.PI * 2);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 7;
      ctx.stroke();
      const crankA = cycle01 * Math.PI * 2;
      const pedX = 204 + Math.cos(crankA) * 20;
      const pedY = 198 + Math.sin(crankA) * 20;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(204, 198);
      ctx.lineTo(pedX, pedY);
      ctx.stroke();
      drawHead(ctx, 174, 82, 11);
      drawTaperedSegment(ctx, 170, 98, 148, 160, 13, 11, "#64748b", 0);
      drawTaperedSegment(ctx, 148, 160, 184, 168, 11, 8, muscleColor(Math.max(w.quad, 0.8), 0.5 + 0.5 * Math.sin(crankA)), 0.7);
      drawTaperedSegment(ctx, 184, 168, pedX, pedY, 8, 5, muscleColor(Math.max(w.calf, 0.6), 0.5), 0.5);
      return;
    }

    // Core crunch / situp default
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(88, floor - 6, 224, 8);
    const hipX = 196;
    const hipY = floor - 14;
    const shX = lerp(126, 164, p);
    const shY = lerp(floor - 16, floor - 56, p);
    drawHead(ctx, shX - 14, shY - 12, 11);
    drawTaperedSegment(ctx, shX, shY, hipX, hipY, 13, 11, muscleColor(1, p), p);
    drawTaperedSegment(ctx, hipX, hipY, 236, floor - 50, 10, 8, "#64748b", 0);
    drawTaperedSegment(ctx, 236, floor - 50, 272, floor - 10, 8, 6, "#475569", 0);
  }

  function renderCanvasFrame(ctx, w, h, exercise, cycle01, opts) {
    const p = smoothRepCurve(cycle01);
    const preset = inferPreset(exercise);
    const name = ((exercise && exercise.name) || "").toLowerCase();
    const eq = ((exercise && exercise.equipment) || "equipment").toLowerCase();
    const compact = Boolean(opts && opts.compact);
    const weights = extractWeights(exercise);

    ctx.clearRect(0, 0, w, h);

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0f172a");
    bg.addColorStop(1, "#070b12");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const floorY = h * 0.84;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(20, floorY);
    ctx.lineTo(w - 20, floorY);
    ctx.stroke();

    ctx.save();
    ctx.scale(w / 400, h / 300);

    const state = { ctx, p, w: weights, name, eq, cycle01, floor: 252, preset };
    if (["bench-press", "pushup", "dip"].includes(preset)) {
      drawBenchAndPushScene(state);
    } else if (["squat", "lunge", "hip-thrust", "deadlift", "bent-row"].includes(preset)) {
      drawSquatHingeScene(state);
    } else if (["cable-pulldown", "cable-pushdown", "cable-row"].includes(preset)) {
      drawCableScene(state);
    } else if (["bicep-curl", "tricep-ext", "wrist-curl", "plate-pinch"].includes(preset)) {
      drawArmWristScene(state);
    } else if (["shoulder-press", "lateral-raise", "fly", "shrug"].includes(preset)) {
      drawShoulderFlyShrugScene(state);
    } else if (["leg-press", "leg-curl", "leg-ext", "calf-raise"].includes(preset)) {
      drawMachineLowerScene(state);
    } else {
      drawCoreAndSpecialtyScene(state);
    }

    if (compact) {
      // Clean thin progress bar along bottom edge for clutter-free cards
      ctx.fillStyle = "rgba(148, 163, 184, 0.18)";
      ctx.fillRect(0, 294, 400, 6);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(0, 294, 400 * p, 6);
    } else {
      // Full HUD overlays in Exercise Modal
      ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(12, 12, 132, 24, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#7dd3fc";
      ctx.font = "bold 10.5px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(eq.toUpperCase(), 78, 24);

      const primText = ((exercise && exercise.primaryMuscles) || ["target"]).join(", ").slice(0, 20).toUpperCase();
      ctx.fillStyle = "rgba(239, 68, 68, 0.18)";
      ctx.strokeStyle = "rgba(239, 68, 68, 0.48)";
      ctx.beginPath();
      ctx.roundRect(252, 12, 136, 24, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fca5a5";
      ctx.fillText(primText, 320, 24);

      ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
      ctx.beginPath();
      ctx.roundRect(12, 266, 376, 24, 10);
      ctx.fill();
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 10px Inter, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(phaseLabel(cycle01), 22, 278);

      ctx.fillStyle = "rgba(148, 163, 184, 0.2)";
      ctx.fillRect(170, 274, 198, 8);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(170, 274, 198 * p, 8);
    }

    ctx.restore();
  }

  function createCanvasAnimation(canvas, exercise, options) {
    let rafId = null;
    let lastTs = null;
    let cycle = 0;
    let playing = !(options && options.paused);
    let speed = (options && options.speed) || 1;
    const onFrame = options && options.onFrame;
    const compact = Boolean(options && options.compact);

    function resizeAndDraw() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 2);
      const targetW = Math.max(240, Math.round((rect.width || 440) * dpr));
      const targetH = Math.max(150, Math.round((rect.height || 330) * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx = canvas.getContext("2d");
      if (ctx) {
        renderCanvasFrame(ctx, canvas.width, canvas.height, exercise, cycle, { compact });
      }
    }

    function tick(ts) {
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing) {
        cycle = (cycle + dt * 0.42 * speed) % 1;
        resizeAndDraw();
        if (onFrame) onFrame(cycle);
      }
      rafId = requestAnimationFrame(tick);
    }

    resizeAndDraw();
    rafId = requestAnimationFrame(tick);

    return {
      setPlaying(nextPlaying) {
        playing = Boolean(nextPlaying);
        lastTs = null;
        resizeAndDraw();
      },
      setSpeed(nextSpeed) {
        speed = Number(nextSpeed) || 1;
      },
      setCycle(nextCycle) {
        cycle = clamp01(Number(nextCycle) || 0);
        resizeAndDraw();
      },
      destroy() {
        if (rafId !== null) cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
  }

  /* ---------- Shared Card 60fps Animation Pool ---------- */
  const cardEntries = new Map();
  let cardRafId = null;
  let cardLastTs = null;
  let cardGlobalClock = 0;
  let cardPaused = false;
  let cardObserver = null;

  function ensureCardObserver() {
    if (cardObserver || typeof IntersectionObserver === "undefined") return;
    cardObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const rec = cardEntries.get(entry.target);
        if (rec) rec.visible = entry.isIntersecting;
      });
    }, { rootMargin: "120px" });
  }

  function drawCardEntry(canvas, rec) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(240, Math.round((rect.width || 280) * 1.25));
    const h = Math.max(150, Math.round((rect.height || 175) * 1.25));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const localCycle = (cardGlobalClock + rec.offset) % 1;
      renderCanvasFrame(ctx, w, h, rec.exercise, localCycle, { compact: true });
    }
  }

  function tickCardPool(ts) {
    if (cardLastTs === null) cardLastTs = ts;
    const dt = Math.min(0.05, (ts - cardLastTs) / 1000);
    cardLastTs = ts;
    if (!cardPaused) {
      cardGlobalClock = (cardGlobalClock + dt * 0.42) % 1;
    }

    for (const [canvas, rec] of cardEntries.entries()) {
      if (!canvas.isConnected) {
        if (cardObserver) cardObserver.unobserve(canvas);
        cardEntries.delete(canvas);
        continue;
      }
      if (rec.visible && !cardPaused) {
        drawCardEntry(canvas, rec);
      }
    }

    if (cardEntries.size > 0) {
      cardRafId = requestAnimationFrame(tickCardPool);
    } else {
      cardRafId = null;
      cardLastTs = null;
    }
  }

  function registerCardCanvases(rootEl, lookupExerciseById) {
    ensureCardObserver();
    const canvases = rootEl ? rootEl.querySelectorAll("canvas[data-card-canvas]") : [];
    canvases.forEach((canvas, idx) => {
      const exId = canvas.dataset.cardCanvas;
      const ex = lookupExerciseById(exId);
      if (!ex) return;
      const rec = { exercise: ex, offset: (idx % 6) * 0.14, visible: true };
      cardEntries.set(canvas, rec);
      if (cardObserver) cardObserver.observe(canvas);
      drawCardEntry(canvas, rec);
    });
    if (cardEntries.size > 0 && cardRafId === null) {
      cardRafId = requestAnimationFrame(tickCardPool);
    }
  }

  // Smooth GPU-composited SVG banner / fallback
  function renderEquipmentAnimationSVG(exercise, options) {
    const opts = options || {};
    const pausedClass = opts.paused ? "paused" : "";
    const speed = opts.speed || 1;
    const duration = (2.1 / speed).toFixed(2) + "s";
    const preset = inferPreset(exercise);
    const target = ((exercise && exercise.primaryMuscles) || ["target"]).join(", ");
    const eq = (exercise && exercise.equipment) || "gym equipment";

    let scene = "";
    if (preset === "bench-press" || preset === "pushup") {
      scene = `
        <rect x="48" y="132" width="144" height="10" rx="3" fill="#334155"/>
        <circle cx="90" cy="118" r="10" fill="#94a3b8"/>
        <rect x="98" y="114" width="60" height="16" rx="7" fill="#ef4444"/>
        <g class="anim-press" style="animation-duration:${duration}">
          <line x1="128" y1="116" x2="128" y2="78" stroke="#cbd5e1" stroke-width="6" stroke-linecap="round"/>
          <line x1="82" y1="78" x2="174" y2="78" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>
          <rect x="74" y="64" width="10" height="28" rx="2" fill="#38bdf8"/>
          <rect x="172" y="64" width="10" height="28" rx="2" fill="#38bdf8"/>
        </g>`;
    } else if (preset === "cable-pulldown" || preset === "cable-pushdown" || preset === "cable-row") {
      scene = `
        <rect x="38" y="24" width="10" height="140" fill="#475569"/>
        <rect x="38" y="24" width="110" height="8" fill="#475569"/>
        <circle cx="138" cy="34" r="7" fill="#38bdf8"/>
        <rect x="48" y="56" width="26" height="62" rx="3" fill="#1e293b" stroke="#475569"/>
        <g class="anim-pull" style="animation-duration:${duration}">
          <rect x="50" y="78" width="22" height="12" rx="2" fill="#38bdf8"/>
          <line x1="138" y1="34" x2="138" y2="74" stroke="#94a3b8" stroke-width="2.5"/>
          <line x1="112" y1="74" x2="164" y2="74" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>
        </g>
        <circle cx="138" cy="100" r="9" fill="#94a3b8"/>
        <rect x="128" y="110" width="20" height="36" rx="7" fill="#ef4444"/>`;
    } else if (preset === "squat" || preset === "lunge" || preset === "deadlift" || preset === "hip-thrust" || preset === "leg-press") {
      scene = `
        <rect x="44" y="34" width="8" height="130" fill="#475569"/>
        <rect x="188" y="34" width="8" height="130" fill="#475569"/>
        <g class="anim-bob" style="animation-duration:${duration}">
          <circle cx="120" cy="54" r="10" fill="#94a3b8"/>
          <rect x="110" y="66" width="20" height="36" rx="7" fill="#64748b"/>
          <line x1="72" y1="68" x2="168" y2="68" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>
          <rect x="64" y="54" width="10" height="28" rx="2" fill="#38bdf8"/>
          <rect x="166" y="54" width="10" height="28" rx="2" fill="#38bdf8"/>
          <path d="M113 102 L103 136 L108 162" stroke="#ef4444" stroke-width="9" stroke-linecap="round" fill="none"/>
          <path d="M127 102 L137 136 L132 162" stroke="#ef4444" stroke-width="9" stroke-linecap="round" fill="none"/>
        </g>`;
    } else {
      scene = `
        <circle cx="104" cy="56" r="10" fill="#94a3b8"/>
        <rect x="92" y="68" width="24" height="46" rx="7" fill="#64748b"/>
        <rect x="84" y="76" width="14" height="26" rx="5" fill="#ef4444"/>
        <line x1="98" y1="114" x2="94" y2="160" stroke="#475569" stroke-width="9" stroke-linecap="round"/>
        <line x1="110" y1="114" x2="116" y2="160" stroke="#475569" stroke-width="9" stroke-linecap="round"/>
        <g class="anim-curl" style="transform-origin:92px 100px; animation-duration:${duration}">
          <line x1="92" y1="100" x2="132" y2="104" stroke="#cbd5e1" stroke-width="7" stroke-linecap="round"/>
          <rect x="128" y="94" width="16" height="20" rx="4" fill="#38bdf8"/>
        </g>`;
    }

    return `
      <svg class="equip-anim-svg ${pausedClass}" viewBox="0 0 240 180" width="100%" height="100%" role="img" aria-label="Animated equipment guide for ${(exercise && exercise.name) || 'exercise'}">
        <defs>
          <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="100%" stop-color="#090d16"/>
          </linearGradient>
        </defs>
        <rect width="240" height="180" fill="url(#bgGrad)"/>
        <line x1="0" y1="164" x2="240" y2="164" stroke="#94a3b8" stroke-opacity="0.15"/>
        ${scene}
        <rect x="8" y="8" width="108" height="20" rx="10" fill="rgba(56,189,248,0.16)" stroke="rgba(56,189,248,0.4)"/>
        <text x="62" y="21" text-anchor="middle" font-size="9.5" font-weight="700" fill="#7dd3fc">${eq.toUpperCase()}</text>
        <rect x="124" y="8" width="108" height="20" rx="10" fill="rgba(239,68,68,0.18)" stroke="rgba(239,68,68,0.45)"/>
        <text x="178" y="21" text-anchor="middle" font-size="9" font-weight="700" fill="#fca5a5">${target.slice(0, 18).toUpperCase()}</text>
      </svg>`;
  }

  function renderEquipmentIconSVG(equipment) {
    return renderEquipmentAnimationSVG({ equipment, name: equipment, primaryMuscles: ["target"] }, { paused: false, speed: 1 });
  }

  window.EquipmentAnimator = {
    createCanvasAnimation,
    registerCardCanvases,
    renderEquipmentAnimationSVG,
    renderEquipmentIconSVG,
    inferPreset,
    smoothRepCurve
  };
})();
