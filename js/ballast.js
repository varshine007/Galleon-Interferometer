window.GI = window.GI || {};

GI.Ballast = (function () {
  // Cycle: 0..2.2s patrol | 2.2..3.0s amber warning | 3.0..3.6s sudden dash | 3.6..4.6s cooldown
  const CYCLE = 4.6;

  function update(mines, t) {
    if (!mines) return;
    for (let i = 0; i < mines.length; i++) {
      const m = mines[i];
      if (!m.ampY) {
        m.state = "patrol";
        continue;
      }
      const phase = (t + i * 0.85) % CYCLE;
      if (phase < 2.2) {
        m.state = "patrol";
        m.y = m.baseY + Math.sin(t * m.speed + i) * (m.ampY * 0.65);
      } else if (phase < 3.0) {
        m.state = "warning";
        // Hold near current position while telegraphing amber warning
        m.warnPulse = 0.5 + 0.5 * Math.sin(t * 24);
      } else if (phase < 3.6) {
        m.state = "dash";
        const k = (phase - 3.0) / 0.6;
        const dir = i % 2 === 0 ? 1 : -1;
        m.y = m.baseY + dir * Math.sin(k * Math.PI) * m.ampY;
      } else {
        m.state = "cooldown";
        m.y += (m.baseY - m.y) * 0.08;
      }
    }
  }

  function drawSafeZones(ctx, t) {
    ctx.save();
    const zones = [
      { x: 40, y: 40, w: 120, h: 120 },
      { x: 800, y: 40, w: 120, h: 120 },
    ];
    for (const z of zones) {
      ctx.fillStyle = "rgba(60, 229, 162, 0.05)";
      ctx.strokeStyle = `rgba(60, 229, 162, ${0.28 + Math.sin(t * 2.5) * 0.08})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.roundRect(z.x, z.y, z.w, z.h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(140, 255, 210, 0.55)";
      ctx.font = "bold 9px Segoe UI, sans-serif";
      ctx.fillText("SAFE ZONE", z.x + 12, z.y + 18);
    }
    ctx.restore();
  }

  function draw(ctx, mines, t) {
    if (!mines) return;
    drawSafeZones(ctx, t);

    for (const m of mines) {
      ctx.save();
      ctx.translate(m.x, m.y);

      // Amber warning indicator ring during telegraph phase
      if (m.state === "warning") {
        const p = m.warnPulse || 0.7;
        ctx.strokeStyle = `rgba(255, 190, 56, ${0.5 + p * 0.5})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, m.r + 11 + p * 6, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#ffc43d";
        ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("!", 0, -m.r - 12);
      } else if (m.state === "dash") {
        ctx.strokeStyle = "rgba(255, 91, 110, 0.7)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, m.r + 7, 0, Math.PI * 2);
        ctx.stroke();
      } else if (m.state === "cooldown") {
        ctx.strokeStyle = "rgba(120, 200, 220, 0.35)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, m.r + 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Iron & brass cannon ballast sphere
      const body = ctx.createRadialGradient(-4, -4, 2, 0, 0, m.r);
      body.addColorStop(0, "#5c6770");
      body.addColorStop(0.65, "#232a30");
      body.addColorStop(1, "#0d1217");
      ctx.fillStyle = body;
      ctx.strokeStyle = m.state === "warning" ? "#ffc43d" : "#c99a54";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, m.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Core indicator lamp
      ctx.fillStyle =
        m.state === "warning"
          ? "#ffc43d"
          : m.state === "dash"
          ? "#ff5b6e"
          : m.state === "cooldown"
          ? "#5ec8e5"
          : "#ff7a88";
      ctx.beginPath();
      ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  return { update, draw };
})();
