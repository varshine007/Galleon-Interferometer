window.GI = window.GI || {};

GI.Mirrors = (function () {
  const STEP = Math.PI / 4; // exact 45 degrees

  function createDefaultMirrors() {
    return [
      {
        id: "M1",
        x: 340,
        y: 290,
        switchX: 300,
        switchY: 348,
        targetAngle: STEP,
        displayAngle: STEP,
        inDir: { x: 1, y: 0 },
      },
      {
        id: "M2",
        x: 620,
        y: 290,
        switchX: 660,
        switchY: 348,
        targetAngle: -STEP,
        displayAngle: -STEP,
        inDir: { x: -1, y: 0 },
      },
    ];
  }

  function rotate(mirror) {
    mirror.targetAngle += STEP;
  }

  function update(mirrors, dt) {
    if (!mirrors) return;
    const lerp = Math.min(1, dt * 11);
    for (const m of mirrors) {
      m.displayAngle += (m.targetAngle - m.displayAngle) * lerp;
    }
  }

  function reflect(dir, mirrorAngle) {
    // Mirror surface normal is perpendicular to the mirror bar
    const nx = -Math.sin(mirrorAngle);
    const ny = Math.cos(mirrorAngle);
    const dot = dir.x * nx + dir.y * ny;
    return {
      x: dir.x - 2 * dot * nx,
      y: dir.y - 2 * dot * ny,
    };
  }

  function findHit(mirrors, px, py) {
    if (!mirrors) return null;
    for (const m of mirrors) {
      if (Math.hypot(px - m.x, py - m.y) < 30 || Math.hypot(px - m.switchX, py - m.switchY) < 22) {
        return m;
      }
    }
    return null;
  }

  function findNearby(mirrors, px, py, radius) {
    if (!mirrors) return null;
    const r = radius || 62;
    for (const m of mirrors) {
      if (Math.hypot(px - m.x, py - m.y) < r || Math.hypot(px - m.switchX, py - m.switchY) < r) {
        return m;
      }
    }
    return null;
  }

  function draw(ctx, mirrors, t) {
    if (!mirrors || !mirrors.length) return;

    for (const m of mirrors) {
      ctx.save();

      // Glowing conduit connecting mechanical switch to mirror
      ctx.strokeStyle = "rgba(56, 228, 255, 0.35)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(m.switchX, m.switchY);
      ctx.lineTo(m.x, m.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Mechanical brass lever switch
      ctx.save();
      ctx.translate(m.switchX, m.switchY);
      ctx.fillStyle = "#4d3316";
      ctx.strokeStyle = "#e8be6a";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-10, -8, 20, 16, 4);
      ctx.fill();
      ctx.stroke();

      const leverDir = Math.round(m.targetAngle / STEP) % 2 === 0 ? -0.45 : 0.45;
      ctx.rotate(leverDir);
      ctx.strokeStyle = "#f2cb77";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -14);
      ctx.stroke();
      ctx.fillStyle = "#38e4ff";
      ctx.beginPath();
      ctx.arc(0, -14, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Incoming & reflected cyan light rays (accurate reflection law)
      const inLen = 68;
      const outDir = reflect(m.inDir, m.displayAngle);
      const outLen = 92;

      ctx.strokeStyle = "rgba(56, 228, 255, 0.48)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(m.x - m.inDir.x * inLen, m.y - m.inDir.y * inLen);
      ctx.lineTo(m.x, m.y);
      ctx.stroke();

      ctx.strokeStyle = `rgba(140, 255, 210, ${0.55 + Math.sin(t * 5) * 0.15})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x + outDir.x * outLen, m.y + outDir.y * outLen);
      ctx.stroke();

      // Rotating brass-framed mirror panel
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.displayAngle);

      ctx.fillStyle = "#7a5219";
      ctx.strokeStyle = "#f2cb77";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-24, -5, 48, 10, 4);
      ctx.fill();
      ctx.stroke();

      // Polished reflective cyan-glass face
      ctx.fillStyle = "#a8f6ff";
      ctx.fillRect(-20, -2, 40, 4);

      // Center brass pivot pin
      ctx.fillStyle = "#e8be6a";
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Degree readout badge
      const deg = Math.round(((m.targetAngle * 180) / Math.PI) % 360 + 360) % 360;
      ctx.fillStyle = "rgba(232, 190, 106, 0.85)";
      ctx.font = "bold 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(deg + "°", m.x, m.y - 24);

      ctx.restore();
    }
  }

  return {
    createDefaultMirrors,
    rotate,
    update,
    reflect,
    findHit,
    findNearby,
    draw,
  };
})();
