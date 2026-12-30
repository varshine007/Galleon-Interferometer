window.GI = window.GI || {};

GI.Waves = (function () {
  const SPEED = 125;

  function sampleField(x, y, t, emitters, pulses) {
    let amp = 0;

    for (let i = 0; i < emitters.length; i++) {
      const e = emitters[i];
      const dx = x - e.x;
      const dy = y - e.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const atten = 1 / (1 + dist * 0.0042);
      const phase = e.k * dist - e.omega * t + (e.phase || 0);
      amp += e.amp * atten * Math.sin(phase);
    }

    for (let i = 0; i < pulses.length; i++) {
      const p = pulses[i];
      const dx = x - p.x;
      const dy = y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const ringDiff = dist - p.radius;
      if (Math.abs(ringDiff) < 42) {
        const env = Math.exp(-(ringDiff * ringDiff) / 360) * p.life;
        amp += p.amp * env * Math.sin(ringDiff * 0.24 + p.phase);
      }
    }

    return amp;
  }

  function analyzeChannel(x, y, t, emitters, pulses) {
    const netAmp = sampleField(x, y, t, emitters, pulses);
    let maxPossible = 0;
    let phaseA = 0;
    let phaseB = 0;

    for (let i = 0; i < emitters.length; i++) {
      const e = emitters[i];
      const dist = Math.hypot(x - e.x, y - e.y);
      const atten = 1 / (1 + dist * 0.0042);
      maxPossible += Math.abs(e.amp * atten);
      const ph = e.k * dist - e.omega * t + (e.phase || 0);
      if (i === 0) phaseA = ph;
      if (i === 1) phaseB = ph;
    }

    let phaseDiff = Math.abs((phaseA - phaseB) % (Math.PI * 2));
    if (phaseDiff > Math.PI) phaseDiff = Math.PI * 2 - phaseDiff;

    const absNet = Math.abs(netAmp);
    const ratio = maxPossible > 0 ? Math.min(1, absNet / maxPossible) : 0;
    let interferenceType = "balanced";
    if (emitters.length >= 2) {
      if (phaseDiff < 0.7 || ratio > 0.72) interferenceType = "constructive";
      else if (Math.abs(phaseDiff - Math.PI) < 0.75 || ratio < 0.22) interferenceType = "destructive";
    } else if (ratio > 0.65) {
      interferenceType = "constructive";
    }

    return {
      amplitude: netAmp,
      phaseDiff,
      interferenceType,
      balance: Math.round(ratio * 100),
    };
  }

  function sampleGradient(x, y, t, emitters, pulses) {
    const eps = 6;
    const gx =
      (sampleField(x + eps, y, t, emitters, pulses) -
        sampleField(x - eps, y, t, emitters, pulses)) /
      (2 * eps);
    const gy =
      (sampleField(x, y + eps, t, emitters, pulses) -
        sampleField(x, y - eps, t, emitters, pulses)) /
      (2 * eps);
    return { x: gx, y: gy };
  }

  function updatePulses(pulses, dt) {
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.radius += SPEED * 1.45 * dt;
      p.life -= dt * 0.58;
      if (p.life <= 0) {
        pulses.splice(i, 1);
      }
    }
  }

  return {
    sampleField,
    analyzeChannel,
    sampleGradient,
    updatePulses,
    createPulse(x, y, phase) {
      return {
        x,
        y,
        phase: phase || 0,
        radius: 12,
        amp: 1.35,
        life: 1.0,
      };
    },
  };
})();
