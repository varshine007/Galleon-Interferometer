window.GI = window.GI || {};

GI.Splitters = (function () {
  const SNAP_DIST = 0.065; // normalized track position [0..1]

  function createDefaultSplitters() {
    return [
      {
        id: "S1",
        x1: 280, y1: 112,
        x2: 680, y2: 112,
        pos: 0.25,
        target: 0.5,
        snapped: false,
      },
      {
        id: "S2",
        x1: 280, y1: 468,
        x2: 680, y2: 468,
        pos: 0.78,
        target: 0.5,
        snapped: false,
      },
    ];
  }

  function getCoords(s) {
    return {
      x: s.x1 + (s.x2 - s.x1) * s.pos,
      y: s.y1 + (s.y2 - s.y1) * s.pos,
      tx: s.x1 + (s.x2 - s.x1) * s.target,
      ty: s.y1 + (s.y2 - s.y1) * s.target,
    };
  }

  function projectToTrack(s, mx, my) {
    const dx = s.x2 - s.x1;
    const dy = s.y2 - s.y1;
    const lenSq = dx * dx + dy * dy || 1;
    const t = ((mx - s.x1) * dx + (my - s.y1) * dy) / lenSq;
    return Math.max(0, Math.min(1, t));
  }

  function checkSnap(s, onSnap) {
    const wasSnapped = s.snapped;
    if (Math.abs(s.pos - s.target) <= SNAP_DIST) {
      s.pos = s.target;
      s.snapped = true;
      if (!wasSnapped && onSnap) onSnap(s, getCoords(s));
    } else {
      s.snapped = false;
    }
  }

  function draw(ctx, splitters, activeIdx, t) {
    if (!splitters || !splitters.length) return;

    splitters.forEach((s, idx) => {
      const c = getCoords(s);
      const isSelected = idx === activeIdx;

      ctx.save();

      // Brass rigging track beam
      ctx.strokeStyle = "#8a6228";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();

      ctx.strokeStyle = "#e8be6a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();

      // End brackets
      for (const [ex, ey] of [[s.x1, s.y1], [s.x2, s.y2]]) {
        ctx.fillStyle = "#5c3e15";
        ctx.strokeStyle = "#f2cb77";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(ex, ey, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Target alignment notch
      const pulse = 0.55 + Math.sin(t * 5) * 0.25;
      ctx.strokeStyle = s.snapped ? "#3ce5a2" : `rgba(245, 201, 107, ${pulse})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(c.tx, c.ty, 13, 0, Math.PI * 2);
      ctx.stroke();

      // Glowing refracted beams when snapped onto target
      if (s.snapped) {
        ctx.strokeStyle = "rgba(56, 228, 255, 0.55)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x - 95, c.y + (s.y1 < 290 ? 110 : -110));
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x + 95, c.y + (s.y1 < 290 ? 110 : -110));
        ctx.stroke();
      }

      // Splitter crystal housing
      ctx.translate(c.x, c.y);
      if (s.snapped || isSelected) {
        ctx.shadowColor = s.snapped ? "#3ce5a2" : "#38e4ff";
        ctx.shadowBlur = 16;
      }

      ctx.fillStyle = "#162f42";
      ctx.strokeStyle = s.snapped ? "#3ce5a2" : isSelected ? "#38e4ff" : "#e8be6a";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-14, -14, 28, 28, 5);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Inner crystal diamond
      ctx.fillStyle = s.snapped ? "#8cffd2" : "#7eeeff";
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(8, 0);
      ctx.lineTo(0, 8);
      ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    });
  }

  return {
    createDefaultSplitters,
    getCoords,
    projectToTrack,
    checkSnap,
    draw,
  };
})();
