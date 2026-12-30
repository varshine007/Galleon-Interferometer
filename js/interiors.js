window.GI = window.GI || {};

GI.Interiors = (function () {
  const decks = [
    { x: 0, y: 152, w: 960, h: 14 },
    { x: 0, y: 368, w: 960, h: 14 },
    { x: 0, y: 552, w: 960, h: 28 },
  ];

  const pillars = [120, 310, 650, 840];

  const ladders = [
    { x: 215, y1: 152, y2: 368 },
    { x: 745, y1: 368, y2: 552 },
  ];

  const stairs = [
    { x1: 68, y1: 152, x2: 140, y2: 368 },
    { x1: 820, y1: 368, x2: 892, y2: 552 },
  ];

  const lanterns = [
    { x: 165, y: 186, phase: 0.2 },
    { x: 480, y: 182, phase: 1.4 },
    { x: 795, y: 186, phase: 2.5 },
    { x: 280, y: 404, phase: 0.9 },
    { x: 680, y: 404, phase: 2.1 },
  ];

  const crates = [
    { x: 34, y: 516, w: 36, h: 36 },
    { x: 74, y: 526, w: 28, h: 26 },
    { x: 876, y: 118, w: 34, h: 34 },
  ];

  const barrels = [
    { x: 158, y: 522, w: 24, h: 30 },
    { x: 186, y: 526, w: 22, h: 26 },
    { x: 830, y: 522, w: 24, h: 30 },
  ];

  function drawPillars(ctx, height) {
    ctx.save();
    ctx.globalAlpha = 0.42;
    for (const px of pillars) {
      const grad = ctx.createLinearGradient(px - 10, 0, px + 10, 0);
      grad.addColorStop(0, "#24140a");
      grad.addColorStop(0.5, "#5a3820");
      grad.addColorStop(1, "#1e1008");
      ctx.fillStyle = grad;
      ctx.fillRect(px - 9, 0, 18, height);

      // Brass reinforcement bands
      ctx.fillStyle = "#b88437";
      for (const y of [146, 362, 546]) {
        ctx.fillRect(px - 11, y, 22, 6);
      }
    }
    ctx.restore();
  }

  function drawDecksAndRailings(ctx) {
    ctx.save();
    ctx.globalAlpha = 0.36;
    for (const d of decks) {
      // Brass railing along top edge of deck
      ctx.strokeStyle = "#d9a74a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y - 20);
      ctx.lineTo(d.x + d.w, d.y - 20);
      ctx.stroke();

      ctx.lineWidth = 1.2;
      for (let x = d.x + 24; x < d.x + d.w; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, d.y - 20);
        ctx.lineTo(x, d.y);
        ctx.stroke();
      }

      // Wooden deck beam
      const wood = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
      wood.addColorStop(0, "#754827");
      wood.addColorStop(1, "#2f1b0e");
      ctx.fillStyle = wood;
      ctx.fillRect(d.x, d.y, d.w, d.h);

      // Plank seams
      ctx.strokeStyle = "rgba(18, 9, 4, 0.55)";
      ctx.lineWidth = 1;
      for (let x = 0; x < d.w; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, d.y);
        ctx.lineTo(x, d.y + d.h);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawLadders(ctx) {
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = "#d9a74a";
    ctx.lineWidth = 2.5;
    for (const l of ladders) {
      ctx.beginPath();
      ctx.moveTo(l.x - 10, l.y1);
      ctx.lineTo(l.x - 10, l.y2);
      ctx.moveTo(l.x + 10, l.y1);
      ctx.lineTo(l.x + 10, l.y2);
      ctx.stroke();

      ctx.lineWidth = 2;
      for (let y = l.y1 + 18; y < l.y2; y += 22) {
        ctx.beginPath();
        ctx.moveTo(l.x - 10, y);
        ctx.lineTo(l.x + 10, y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawStairs(ctx) {
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.strokeStyle = "#b88437";
    ctx.lineWidth = 3;
    for (const s of stairs) {
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();

      const steps = 8;
      ctx.lineWidth = 2.2;
      for (let i = 1; i < steps; i++) {
        const k = i / steps;
        const sx = s.x1 + (s.x2 - s.x1) * k;
        const sy = s.y1 + (s.y2 - s.y1) * k;
        ctx.beginPath();
        ctx.moveTo(sx - 10, sy);
        ctx.lineTo(sx + 10, sy);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawCargo(ctx) {
    ctx.save();
    ctx.globalAlpha = 0.58;

    // Wooden cargo crates
    for (const c of crates) {
      ctx.fillStyle = "#5c391e";
      ctx.strokeStyle = "#b88437";
      ctx.lineWidth = 1.6;
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.strokeRect(c.x, c.y, c.w, c.h);
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x + c.w, c.y + c.h);
      ctx.moveTo(c.x + c.w, c.y);
      ctx.lineTo(c.x, c.y + c.h);
      ctx.stroke();
    }

    // Wooden barrels
    for (const b of barrels) {
      ctx.fillStyle = "#6e4221";
      ctx.strokeStyle = "#2b1709";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 6);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#d9a74a";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(b.x + 1, b.y + 8);
      ctx.lineTo(b.x + b.w - 1, b.y + 8);
      ctx.moveTo(b.x + 1, b.y + b.h - 8);
      ctx.lineTo(b.x + b.w - 1, b.y + b.h - 8);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawTreasure(ctx, t) {
    ctx.save();
    ctx.translate(480, 536);
    ctx.globalAlpha = 0.72;

    // Open treasure chest base
    ctx.fillStyle = "#5e3618";
    ctx.strokeStyle = "#e8be6a";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-22, -10, 44, 24, 3);
    ctx.fill();
    ctx.stroke();

    // Glowing gold coin mound
    const shimmer = 0.55 + Math.sin(t * 4) * 0.2;
    const glow = ctx.createRadialGradient(0, -10, 4, 0, -10, 34);
    glow.addColorStop(0, `rgba(255, 214, 102, ${shimmer})`);
    glow.addColorStop(1, "rgba(255, 214, 102, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -10, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f5c96b";
    ctx.beginPath();
    ctx.ellipse(0, -10, 16, 7, 0, Math.PI, 0);
    ctx.fill();

    // Jewels
    ctx.fillStyle = "#38e4ff";
    ctx.beginPath();
    ctx.arc(-6, -12, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff6b8b";
    ctx.beginPath();
    ctx.arc(7, -11, 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawLanterns(ctx, t) {
    for (const l of lanterns) {
      const sway = Math.sin(t * 1.6 + l.phase) * 3;
      const lx = l.x + sway;
      const ly = l.y;

      ctx.save();
      // Hanging chain
      ctx.strokeStyle = "rgba(217, 167, 74, 0.48)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(l.x, l.y - 26);
      ctx.lineTo(lx, ly - 6);
      ctx.stroke();

      // Warm underwater lantern pool
      const flicker = 0.9 + Math.sin(t * 8 + l.phase) * 0.1;
      const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 52 * flicker);
      glow.addColorStop(0, "rgba(255, 206, 110, 0.36)");
      glow.addColorStop(0.5, "rgba(255, 178, 72, 0.12)");
      glow.addColorStop(1, "rgba(255, 178, 72, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, 52 * flicker, 0, Math.PI * 2);
      ctx.fill();

      // Brass lantern cage
      ctx.fillStyle = "#ffe29c";
      ctx.strokeStyle = "#b88437";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(lx - 5, ly - 6, 10, 12, 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  function draw(ctx, width, height, t) {
    drawPillars(ctx, height);
    drawDecksAndRailings(ctx);
    drawStairs(ctx);
    drawLadders(ctx);
    drawCargo(ctx);
    drawTreasure(ctx, t);
    drawLanterns(ctx, t);
  }

  return { draw };
})();
