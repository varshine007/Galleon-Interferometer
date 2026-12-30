window.GI = window.GI || {};

GI.Explorer = (function () {
  // Valid states: "idle" | "walking" | "climbing" | "interacting" | "startled" | "victory"
  function draw(ctx, x, y, t, state, scale, facing) {
    const s = scale || 1;
    const dir = facing === -1 ? -1 : 1;
    const st = state || "idle";

    let bobY = 0;
    let lean = 0;
    let leftLeg = 0;
    let rightLeg = 0;
    let leftArm = 0.2;
    let rightArm = -0.2;
    let headTilt = 0;
    let visorGlow = 0.45;
    let showInteractBeam = false;
    let showVictoryAura = false;

    if (st === "idle") {
      bobY = Math.sin(t * 2.2) * 3;
      leftArm = 0.22 + Math.sin(t * 1.8) * 0.08;
      rightArm = -0.22 - Math.sin(t * 1.8) * 0.08;
      headTilt = Math.sin(t * 1.1) * 0.05;
    } else if (st === "walking") {
      const cycle = t * 6.5;
      bobY = Math.abs(Math.sin(cycle)) * -3.5;
      lean = 0.14;
      leftLeg = Math.sin(cycle) * 0.48;
      rightLeg = -Math.sin(cycle) * 0.48;
      leftArm = -Math.sin(cycle) * 0.35;
      rightArm = Math.sin(cycle) * 0.35;
      headTilt = 0.06;
    } else if (st === "climbing") {
      const cycle = t * 5.2;
      bobY = Math.sin(cycle) * 2.5;
      lean = 0.08;
      leftLeg = Math.sin(cycle) * 0.6;
      rightLeg = -Math.sin(cycle) * 0.6;
      leftArm = -1.6 + Math.sin(cycle) * 0.55;
      rightArm = -1.6 - Math.sin(cycle) * 0.55;
      headTilt = -0.18;
    } else if (st === "interacting") {
      bobY = Math.sin(t * 3.0) * 1.8;
      lean = 0.18;
      rightArm = -1.25 + Math.sin(t * 9) * 0.14;
      leftArm = 0.35;
      headTilt = 0.12;
      visorGlow = 0.9;
      showInteractBeam = true;
    } else if (st === "startled") {
      bobY = -6 + Math.sin(t * 20) * 2.5;
      lean = -0.22;
      leftLeg = -0.35;
      rightLeg = 0.38;
      leftArm = -2.2 + Math.sin(t * 24) * 0.18;
      rightArm = 2.2 - Math.sin(t * 24) * 0.18;
      headTilt = -0.16;
      visorGlow = 1.0;
    } else if (st === "victory") {
      bobY = -5 + Math.sin(t * 5.5) * 4.5;
      lean = Math.sin(t * 4) * 0.06;
      leftLeg = Math.sin(t * 6) * 0.15;
      rightLeg = -Math.sin(t * 6) * 0.15;
      leftArm = -2.45 + Math.sin(t * 8) * 0.16;
      rightArm = -2.45 - Math.sin(t * 8) * 0.16;
      headTilt = Math.sin(t * 4) * 0.08;
      visorGlow = 0.85;
      showVictoryAura = true;
    }

    ctx.save();
    ctx.translate(x, y + bobY);
    ctx.scale(dir * s, s);
    ctx.rotate(lean);

    // Optional victory aura
    if (showVictoryAura) {
      const aura = ctx.createRadialGradient(0, -10, 8, 0, -10, 44);
      aura.addColorStop(0, "rgba(232, 190, 106, 0.45)");
      aura.addColorStop(0.6, "rgba(56, 228, 255, 0.2)");
      aura.addColorStop(1, "rgba(56, 228, 255, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -10, 44, 0, Math.PI * 2);
      ctx.fill();
    }

    // Back leg
    ctx.save();
    ctx.translate(-5, 10);
    ctx.rotate(leftLeg);
    drawLeg(ctx, "#14606b");
    ctx.restore();

    // Back arm
    ctx.save();
    ctx.translate(-8, -6);
    ctx.rotate(leftArm);
    drawArm(ctx, "#14606b");
    ctx.restore();

    // Oxygen tank / brass backpack
    ctx.fillStyle = "#8a6228";
    ctx.strokeStyle = "#e8be6a";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-16, -12, 9, 20, 4);
    ctx.fill();
    ctx.stroke();

    // Teal diving suit torso
    const suit = ctx.createLinearGradient(-10, -12, 10, 14);
    suit.addColorStop(0, "#2cc2b8");
    suit.addColorStop(0.6, "#177e87");
    suit.addColorStop(1, "#0d4a54");
    ctx.fillStyle = suit;
    ctx.strokeStyle = "#5ee6dc";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-10, -12, 20, 26, 7);
    ctx.fill();
    ctx.stroke();

    // Brass chest harness & belt
    ctx.fillStyle = "#c99a49";
    ctx.fillRect(-10, 7, 20, 4);
    ctx.fillStyle = "#f2cb77";
    ctx.fillRect(-3, 6, 6, 6);

    // Front leg
    ctx.save();
    ctx.translate(5, 10);
    ctx.rotate(rightLeg);
    drawLeg(ctx, "#1e969e");
    ctx.restore();

    // Front arm
    ctx.save();
    ctx.translate(8, -6);
    ctx.rotate(rightArm);
    drawArm(ctx, "#1e969e");
    if (showInteractBeam) {
      ctx.strokeStyle = `rgba(56, 228, 255, ${0.55 + Math.sin(t * 16) * 0.35})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.lineTo(14, 24);
      ctx.stroke();
      ctx.fillStyle = "#b8f9ff";
      ctx.beginPath();
      ctx.arc(14, 24, 3.5 + Math.sin(t * 18) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Brass diving helmet
    ctx.save();
    ctx.translate(0, -18);
    ctx.rotate(headTilt);

    // Neck collar
    ctx.fillStyle = "#8a6228";
    ctx.strokeStyle = "#f2cb77";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-10, 5, 20, 6, 2);
    ctx.fill();
    ctx.stroke();

    // Helmet dome
    const helm = ctx.createRadialGradient(-4, -6, 2, 0, -2, 14);
    helm.addColorStop(0, "#ffe4a0");
    helm.addColorStop(0.55, "#c99640");
    helm.addColorStop(1, "#694516");
    ctx.fillStyle = helm;
    ctx.strokeStyle = "#f5d487";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -2, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing cyan visor porthole
    ctx.fillStyle = `rgba(88, 240, 255, ${visorGlow})`;
    ctx.strokeStyle = "#7a5219";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(4, -2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Visor grille bars
    ctx.strokeStyle = "rgba(105, 69, 22, 0.7)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(4, -8);
    ctx.lineTo(4, 4);
    ctx.moveTo(-2, -2);
    ctx.lineTo(10, -2);
    ctx.stroke();

    // Helmet specular highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    ctx.beginPath();
    ctx.arc(2.2, -4.2, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Rising helmet bubble
    const bt = (t * 1.4) % 1;
    ctx.strokeStyle = `rgba(185, 245, 255, ${1 - bt})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(-6 + Math.sin(t * 5) * 2, -10 - bt * 18, 2 + bt * 1.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  function drawLeg(ctx, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-4, 0, 8, 16, 4);
    ctx.fill();
    // Heavy brass diving boot
    ctx.fillStyle = "#8a6228";
    ctx.strokeStyle = "#e8be6a";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-4, 14, 11, 6, 2);
    ctx.fill();
    ctx.stroke();
  }

  function drawArm(ctx, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-3.5, 0, 7, 15, 3.5);
    ctx.fill();
    // Brass diving glove
    ctx.fillStyle = "#c99640";
    ctx.beginPath();
    ctx.arc(0, 16, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  return { draw };
})();
