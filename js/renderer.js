window.GI = window.GI || {};

GI.Renderer = (function () {
  // Low-res offscreen canvas for fast, smooth 2D wave interference heatmap
  const fieldW = 160;
  const fieldH = 97;
  const offCanvas = document.createElement("canvas");
  offCanvas.width = fieldW;
  offCanvas.height = fieldH;
  const offCtx = offCanvas.getContext("2d");
  const imgData = offCtx.createImageData(fieldW, fieldH);

  // Ambient floating bubbles
  const bubbles = Array.from({ length: 42 }, (_, i) => ({
    x: (i * 97) % 960,
    y: (i * 131) % 580,
    r: 1.5 + (i % 5) * 0.95,
    speed: 14 + (i % 7) * 5,
    wobble: i * 1.3,
  }));

  // Sunken ruins silhouette layout (background depth layer)
  const ruins = [
    { x: 90, y: 460, w: 38, h: 130, arch: false },
    { x: 185, y: 420, w: 28, h: 170, arch: true },
    { x: 760, y: 430, w: 32, h: 160, arch: true },
    { x: 855, y: 470, w: 42, h: 120, arch: false },
    { x: 430, y: 495, w: 100, h: 95, arch: true },
  ];

  // Decorative branching corals
  const corals = [
    { x: 42, y: 560, scale: 1.15, color: "#e06d7a", sway: 0.3 },
    { x: 132, y: 572, scale: 0.85, color: "#4dd0b8", sway: 1.7 },
    { x: 255, y: 574, scale: 0.95, color: "#f09c67", sway: 2.4 },
    { x: 705, y: 575, scale: 1.0, color: "#4dd0b8", sway: 0.9 },
    { x: 825, y: 568, scale: 1.1, color: "#e06d7a", sway: 2.1 },
    { x: 915, y: 562, scale: 0.9, color: "#f09c67", sway: 1.1 },
    { x: 64, y: 24, scale: 0.7, color: "#38b6b0", sway: 0.6 },
    { x: 896, y: 28, scale: 0.75, color: "#d4728a", sway: 1.9 },
  ];

  function drawCinematicBackground(ctx, width, height, t) {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, "#0b3d59");
    bg.addColorStop(0.38, "#062538");
    bg.addColorStop(1, "#020c16");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Volumetric sunbeams (god rays) descending from the surface
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const baseX = 90 + i * 165 + Math.sin(t * 0.25 + i * 1.4) * 28;
      const spread = 85 + (i % 3) * 24;
      const rayGrad = ctx.createLinearGradient(baseX, 0, baseX + 120, height * 0.88);
      rayGrad.addColorStop(0, "rgba(110, 232, 255, 0.14)");
      rayGrad.addColorStop(0.55, "rgba(56, 198, 224, 0.05)");
      rayGrad.addColorStop(1, "rgba(56, 198, 224, 0)");

      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(baseX - spread * 0.35, 0);
      ctx.lineTo(baseX + spread * 0.35, 0);
      ctx.lineTo(baseX + spread * 1.45, height);
      ctx.lineTo(baseX - spread * 0.2, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawRuins(ctx, t) {
    ctx.save();
    for (const r of ruins) {
      const grad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
      grad.addColorStop(0, "rgba(22, 58, 76, 0.55)");
      grad.addColorStop(1, "rgba(6, 20, 32, 0.85)");
      ctx.fillStyle = grad;
      ctx.strokeStyle = "rgba(88, 178, 204, 0.16)";
      ctx.lineWidth = 1.5;

      if (r.arch) {
        // Ancient stone archway
        ctx.beginPath();
        ctx.roundRect(r.x, r.y, r.w, r.h, 4);
        ctx.fill();
        ctx.stroke();

        // Broken capital stone
        ctx.fillRect(r.x - 6, r.y - 8, r.w + 12, 10);
        // Subtle moss / glow seam
        ctx.fillStyle = `rgba(56, 228, 255, ${0.12 + 0.06 * Math.sin(t * 1.5 + r.x)})`;
        ctx.fillRect(r.x + 6, r.y + 18, 3, r.h * 0.5);
      } else {
        ctx.beginPath();
        ctx.roundRect(r.x, r.y, r.w, r.h, 5);
        ctx.fill();
        ctx.stroke();
        // Horizontal masonry lines
        ctx.strokeStyle = "rgba(6, 20, 32, 0.45)";
        for (let y = r.y + 22; y < r.y + r.h; y += 22) {
          ctx.beginPath();
          ctx.moveTo(r.x + 2, y);
          ctx.lineTo(r.x + r.w - 2, y);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  function renderWaveField(ctx, width, height, t, emitters, pulses) {
    const data = imgData.data;
    const scaleX = width / fieldW;
    const scaleY = height / fieldH;

    let idx = 0;
    for (let j = 0; j < fieldH; j++) {
      const y = (j + 0.5) * scaleY;
      for (let i = 0; i < fieldW; i++) {
        const x = (i + 0.5) * scaleX;
        const val = GI.Waves.sampleField(x, y, t, emitters, pulses);
        const norm = Math.max(-1, Math.min(1, val * 0.65));

        if (norm >= 0) {
          // Glowing cyan wave channels (constructive interference)
          const k = norm;
          const crest = Math.pow(k, 1.45);
          data[idx++] = 18 + crest * 85;
          data[idx++] = 165 + crest * 88;
          data[idx++] = 210 + crest * 45;
          data[idx++] = Math.round(k * 135);
        } else {
          // Moody deep trough shading
          const k = -norm;
          data[idx++] = 2;
          data[idx++] = 12;
          data[idx++] = 24;
          data[idx++] = Math.round(k * 85);
        }
      }
    }

    offCtx.putImageData(imgData, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(offCanvas, 0, 0, width, height);
    ctx.restore();
  }

  function drawCorals(ctx, t) {
    for (const c of corals) {
      ctx.save();
      ctx.translate(c.x, c.y);
      const sway = Math.sin(t * 1.4 + c.sway) * 0.08;
      ctx.rotate(sway);
      ctx.scale(c.scale, c.scale);
      ctx.strokeStyle = c.color;
      ctx.lineCap = "round";
      ctx.lineWidth = 4.5;
      ctx.globalAlpha = 0.72;

      const branches = [
        [0, 0, -4, -22],
        [-4, -22, -16, -38],
        [-4, -22, 2, -42],
        [0, 0, 10, -24],
        [10, -24, 20, -36],
      ];
      for (const [x1, y1, x2, y2] of branches) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawWalls(ctx, walls) {
    for (const w of walls) {
      ctx.save();

      // Ancient wooden galleon deck timber / bulkhead beam
      const wood = ctx.createLinearGradient(w.x, w.y, w.x + w.w, w.y + w.h);
      wood.addColorStop(0, "#4a2f1d");
      wood.addColorStop(0.5, "#6b4328");
      wood.addColorStop(1, "#382214");
      ctx.fillStyle = wood;
      ctx.strokeStyle = "#c99a54";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(w.x, w.y, w.w, w.h, 5);
      ctx.fill();
      ctx.stroke();

      // Plank seams
      ctx.strokeStyle = "rgba(22, 12, 6, 0.55)";
      ctx.lineWidth = 1.2;
      if (w.h >= w.w) {
        for (let x = w.x + 11; x < w.x + w.w - 4; x += 11) {
          ctx.beginPath();
          ctx.moveTo(x, w.y + 4);
          ctx.lineTo(x, w.y + w.h - 4);
          ctx.stroke();
        }
      } else {
        for (let y = w.y + 11; y < w.y + w.h - 4; y += 11) {
          ctx.beginPath();
          ctx.moveTo(w.x + 4, y);
          ctx.lineTo(w.x + w.w - 4, y);
          ctx.stroke();
        }
      }

      // Corner brass rivets
      ctx.fillStyle = "#e8be6a";
      const inset = 6;
      const rivets = [
        [w.x + inset, w.y + inset],
        [w.x + w.w - inset, w.y + inset],
        [w.x + inset, w.y + w.h - inset],
        [w.x + w.w - inset, w.y + w.h - inset],
      ];
      for (const [rx, ry] of rivets) {
        ctx.beginPath();
        ctx.arc(rx, ry, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  function drawEmitters(ctx, emitters, t) {
    for (const e of emitters) {
      ctx.save();
      ctx.translate(e.x, e.y);

      // Rotating bioluminescent light beam
      const beamAngle = t * 1.1 + (e.phase || 0);
      const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, 62);
      grad.addColorStop(0, "rgba(72, 240, 255, 0.5)");
      grad.addColorStop(1, "rgba(72, 240, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 62, beamAngle - 0.32, beamAngle + 0.32);
      ctx.closePath();
      ctx.fill();

      // Rotating brass gear teeth
      ctx.save();
      ctx.rotate(t * 0.65 + (e.phase || 0));
      ctx.fillStyle = "#b8873d";
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-3, -19, 6, 6);
      }
      ctx.restore();

      // Brass machinery housing
      const brass = ctx.createRadialGradient(-4, -4, 2, 0, 0, 16);
      brass.addColorStop(0, "#f5d487");
      brass.addColorStop(0.6, "#b88437");
      brass.addColorStop(1, "#5c3e15");
      ctx.fillStyle = brass;
      ctx.strokeStyle = "#f2cb77";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing cyan wave core
      ctx.fillStyle = "#b8f9ff";
      ctx.shadowColor = "#38e4ff";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, 5.2 + Math.sin(t * e.omega) * 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawBeacons(ctx, beacons, t) {
    for (const b of beacons) {
      ctx.save();
      ctx.translate(b.x, b.y);
      const done = b.charge >= 1;

      const glowR = b.r + 8 + Math.sin(t * 4) * 3;
      ctx.strokeStyle = done ? "rgba(60, 229, 162, 0.75)" : "rgba(232, 190, 106, 0.52)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, glowR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = done ? "rgba(60, 229, 162, 0.24)" : "rgba(232, 190, 106, 0.14)";
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, Math.PI * 2);
      ctx.fill();

      if (b.charge > 0) {
        ctx.strokeStyle = done ? "#3ce5a2" : "#e8be6a";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, b.charge));
        ctx.stroke();
      }

      if (b.targetPhase !== null && !done) {
        const deg = Math.round(((b.targetPhase * 180) / Math.PI + 360) % 360);
        ctx.fillStyle = "#ffe6a6";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(deg + "°", 0, 0);
      } else {
        ctx.fillStyle = done ? "#3ce5a2" : "#f5c96b";
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  function drawMines(ctx, mines, t) {
    for (const m of mines) {
      ctx.save();
      ctx.translate(m.x, m.y);
      const pulse = 0.5 + 0.5 * Math.sin(t * 6 + m.x);

      ctx.strokeStyle = `rgba(255, 91, 110, ${0.38 + pulse * 0.42})`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + t * 0.4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (m.r - 4), Math.sin(a) * (m.r - 4));
        ctx.lineTo(Math.cos(a) * (m.r + 5), Math.sin(a) * (m.r + 5));
        ctx.stroke();
      }

      ctx.fillStyle = "#2b161d";
      ctx.strokeStyle = "#ff5b6e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, m.r - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pulse > 0.5 ? "#ff7a88" : "#80202e";
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawBubbles(ctx, width, height, t) {
    ctx.save();
    for (const b of bubbles) {
      const y = (height - ((b.y + t * b.speed) % (height + 40))) + 20;
      const x = (b.x + Math.sin(t * 1.6 + b.wobble) * 14 + width) % width;
      ctx.strokeStyle = "rgba(185, 245, 255, 0.38)";
      ctx.fillStyle = "rgba(185, 245, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
      ctx.beginPath();
      ctx.arc(x - b.r * 0.32, y - b.r * 0.32, b.r * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWake(ctx, wake) {
    for (const p of wake) {
      ctx.save();
      ctx.fillStyle = `rgba(180, 245, 255, ${p.life * 0.38})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawParticles(ctx, particles) {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawGalleon(ctx, player, t) {
    ctx.save();
    ctx.translate(player.x, player.y);

    // Phase indicator arc around ship
    ctx.strokeStyle = "rgba(56, 228, 255, 0.48)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, player.r + 9, player.phase - 0.38, player.phase + 0.38);
    ctx.stroke();

    ctx.rotate(player.angle);

    // Soft cyan hull underglow
    ctx.shadowColor = "rgba(56, 228, 255, 0.35)";
    ctx.shadowBlur = 14;

    // Ancient wooden hull
    ctx.fillStyle = "#7d4822";
    ctx.strokeStyle = "#e8be6a";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.quadraticCurveTo(10, 12, -16, 10);
    ctx.lineTo(-20, 0);
    ctx.lineTo(-16, -10);
    ctx.quadraticCurveTo(10, -12, 22, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Deck planking
    ctx.fillStyle = "#ad6d38";
    ctx.beginPath();
    ctx.ellipse(-2, 0, 13, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Billowing sail
    const billow = 4 + Math.sin(t * 5) * 1.2 + Math.min(4, Math.hypot(player.vx, player.vy) * 0.02);
    ctx.fillStyle = "#f2efe6";
    ctx.strokeStyle = "#a3d8e8";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(2, -13);
    ctx.quadraticCurveTo(2 + billow, 0, 2, 13);
    ctx.quadraticCurveTo(2 + billow * 0.35, 0, 2, -13);
    ctx.fill();
    ctx.stroke();

    // Brass mast cap & bow emitter crystal
    ctx.fillStyle = "#d9a74a";
    ctx.beginPath();
    ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = player.invuln > 0 && Math.floor(t * 16) % 2 === 0 ? "#ff5b6e" : "#38e4ff";
    ctx.beginPath();
    ctx.arc(20, 0, 3.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawVignette(ctx, width, height) {
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.48,
      Math.min(width, height) * 0.36,
      width * 0.5,
      height * 0.5,
      width * 0.7
    );
    vig.addColorStop(0, "rgba(0, 0, 0, 0)");
    vig.addColorStop(1, "rgba(1, 8, 16, 0.52)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }

  function render(ctx, width, height, state) {
    drawCinematicBackground(ctx, width, height, state.time);
    drawRuins(ctx, state.time);
    if (GI.Interiors) {
      GI.Interiors.draw(ctx, width, height, state.time);
    }
    renderWaveField(ctx, width, height, state.time, state.emitters, state.pulses);
    drawCorals(ctx, state.time);
    drawWake(ctx, state.wake);
    drawWalls(ctx, state.walls);
    drawBeacons(ctx, state.beacons, state.time);
    if (GI.Splitters && state.splitters) {
      GI.Splitters.draw(ctx, state.splitters, state.activeSplitter, state.time);
    }
    if (GI.Mirrors && state.mirrors) {
      GI.Mirrors.draw(ctx, state.mirrors, state.time);
    }
    if (GI.Puzzle) {
      GI.Puzzle.drawHatch(ctx, width - 38, height * 0.5, !!state.hatchUnlocked, state.time);
    }
    drawEmitters(ctx, state.emitters, state.time);
    if (GI.Ballast) {
      GI.Ballast.draw(ctx, state.mines, state.time);
    } else {
      drawMines(ctx, state.mines, state.time);
    }
    drawGalleon(ctx, state.player, state.time);
    if (GI.Explorer) {
      const p = state.player;
      const facing = Math.cos(p.angle) < -0.1 ? -1 : 1;
      GI.Explorer.draw(ctx, p.x, p.y - 10, state.time, p.animState || "idle", 0.72, facing);
    }
    drawParticles(ctx, state.particles);
    drawBubbles(ctx, width, height, state.time);
    drawVignette(ctx, width, height);
  }

  return { render };
})();
