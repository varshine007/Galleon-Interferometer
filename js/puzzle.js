window.GI = window.GI || {};

GI.Puzzle = (function () {
  function evaluate(state) {
    const splitters = state.splitters || [];
    const alignedSplitters = splitters.filter((s) => s.snapped).length;
    const splittersOk = alignedSplitters === splitters.length;

    const mirrors = state.mirrors || [];
    const alignedMirrors = mirrors.filter((m) => {
      const deg = Math.round(((m.targetAngle * 180) / Math.PI) % 180 + 180) % 180;
      return deg === 45 || deg === 135;
    }).length;
    const mirrorsOk = alignedMirrors === mirrors.length;

    const beacons = state.beacons || [];
    const chargedBeacons = beacons.filter((b) => b.charge >= 1).length;
    const beaconsOk = beacons.length === 0 || chargedBeacons === beacons.length;

    const totalSteps = splitters.length + mirrors.length + beacons.length;
    const doneSteps = alignedSplitters + alignedMirrors + chargedBeacons;
    const progress = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 100;

    const hatchUnlocked = splittersOk && mirrorsOk && beaconsOk;

    let hint = "All channels balanced! Exit Hatch unlocked.";
    if (!splittersOk) {
      hint = `Align wave-splitters (${alignedSplitters}/${splitters.length}) — drag along the brass tracks or use [ / ].`;
    } else if (!mirrorsOk) {
      hint = `Rotate mirrors to 45°/135° (${alignedMirrors}/${mirrors.length}) — click a mirror/switch or press E/Space.`;
    } else if (!beaconsOk) {
      hint = `Charge Resonance Beacons (${chargedBeacons}/${beacons.length}) — press E or Space inside golden rings.`;
    }

    return {
      alignedSplitters,
      totalSplitters: splitters.length,
      alignedMirrors,
      totalMirrors: mirrors.length,
      chargedBeacons,
      totalBeacons: beacons.length,
      progress,
      hatchUnlocked,
      hint,
    };
  }

  function drawHatch(ctx, x, y, unlocked, t) {
    ctx.save();
    ctx.translate(x, y);

    const pulse = 0.55 + Math.sin(t * 4.5) * 0.25;
    ctx.fillStyle = unlocked ? "rgba(60, 229, 162, 0.22)" : "rgba(255, 91, 110, 0.14)";
    ctx.strokeStyle = unlocked ? `rgba(60, 229, 162, ${0.7 + pulse * 0.3})` : "#a65446";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-22, -32, 44, 64, 8);
    ctx.fill();
    ctx.stroke();

    // Brass hatch wheel
    ctx.strokeStyle = unlocked ? "#3ce5a2" : "#e8be6a";
    ctx.lineWidth = 2.4;
    ctx.save();
    if (unlocked) ctx.rotate(t * 1.4);
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.moveTo(-12, 0);
    ctx.lineTo(12, 0);
    ctx.moveTo(0, -12);
    ctx.lineTo(0, 12);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = unlocked ? "#8cffd2" : "#e8be6a";
    ctx.font = "bold 9px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(unlocked ? "EXIT OPEN" : "LOCKED", 0, 44);

    ctx.restore();
  }

  return {
    evaluate,
    drawHatch,
  };
})();
