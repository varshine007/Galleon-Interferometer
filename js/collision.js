window.GI = window.GI || {};

GI.Collision = (function () {
  function circleVsCircle(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const rSum = a.r + b.r;
    const distSq = dx * dx + dy * dy;
    if (distSq >= rSum * rSum) return null;
    const dist = Math.sqrt(distSq) || 0.0001;
    return {
      nx: dx / dist,
      ny: dy / dist,
      overlap: rSum - dist,
    };
  }

  function circleVsRect(circle, rect) {
    const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.h));
    const dx = circle.x - closestX;
    const dy = circle.y - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq >= circle.r * circle.r) return null;

    const dist = Math.sqrt(distSq);
    if (dist === 0) {
      // Center inside rect — push out along shallowest axis
      const left = Math.abs(circle.x - rect.x);
      const right = Math.abs(rect.x + rect.w - circle.x);
      const top = Math.abs(circle.y - rect.y);
      const bottom = Math.abs(rect.y + rect.h - circle.y);
      const min = Math.min(left, right, top, bottom);
      if (min === left) return { nx: -1, ny: 0, overlap: circle.r + left };
      if (min === right) return { nx: 1, ny: 0, overlap: circle.r + right };
      if (min === top) return { nx: 0, ny: -1, overlap: circle.r + top };
      return { nx: 0, ny: 1, overlap: circle.r + bottom };
    }

    return {
      nx: dx / dist,
      ny: dy / dist,
      overlap: circle.r - dist,
    };
  }

  function resolveBounce(entity, hit, restitution) {
    entity.x += hit.nx * hit.overlap;
    entity.y += hit.ny * hit.overlap;
    const dot = entity.vx * hit.nx + entity.vy * hit.ny;
    if (dot < 0) {
      const e = restitution === undefined ? 0.38 : restitution;
      entity.vx -= (1 + e) * dot * hit.nx;
      entity.vy -= (1 + e) * dot * hit.ny;
      return true;
    }
    return false;
  }

  function clampToBounds(entity, width, height, margin) {
    const m = margin || entity.r;
    let bounced = false;
    if (entity.x < m) {
      entity.x = m;
      entity.vx = Math.abs(entity.vx) * 0.45;
      bounced = true;
    } else if (entity.x > width - m) {
      entity.x = width - m;
      entity.vx = -Math.abs(entity.vx) * 0.45;
      bounced = true;
    }
    if (entity.y < m) {
      entity.y = m;
      entity.vy = Math.abs(entity.vy) * 0.45;
      bounced = true;
    } else if (entity.y > height - m) {
      entity.y = height - m;
      entity.vy = -Math.abs(entity.vy) * 0.45;
      bounced = true;
    }
    return bounced;
  }

  return {
    circleVsCircle,
    circleVsRect,
    resolveBounce,
    clampToBounds,
  };
})();
