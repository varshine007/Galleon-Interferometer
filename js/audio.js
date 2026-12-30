window.GI = window.GI || {};

GI.Audio = (function () {
  let ctx = null;
  let muted = false;
  let oceanGain = null;
  let oceanStarted = false;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    if (!oceanStarted && ctx) {
      startOceanAmbience();
    }
    return ctx;
  }

  function startOceanAmbience() {
    oceanStarted = true;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 260;

    oceanGain = ctx.createGain();
    oceanGain.gain.value = muted ? 0 : 0.06;

    noise.connect(filter);
    filter.connect(oceanGain);
    oceanGain.connect(ctx.destination);
    noise.start();
  }

  function toggleMute() {
    muted = !muted;
    if (oceanGain && ctx) {
      oceanGain.gain.setTargetAtTime(muted ? 0 : 0.06, ctx.currentTime, 0.08);
    }
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function playTone(freq, endFreq, duration, type, volume) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.12, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    unlock: ensureContext,
    toggleMute,
    isMuted,
    pulse(phaseRad) {
      const pitch = 320 + Math.sin(phaseRad) * 90;
      playTone(pitch, pitch * 1.45, 0.24, "sine", 0.11);
    },
    beaconChime(progress) {
      const base = 360 + progress * 340;
      playTone(base, base * 1.02, 0.12, "triangle", 0.04);
    },
    beaconComplete() {
      playTone(523.25, 523.25, 0.18, "triangle", 0.12);
      setTimeout(() => playTone(659.25, 659.25, 0.2, "triangle", 0.12), 90);
      setTimeout(() => playTone(783.99, 783.99, 0.34, "sine", 0.13), 180);
    },
    bump() {
      playTone(135, 52, 0.14, "sawtooth", 0.09);
    },
    mineHit() {
      playTone(110, 28, 0.42, "sawtooth", 0.2);
      playTone(75, 22, 0.38, "square", 0.1);
    },
    levelClear() {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((n, i) => {
        setTimeout(() => playTone(n, n, 0.35, "triangle", 0.12), i * 110);
      });
    },
    click() {
      playTone(520, 420, 0.06, "sine", 0.06);
    },
  };
})();
