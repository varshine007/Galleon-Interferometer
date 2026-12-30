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

        let r, g, b;
        if (norm >= 0) {
          // Calm teal -> luminous cyan/gold crests (constructive interference)
          const k = norm;
          r = 8 + k * k * 90;
          g = 48 + k * 170;
          b = 82 + k * 165;
        } else {
          // Calm teal -> deep navy troughs (destructive interference)
          const k = -norm;
          r = 8 - k * 5;
          g = 48 - k * 34;
          b = 82 - k * 48;
        }

        data[idx++] = r;
        data[idx++] = g;
        data[idx++] = b;
        data[idx++] = 255;
      }
    }

    offCtx.putImageData(imgData, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(offCanvas, 0, 0, width, height);
    ctx.restore();
  }

  function drawWalls(ctx, walls) {
    for (const w of walls) {
      ctx.save();
      ctx.fillStyle = "#1c2e3d";
      ctx.strokeStyle = "#4d7894";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(w.x, w.y, w.w, w.h, 6);
      ctx.fill();
      ctx.stroke();

      // Stone highlight bevel
      ctx.strokeStyle = "rgba(180, 225, 250, 0.16)";
      ctx.lineWidth = 1;
      ctx.strokeRect(w.x + 4, w.y + 4, w.w - 8, w.h - 8);
      ctx.restore();
    }
  }

  function drawEmitters(ctx, emitters, t) {
    for (const e of emitters) {
      ctx.save();
      ctx.translate(e.x, e.y);

      // Rotating lighthouse beam
      const beamAngle = t * 1.1 + (e.phase || 0);
      const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, 56);
      grad.addColorStop(0, "rgba(102, 238, 255, 0.45)");
      grad.addColorStop(1, "rgba(102, 238, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 56, beamAngle - 0.3, beamAngle + 0.3);
      ctx.closePath();
      ctx.fill();

      // Buoy / Lighthouse base
      ctx.fillStyle = "#0e2233";
      ctx.strokeStyle = "#38e4ff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#b8f9ff";
      ctx.beginPath();
      ctx.arc(0, 0, 5 + Math.sin(t * e.omega) * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawBeacons(ctx, beacons, t) {
    for (const b of beacons) {
      ctx.save();
      ctx.translate(b.x, b.y);
      const done = b.charge >= 1;

      // Outer pulse ring
      const glowR = b.r + 8 + Math.sin(t * 4) * 3;
      ctx.strokeStyle = done ? "rgba(60, 229, 162, 0.7)" : "rgba(245, 201, 107, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, glowR, 0, Math.PI * 2);
      ctx.stroke();

      // Base disc
      ctx.fillStyle = done ? "rgba(60, 229, 162, 0.25)" : "rgba(245, 201, 107, 0.14)";
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, Math.PI * 2);
      ctx.fill();

      // Charge arc
      if (b.charge > 0) {
        ctx.strokeStyle = done ? "#3ce5a2" : "#f5c96b";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, b.charge));
        ctx.stroke();
      }

      // Target phase marker if required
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

      ctx.strokeStyle = `rgba(255, 91, 110, ${0.35 + pulse * 0.4})`;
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

  function drawWake(ctx, wake) {
    for (const p of wake) {
      ctx.save();
      ctx.fillStyle = `rgba(180, 245, 255, ${p.life * 0.35})`;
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

    // Phase indicator ring around ship
    ctx.strokeStyle = "rgba(56, 228, 255, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, player.r + 8, player.phase - 0.35, player.phase + 0.35);
    ctx.stroke();

    ctx.rotate(player.angle);

    // Hull shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(-2, 4, 22, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wooden hull
    ctx.fillStyle = "#8c542b";
    ctx.strokeStyle = "#f0c68c";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.quadraticCurveTo(10, 12, -16, 10);
    ctx.lineTo(-20, 0);
    ctx.lineTo(-16, -10);
    ctx.quadraticCurveTo(10, -12, 22, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Deck planking
    ctx.fillStyle = "#b5743f";
    ctx.beginPath();
    ctx.ellipse(-2, 0, 13, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Billowing sail
    const billow = 4 + Math.sin(t * 5) * 1.2 + Math.min(4, Math.hypot(player.vx, player.vy) * 0.02);
    ctx.fillStyle = "#f4f9fc";
    ctx.strokeStyle = "#8ecae6";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(2, -13);
    ctx.quadraticCurveTo(2 + billow, 0, 2, 13);
    ctx.quadraticCurveTo(2 + billow * 0.35, 0, 2, -13);
    ctx.fill();
    ctx.stroke();

    // Mast & bow emitter crystal
    ctx.fillStyle = "#4d2a12";
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = player.invuln > 0 && Math.floor(t * 16) % 2 === 0 ? "#ff5b6e" : "#38e4ff";
    ctx.beginPath();
    ctx.arc(20, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function render(ctx, width, height, state) {
    renderWaveField(ctx, width, height, state.time, state.emitters, state.pulses);
    drawWake(ctx, state.wake);
    drawWalls(ctx, state.walls);
    drawBeacons(ctx, state.beacons, state.time);
    drawEmitters(ctx, state.emitters, state.time);
    drawMines(ctx, state.mines, state.time);
    drawGalleon(ctx, state.player, state.time);
    drawParticles(ctx, state.particles);
  }

  return { render };
})();
