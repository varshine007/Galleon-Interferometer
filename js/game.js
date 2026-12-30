window.GI = window.GI || {};

(function () {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  // UI elements
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayText = document.getElementById("overlay-text");
  const btnStart = document.getElementById("btn-start");
  const btnAudio = document.getElementById("btn-audio");
  const btnRestart = document.getElementById("btn-restart");
  const btnPause = document.getElementById("btn-pause");
  const levelSubtitle = document.getElementById("level-subtitle");
  const levelHint = document.getElementById("level-hint");
  const hullBar = document.getElementById("hull-bar");
  const timerReadout = document.getElementById("timer-readout");
  const splitterReadout = document.getElementById("splitter-readout");
  const mirrorReadout = document.getElementById("mirror-readout");
  const progressBar = document.getElementById("progress-bar");
  const phaseReadout = document.getElementById("phase-readout");
  const beaconReadout = document.getElementById("beacon-readout");
  const scoreReadout = document.getElementById("score-readout");
  const fieldReadout = document.getElementById("field-readout");

  let mode = "title"; // title | playing | paused | levelclear | gameover | victory
  let levelIndex = 0;
  let score = 0;
  let lastTs = 0;
  let chimeTimer = 0;

  let state = {
    time: 0,
    player: { x: 120, y: 290, vx: 0, vy: 0, angle: 0, r: 16, phase: 0, hull: 100, invuln: 0 },
    emitters: [],
    beacons: [],
    mines: [],
    walls: [],
    pulses: [],
    particles: [],
    wake: [],
    wakeTimer: 0,
    splitters: GI.Splitters ? GI.Splitters.createDefaultSplitters() : [],
    activeSplitter: 0,
    mirrors: GI.Mirrors ? GI.Mirrors.createDefaultMirrors() : [],
  };

  function loadLevel(idx) {
    levelIndex = idx;
    const def = GI.Levels[idx];
    state.time = 0;
    state.player = {
      x: def.player.x,
      y: def.player.y,
      vx: 0,
      vy: 0,
      angle: def.player.angle || 0,
      r: 16,
      phase: 0,
      hull: 100,
      invuln: 0,
    };
    state.emitters = def.emitters.map((e) => ({ ...e }));
    state.beacons = def.beacons.map((b) => ({ ...b, charge: 0 }));
    state.mines = def.mines.map((m) => ({ ...m }));
    state.walls = def.walls.map((w) => ({ ...w }));
    state.pulses = [];
    state.particles = [];
    state.wake = [];
    state.wakeTimer = 0;
    state.splitters = def.splitters
      ? def.splitters.map((s) => ({ ...s }))
      : GI.Splitters
      ? GI.Splitters.createDefaultSplitters()
      : [];
    state.activeSplitter = 0;
    state.mirrors = def.mirrors
      ? def.mirrors.map((m) => ({ ...m, inDir: { ...m.inDir } }))
      : GI.Mirrors
      ? GI.Mirrors.createDefaultMirrors()
      : [];

    levelSubtitle.textContent = def.name;
    levelHint.textContent = def.hint;
    updateHUD(0);
  }

  function showView(viewId) {
    document.querySelectorAll(".menu-view").forEach((v) => v.classList.remove("active"));
    const el = document.getElementById(viewId);
    if (el) el.classList.add("active");
    overlay.classList.add("visible");
  }

  function showOverlay(title, text, btnLabel) {
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    btnStart.textContent = btnLabel;
    showView("view-status");
  }

  function hideOverlay() {
    overlay.classList.remove("visible");
  }

  const SAVE_KEY = "gi_unlocked_level";
  function getUnlocked() {
    try {
      return Math.max(0, Math.min(GI.Levels.length - 1, parseInt(localStorage.getItem(SAVE_KEY) || "0", 10) || 0));
    } catch (_) {
      return 0;
    }
  }
  function saveUnlocked(idx) {
    try {
      if (idx > getUnlocked()) {
        localStorage.setItem(SAVE_KEY, String(Math.min(GI.Levels.length - 1, idx)));
      }
    } catch (_) {}
  }

  function refreshMenuState() {
    const unlocked = getUnlocked();
    const btnContinue = document.getElementById("btn-continue");
    if (btnContinue) btnContinue.disabled = unlocked <= 0;

    const settingAudio = document.getElementById("setting-audio");
    if (settingAudio) settingAudio.textContent = GI.Audio.isMuted() ? "OFF" : "ON";

    const grid = document.getElementById("level-grid");
    if (grid) {
      grid.innerHTML = "";
      GI.Levels.forEach((lvl, i) => {
        const card = document.createElement("button");
        card.className = "level-card";
        card.disabled = i > unlocked;
        card.innerHTML = `<span class="lvl-num">${i + 1}</span><span class="lvl-state">${i > unlocked ? "LOCKED" : i < unlocked ? "CLEARED" : "PLAY"}</span>`;
        card.addEventListener("click", () => {
          GI.Audio.unlock();
          GI.Audio.click();
          score = 0;
          loadLevel(i);
          mode = "playing";
          hideOverlay();
        });
        grid.appendChild(card);
      });
    }
  }

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 110;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 2 + Math.random() * 3,
        life: 0.6 + Math.random() * 0.4,
        color,
      });
    }
  }

  function phaseDelta(a, b) {
    let d = (a - b) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return Math.abs(d);
  }

  function updateHUD(fieldAmp) {
    hullBar.style.width = Math.max(0, state.player.hull) + "%";
    const remaining = Math.max(0, 180 - Math.floor(state.time));
    const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
    const ss = String(remaining % 60).padStart(2, "0");
    if (timerReadout) timerReadout.textContent = `${mm}:${ss}`;

    const deg = Math.round(((state.player.phase * 180) / Math.PI + 360) % 360);
    phaseReadout.textContent = deg + "°";

    if (splitterReadout && state.splitters) {
      const snapped = state.splitters.filter((s) => s.snapped).length;
      splitterReadout.textContent = `${snapped}/${state.splitters.length}`;
    }

    if (mirrorReadout && state.mirrors) {
      const angles = state.mirrors.map(
        (m) => `${Math.round(((m.targetAngle * 180) / Math.PI) % 360 + 360) % 360}°`
      );
      mirrorReadout.textContent = angles.join(" ");
    }

    if (progressBar && GI.Puzzle) {
      progressBar.style.width = GI.Puzzle.evaluate(state).progress + "%";
    }

    const done = state.beacons.filter((b) => b.charge >= 1).length;
    beaconReadout.textContent = `${done}/${state.beacons.length}`;
    scoreReadout.textContent = score;
    const analysis = GI.Waves.analyzeChannel(state.player.x, state.player.y, state.time, state.emitters, state.pulses);
    const stateTag =
      analysis.interferenceType === "constructive"
        ? "Constructive"
        : analysis.interferenceType === "destructive"
        ? "Destructive"
        : "Balanced";
    fieldReadout.textContent = `Amp: ${fieldAmp.toFixed(2)} • ${stateTag} (${analysis.balance}%)`;
  }

  function togglePause() {
    if (mode === "playing") {
      mode = "paused";
      showOverlay("Paused", "Take a moment to chart your course through the waves.", "Resume");
    } else if (mode === "paused") {
      mode = "playing";
      hideOverlay();
    }
  }

  function toggleMute() {
    const muted = GI.Audio.toggleMute();
    btnAudio.textContent = muted ? "🔇" : "🔊";
  }

  function restartLevel() {
    GI.Audio.unlock();
    GI.Audio.click();
    loadLevel(levelIndex);
    mode = "playing";
    hideOverlay();
  }

  function update(dt) {
    state.time += dt;
    const p = state.player;

    // Phase adjustment
    if (GI.Input.isDown("KeyQ")) p.phase -= 2.2 * dt;
    if (GI.Input.isDown("KeyE")) p.phase += 2.2 * dt;

    // Responsive WASD / Arrow movement: horizontal walking & vertical/staircase climbing
    const moveX =
      (GI.Input.isDown("KeyD") || GI.Input.isDown("ArrowRight") ? 1 : 0) -
      (GI.Input.isDown("KeyA") || GI.Input.isDown("ArrowLeft") ? 1 : 0);
    const moveY =
      (GI.Input.isDown("KeyS") || GI.Input.isDown("ArrowDown") ? 1 : 0) -
      (GI.Input.isDown("KeyW") || GI.Input.isDown("ArrowUp") ? 1 : 0);

    const onLadderOrStair =
      (p.x > 195 && p.x < 235 && p.y >= 145 && p.y <= 375) ||
      (p.x > 725 && p.x < 765 && p.y >= 360 && p.y <= 560) ||
      (p.x > 60 && p.x < 155 && p.y >= 145 && p.y <= 375) ||
      (p.x > 805 && p.x < 905 && p.y >= 360 && p.y <= 560);

    const moveAccel = onLadderOrStair ? 680 : 620;
    if (moveX !== 0 || moveY !== 0) {
      const mag = Math.hypot(moveX, moveY) || 1;
      const nx = moveX / mag;
      const ny = moveY / mag;
      p.vx += nx * moveAccel * dt;
      p.vy += ny * moveAccel * dt;
      p.angle = Math.atan2(ny, nx);
    }

    // Subtle wave field buoyancy force
    const grad = GI.Waves.sampleGradient(p.x, p.y, state.time, state.emitters, state.pulses);
    p.vx += grad.x * 260 * dt;
    p.vy += grad.y * 260 * dt;

    // Water drag
    const drag = Math.exp(-3.4 * dt);
    p.vx *= drag;
    p.vy *= drag;

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    if (p.invuln > 0) p.invuln -= dt;
    if (p.interactTimer > 0) p.interactTimer -= dt;

    if (GI.Mirrors && state.mirrors) {
      GI.Mirrors.update(state.mirrors, dt);
    }

    // E-key direct interaction with nearby beacons or mirrors/switches
    if (GI.Input.consumeInteract()) {
      GI.Audio.unlock();
      p.interactTimer = 0.45;
      let interacted = false;
      const nearMirror = GI.Mirrors && GI.Mirrors.findNearby(state.mirrors, p.x, p.y, 70);
      if (nearMirror) {
        GI.Mirrors.rotate(nearMirror);
        GI.Audio.click();
        spawnParticles(nearMirror.x, nearMirror.y, "#38e4ff", 10);
        interacted = true;
      }
      for (const b of state.beacons) {
        if (b.charge < 1 && Math.hypot(p.x - b.x, p.y - b.y) < b.r + p.r + 36) {
          b.charge = Math.min(1, b.charge + 0.35);
          GI.Audio.beaconChime(b.charge);
          spawnParticles(b.x, b.y, "#38e4ff", 10);
          interacted = true;
          if (b.charge >= 1) {
            score += 250;
            GI.Audio.beaconComplete();
            spawnParticles(b.x, b.y, "#3ce5a2", 22);
          }
        }
      }
      if (!interacted) {
        GI.Audio.click();
      }
    }

    // Phase pulse firing / mirror rotation (Space / Click)
    if (GI.Input.consumePulse()) {
      GI.Audio.unlock();
      const nearMirror = GI.Mirrors && GI.Mirrors.findNearby(state.mirrors, p.x, p.y, 70);
      if (nearMirror) {
        GI.Mirrors.rotate(nearMirror);
        spawnParticles(nearMirror.x, nearMirror.y, "#38e4ff", 10);
      }
      GI.Audio.pulse(p.phase);
      p.interactTimer = 0.3;
      const bx = p.x + Math.cos(p.angle) * 18;
      const by = p.y + Math.sin(p.angle) * 18;
      state.pulses.push(GI.Waves.createPulse(bx, by, p.phase));
      spawnParticles(bx, by, "#38e4ff", 7);
    }

    GI.Waves.updatePulses(state.pulses, dt);

    // Wake trail
    state.wakeTimer += dt;
    if (state.wakeTimer > 0.05 && Math.hypot(p.vx, p.vy) > 18) {
      state.wakeTimer = 0;
      state.wake.push({
        x: p.x - Math.cos(p.angle) * 16,
        y: p.y - Math.sin(p.angle) * 16,
        r: 4,
        life: 0.9,
      });
    }
    for (let i = state.wake.length - 1; i >= 0; i--) {
      state.wake[i].r += 14 * dt;
      state.wake[i].life -= dt * 1.1;
      if (state.wake[i].life <= 0) state.wake.splice(i, 1);
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      pt.life -= dt * 1.4;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    // Bounds & Wall collisions
    if (GI.Collision.clampToBounds(p, W, H, p.r)) {
      GI.Audio.bump();
    }
    for (const w of state.walls) {
      const hit = GI.Collision.circleVsRect(p, w);
      if (hit && GI.Collision.resolveBounce(p, hit, 0.4)) {
        GI.Audio.bump();
      }
    }

    // Emitter collisions
    for (const e of state.emitters) {
      const hit = GI.Collision.circleVsCircle(p, { x: e.x, y: e.y, r: 15 });
      if (hit && GI.Collision.resolveBounce(p, hit, 0.5)) {
        GI.Audio.bump();
      }
    }

    // Moving cannon ballast & collisions
    if (GI.Ballast) {
      GI.Ballast.update(state.mines, state.time);
    }
    for (const m of state.mines) {
      if (!GI.Ballast && m.ampY) {
        m.y = m.baseY + Math.sin(state.time * m.speed) * m.ampY;
      }
      const hit = GI.Collision.circleVsCircle(p, m);
      if (hit) {
        GI.Collision.resolveBounce(p, hit, 0.85);
        if (p.invuln <= 0) {
          p.hull -= 34;
          p.invuln = 1.1;
          GI.Audio.mineHit();
          spawnParticles(m.x, m.y, "#ff5b6e", 18);
          if (p.hull <= 0) {
            mode = "gameover";
            showOverlay("Hull Breached", "The Acoustic Mines shattered your galleon. Chart a calmer line!", "Retry Level");
            return;
          }
        }
      }
    }

    // Keyboard control for active wave-splitter ([ / ] keys)
    if (state.splitters && state.splitters.length > 0 && GI.Splitters) {
      const sp = state.splitters[state.activeSplitter || 0];
      const nudge =
        (GI.Input.isDown("BracketRight") ? 1 : 0) -
        (GI.Input.isDown("BracketLeft") ? 1 : 0);
      if (nudge !== 0 && sp) {
        sp.pos = Math.max(0, Math.min(1, sp.pos + nudge * 0.55 * dt));
        GI.Splitters.checkSnap(sp, (_s, c) => {
          GI.Audio.beaconComplete();
          spawnParticles(c.x, c.y, "#3ce5a2", 16);
          score += 50;
        });
      }
    }

    // Beacons charging
    const fieldAmp = GI.Waves.sampleField(p.x, p.y, state.time, state.emitters, state.pulses);
    let allDone = true;
    chimeTimer -= dt;

    for (const b of state.beacons) {
      if (b.charge >= 1) continue;
      allDone = false;
      const dist = Math.hypot(p.x - b.x, p.y - b.y);
      if (dist < b.r + p.r + 18) {
        const phaseOk = b.targetPhase === null || phaseDelta(p.phase, b.targetPhase) < 0.45;
        if (phaseOk) {
          const boost = 0.55 + Math.abs(fieldAmp) * 0.45;
          b.charge += boost * dt;
          if (chimeTimer <= 0) {
            chimeTimer = 0.16;
            GI.Audio.beaconChime(b.charge);
          }
          if (b.charge >= 1) {
            b.charge = 1;
            score += 250;
            GI.Audio.beaconComplete();
            spawnParticles(b.x, b.y, "#3ce5a2", 22);
          }
        }
      }
    }

    updateHUD(fieldAmp);

    // Update explorer character animation state
    const spd = Math.hypot(p.vx, p.vy);
    const charging = state.beacons.some(
      (b) => b.charge < 1 && Math.hypot(p.x - b.x, p.y - b.y) < b.r + p.r + 18
    );
    if (p.invuln > 0.3) {
      p.animState = "startled";
    } else if (allDone && state.beacons.length > 0) {
      p.animState = "victory";
    } else if (charging || p.interactTimer > 0) {
      p.animState = "interacting";
    } else if (onLadderOrStair && Math.abs(moveY) > 0) {
      p.animState = "climbing";
    } else if (spd > 24) {
      p.animState = "walking";
    } else {
      p.animState = "idle";
    }

    // Evaluate interactive puzzle state & exit hatch
    if (GI.Puzzle) {
      const pz = GI.Puzzle.evaluate(state);
      state.hatchUnlocked = pz.hatchUnlocked;
      levelHint.textContent = `[${pz.progress}%] ${pz.hint}`;
    }

    if (allDone && state.beacons.length > 0 && state.hatchUnlocked) {
      score += 100 + Math.round(p.hull);
      GI.Audio.levelClear();
      saveUnlocked(levelIndex + 1);
      if (levelIndex + 1 < GI.Levels.length) {
        mode = "levelclear";
        showOverlay("Harbor Cleared!", `All Resonance Beacons aligned! Total Score: ${score}`, "Next Level");
      } else {
        mode = "victory";
        showOverlay("Master Navigator!", `You conquered the Grand Interferometer! Final Score: ${score}`, "Play Again");
      }
    }
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (mode === "playing") {
      update(dt);
    } else if (mode === "title") {
      state.time += dt;
    }

    GI.Renderer.render(ctx, W, H, state);
    requestAnimationFrame(loop);
  }

  function openMainMenu() {
    mode = "title";
    refreshMenuState();
    showView("view-main");
  }

  document.getElementById("btn-play").addEventListener("click", () => {
    GI.Audio.unlock();
    GI.Audio.click();
    score = 0;
    loadLevel(0);
    mode = "playing";
    hideOverlay();
  });

  document.getElementById("btn-continue").addEventListener("click", () => {
    GI.Audio.unlock();
    GI.Audio.click();
    score = 0;
    loadLevel(getUnlocked());
    mode = "playing";
    hideOverlay();
  });

  document.getElementById("btn-levels").addEventListener("click", () => {
    GI.Audio.unlock();
    GI.Audio.click();
    refreshMenuState();
    showView("view-levels");
  });

  const storyScenes = [
    {
      badge: "SCENE 1 OF 4 • 1894",
      title: "The Descent",
      body: "Beneath the abyssal trench lies the HMS Interferometer, a brass-hulled observatory galleon built to harness coherent ocean waves. Centuries ago, a rogue maelstrom carried it into the deep.",
    },
    {
      badge: "SCENE 2 OF 4 • THE RUINS",
      title: "Dormant Wave Channels",
      body: "Ancient lighthouse emitters still pulse through sunken arches and coral reefs, casting glowing cyan interference channels waiting to be balanced once more.",
    },
    {
      badge: "SCENE 3 OF 4 • THE EXPLORER",
      title: "The Last Navigator",
      body: "Clad in a riveted brass diving helmet and teal suit, the underwater explorer boards the weathered decks to operate brass rigging splitters and mechanical mirror switches.",
    },
    {
      badge: "SCENE 4 OF 4 • RESTORATION",
      title: "Reclaim the Treasure Chamber",
      body: "Balance each channel, outmaneuver the moving cannon ballast, align the mirrors to 45°/135°, and awaken all five chambers to restore the galleon's heart.",
    },
  ];
  let storyIdx = 0;

  function renderStoryScene() {
    const sc = storyScenes[storyIdx];
    const b = document.getElementById("story-badge");
    const t = document.getElementById("story-title");
    const body = document.getElementById("story-body");
    if (b) b.textContent = sc.badge;
    if (t) t.textContent = sc.title;
    if (body) body.textContent = sc.body;
    const prev = document.getElementById("btn-story-prev");
    const next = document.getElementById("btn-story-next");
    if (prev) prev.disabled = storyIdx === 0;
    if (next) next.textContent = storyIdx === storyScenes.length - 1 ? "Set Sail →" : "Next Scene →";
  }

  document.getElementById("btn-story").addEventListener("click", () => {
    GI.Audio.unlock();
    GI.Audio.click();
    storyIdx = 0;
    renderStoryScene();
    showView("view-story");
  });

  document.getElementById("btn-story-prev").addEventListener("click", () => {
    if (storyIdx > 0) {
      storyIdx--;
      GI.Audio.click();
      renderStoryScene();
    }
  });

  document.getElementById("btn-story-next").addEventListener("click", () => {
    GI.Audio.unlock();
    GI.Audio.click();
    if (storyIdx < storyScenes.length - 1) {
      storyIdx++;
      renderStoryScene();
    } else {
      score = 0;
      loadLevel(0);
      mode = "playing";
      hideOverlay();
    }
  });

  document.getElementById("btn-howto").addEventListener("click", () => {
    GI.Audio.unlock();
    GI.Audio.click();
    showView("view-howto");
  });

  document.getElementById("btn-settings").addEventListener("click", () => {
    GI.Audio.unlock();
    GI.Audio.click();
    refreshMenuState();
    showView("view-settings");
  });

  document.getElementById("btn-credits").addEventListener("click", () => {
    GI.Audio.unlock();
    GI.Audio.click();
    showView("view-credits");
  });

  document.querySelectorAll(".back-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      GI.Audio.click();
      openMainMenu();
    });
  });

  document.getElementById("setting-audio").addEventListener("click", () => {
    GI.Audio.unlock();
    toggleMute();
    refreshMenuState();
  });

  document.getElementById("setting-reset").addEventListener("click", () => {
    try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
    GI.Audio.click();
    refreshMenuState();
  });

  document.getElementById("btn-to-menu").addEventListener("click", () => {
    GI.Audio.click();
    openMainMenu();
  });

  btnStart.addEventListener("click", () => {
    GI.Audio.unlock();
    GI.Audio.click();
    if (mode === "title" || mode === "victory") {
      score = 0;
      loadLevel(0);
    } else if (mode === "levelclear") {
      loadLevel(levelIndex + 1);
    } else if (mode === "gameover") {
      loadLevel(levelIndex);
    }
    mode = "playing";
    hideOverlay();
  });

  btnAudio.addEventListener("click", () => {
    GI.Audio.unlock();
    toggleMute();
  });
  btnRestart.addEventListener("click", restartLevel);
  btnPause.addEventListener("click", togglePause);

  // Mouse dragging for wave-splitters along brass rigging tracks
  let draggingSplitter = -1;
  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  }
  canvas.addEventListener("pointerdown", (e) => {
    if (mode !== "playing") return;
    const pt = getCanvasCoords(e);
    if (GI.Mirrors && state.mirrors) {
      const m = GI.Mirrors.findHit(state.mirrors, pt.x, pt.y);
      if (m) {
        GI.Audio.unlock();
        GI.Mirrors.rotate(m);
        GI.Audio.click();
        spawnParticles(m.x, m.y, "#38e4ff", 10);
        return;
      }
    }
    if (!GI.Splitters) return;
    for (let i = 0; i < state.splitters.length; i++) {
      const c = GI.Splitters.getCoords(state.splitters[i]);
      if (Math.hypot(pt.x - c.x, pt.y - c.y) < 26) {
        draggingSplitter = i;
        state.activeSplitter = i;
        canvas.setPointerCapture(e.pointerId);
        return;
      }
    }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (draggingSplitter < 0 || !GI.Splitters) return;
    const pt = getCanvasCoords(e);
    const sp = state.splitters[draggingSplitter];
    sp.pos = GI.Splitters.projectToTrack(sp, pt.x, pt.y);
    GI.Splitters.checkSnap(sp, (_s, c) => {
      GI.Audio.beaconComplete();
      spawnParticles(c.x, c.y, "#3ce5a2", 16);
      score += 50;
    });
  });
  canvas.addEventListener("pointerup", () => {
    draggingSplitter = -1;
  });

  GI.Input.init(canvas, {
    onPause: togglePause,
    onRestart: restartLevel,
    onMute: toggleMute,
  });

  loadLevel(0);
  refreshMenuState();
  requestAnimationFrame(loop);
})();
