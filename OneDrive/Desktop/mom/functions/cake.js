let giftOpened = false;
let boxPop = 0; // 0 = closed gift box, 1 = lid open & cake popped out
let candleBlown = false;
let cakeCut = false;
let cutProgress = 0; // 0 = uncut, 0..0.4 = knife cutting, 0.4..1 = slice moving onto left plate
let smokeAlpha = 0;
let smokeY = 0;

const cakeCanvas = document.getElementById("cake-canvas");
const ctx = cakeCanvas ? cakeCanvas.getContext("2d") : null;

let yaw = -0.35; // Oriented so the cut wedge side faces the viewer
let pitch = 0.42;
let isDragging = false;
let lastX = 0;
let lastY = 0;
let dragMoved = false;

if (cakeCanvas) {
  cakeCanvas.addEventListener("pointerdown", (e) => {
    isDragging = true;
    dragMoved = false;
    lastX = e.clientX;
    lastY = e.clientY;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
    lastX = e.clientX;
    lastY = e.clientY;
    yaw += dx * 0.012;
    pitch = Math.max(0.18, Math.min(0.85, pitch + dy * 0.008));
  });

  window.addEventListener("pointerup", () => {
    if (isDragging && !dragMoved) {
      if (!giftOpened) openGiftBox();
      else if (!candleBlown) blowCandle();
    }
    isDragging = false;
  });
}

function openGiftBox() {
  if (giftOpened) return;
  giftOpened = true;
  document.getElementById("wish-status").textContent = "Surprise, Maa! 🎁";
  document.getElementById("cake-hint").textContent = "Drag to rotate the 3D cake, then tap to blow out the candle.";
  launchConfetti();
  const popAnim = setInterval(() => {
    boxPop += 0.025;
    if (boxPop >= 1) {
      boxPop = 1;
      clearInterval(popAnim);
    }
  }, 16);
}

function blowCandle() {
  if (candleBlown) return;
  candleBlown = true;
  smokeAlpha = 0.85;
  smokeY = 0;
  document.getElementById("wish-status").textContent = "Wish made. ✨";
  document.getElementById("cake-hint").textContent = "Now cut the Black Forest cake to serve a slice!";
  document.getElementById("cut-cake-btn").style.display = "inline-block";
  launchConfetti();
}

function cutCake() {
  if (cakeCut) return;
  cakeCut = true;
  document.getElementById("cut-cake-btn").style.display = "none";
  document.getElementById("wish-status").textContent = "Cutting your Black Forest slice... 🔪";
  const anim = setInterval(() => {
    cutProgress += 0.012; // ~1.3 seconds smooth motion
    if (cutProgress >= 1) {
      cutProgress = 1;
      clearInterval(anim);
      document.getElementById("wish-status").textContent = "A Black Forest slice for you, Maa! 🍒🍰";
      document.getElementById("cake-next-btn").style.display = "inline-block";
      launchConfetti();
    }
  }, 16);
}

function celebrateAndReplay() {
  launchConfetti();
  setTimeout(() => goToStep(0), 600);
}

/* 3D Projection Helper (Cake centered on the right at x=470) */
function proj(x, y, z) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = x * cy - z * sy;
  const z1 = x * sy + z * cy;
  const y2 = y * cp - z1 * sp;
  const z2 = y * sp + z1 * cp;
  const scale = 600 / (600 + z2);
  return {
    x: 470 + x1 * scale,
    y: 235 + y2 * scale,
    z: z2,
    s: scale
  };
}

function drawCylinder(rBottom, rTop, yBottom, yTop, startAng, endAng, sideColor, topColor, cutFaceColor) {
  const steps = 36;
  const ptsB = [];
  const ptsT = [];
  for (let i = 0; i <= steps; i++) {
    const a = startAng + (endAng - startAng) * (i / steps);
    const ca = Math.cos(a), sa = Math.sin(a);
    ptsB.push(proj(rBottom * ca, yBottom, rBottom * sa));
    ptsT.push(proj(rTop * ca, yTop, rTop * sa));
  }

  for (let i = 0; i < steps; i++) {
    const p1 = ptsB[i], p2 = ptsB[i + 1], p3 = ptsT[i + 1], p4 = ptsT[i];
    const avgZ = (p1.z + p2.z + p3.z + p4.z) / 4;
    if (avgZ > -280) {
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      const shade = Math.max(0.68, Math.min(1.08, 0.92 - (p1.z / 280) * 0.22));
      ctx.fillStyle = shadeColor(sideColor, shade);
      ctx.fill();
    }
  }

  if (endAng - startAng < Math.PI * 1.99 && cutFaceColor) {
    const cB = proj(0, yBottom, 0);
    const cT = proj(0, yTop, 0);
    [0, steps].forEach((idx) => {
      ctx.beginPath();
      ctx.moveTo(cB.x, cB.y);
      ctx.lineTo(ptsB[idx].x, ptsB[idx].y);
      ctx.lineTo(ptsT[idx].x, ptsT[idx].y);
      ctx.lineTo(cT.x, cT.y);
      ctx.closePath();
      ctx.fillStyle = cutFaceColor;
      ctx.fill();

      // Whipped cream & cherry layers inside Black Forest cake
      const a = startAng + (endAng - startAng) * (idx / steps);
      const rMid = (rBottom + rTop) / 2;
      [0.35, 0.65].forEach((frac, layerIdx) => {
        const ly = yBottom + (yTop - yBottom) * frac;
        const mC = proj(0, ly, 0);
        const mE = proj(rMid * Math.cos(a), ly, rMid * Math.sin(a));
        ctx.beginPath();
        ctx.moveTo(mC.x, mC.y);
        ctx.lineTo(mE.x, mE.y);
        ctx.strokeStyle = layerIdx === 0 ? "#fff8f0" : "#d90429";
        ctx.lineWidth = layerIdx === 0 ? 5 : 3.5;
        ctx.stroke();
      });
    });
  }

  const cT = proj(0, yTop, 0);
  ctx.beginPath();
  if (endAng - startAng < Math.PI * 1.99) ctx.moveTo(cT.x, cT.y);
  ptsT.forEach((p, i) => (i === 0 && endAng - startAng >= Math.PI * 1.99 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.fillStyle = topColor;
  ctx.fill();
}

function drawCherryAndCream(x, y, z) {
  const p = proj(x, y, z);
  // Whipped cream rosette
  ctx.beginPath();
  ctx.arc(p.x, p.y + 2, 7 * p.s, 0, Math.PI * 2);
  ctx.fillStyle = "#fff8f0";
  ctx.fill();
  // Red cherry
  const grad = ctx.createRadialGradient(p.x - 2, p.y - 4, 1, p.x, p.y - 2, 5.5 * p.s);
  grad.addColorStop(0, "#ff4d6d");
  grad.addColorStop(1, "#a4001d");
  ctx.beginPath();
  ctx.arc(p.x, p.y - 2, 5.2 * p.s, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
}

function shadeColor(hex, factor) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.floor(((num >> 16) & 255) * factor));
  const g = Math.min(255, Math.floor(((num >> 8) & 255) * factor));
  const b = Math.min(255, Math.floor((num & 255) * factor));
  return `rgb(${r},${g},${b})`;
}

function drawBox3D(cx, cy, cz, w, h, d, colFront, colSide, colTop, ribbonCol) {
  const hw = w / 2, hh = h / 2, hd = d / 2;
  const pts = [
    proj(cx - hw, cy - hh, cz - hd), proj(cx + hw, cy - hh, cz - hd),
    proj(cx + hw, cy + hh, cz - hd), proj(cx - hw, cy + hh, cz - hd),
    proj(cx - hw, cy - hh, cz + hd), proj(cx + hw, cy - hh, cz + hd),
    proj(cx + hw, cy + hh, cz + hd), proj(cx - hw, cy + hh, cz + hd)
  ];
  const faces = [
    { idx: [0, 1, 2, 3], col: colFront, type: "z" },
    { idx: [1, 5, 6, 2], col: colSide,  type: "x" },
    { idx: [4, 0, 3, 7], col: colSide,  type: "x" },
    { idx: [4, 5, 1, 0], col: colTop,   type: "y" }
  ].map((f) => ({
    ...f,
    z: f.idx.reduce((sum, i) => sum + pts[i].z, 0) / 4
  })).sort((a, b) => b.z - a.z);

  faces.forEach((f) => {
    ctx.beginPath();
    f.idx.forEach((i, k) => (k === 0 ? ctx.moveTo(pts[i].x, pts[i].y) : ctx.lineTo(pts[i].x, pts[i].y)));
    ctx.closePath();
    ctx.fillStyle = f.col;
    ctx.fill();

    // Draw ribbon strip flush on the outer face
    if (ribbonCol) {
      const [i0, i1, i2, i3] = f.idx;
      const lerpPt = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      const drawStrip = (pA, pB, pC, pD) => {
        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(pB.x, pB.y);
        ctx.lineTo(pC.x, pC.y);
        ctx.lineTo(pD.x, pD.y);
        ctx.closePath();
        ctx.fillStyle = ribbonCol;
        ctx.fill();
      };
      // Vertical ribbon along the face
      drawStrip(lerpPt(pts[i0], pts[i1], 0.42), lerpPt(pts[i0], pts[i1], 0.58), lerpPt(pts[i3], pts[i2], 0.58), lerpPt(pts[i3], pts[i2], 0.42));
      if (f.type === "y") {
        // Cross ribbon on top face
        drawStrip(lerpPt(pts[i0], pts[i3], 0.42), lerpPt(pts[i1], pts[i2], 0.42), lerpPt(pts[i1], pts[i2], 0.58), lerpPt(pts[i0], pts[i3], 0.58));
      }
    }
  });
}

function renderCakeLoop(t) {
  if (!ctx) return;
  ctx.clearRect(0, 0, cakeCanvas.width, cakeCanvas.height);

  // If gift box is not yet fully popped, draw the 3D Square Gift Box with Bow
  if (boxPop < 1) {
    const lidLift = boxPop * 115;
    const lidAlpha = 1 - boxPop;
    // 3D Square Gift Box Base (100% opaque, ribbon wrapped around outside)
    drawBox3D(0, 42, 0, 210, 100, 210, "#8e244d", "#6a1637", "#a82c5c", "#f5d0a9");

    if (boxPop < 0.95) {
      drawBox3D(0, -18 - lidLift, 0, 224, 28, 224, "#a82c5c", "#801b42", "#c43b70", "#f5d0a9");
      // Gold Bow on Top
      const bowP = proj(0, -40 - lidLift, 0);
      ctx.fillStyle = "#f5d0a9";
      ctx.beginPath();
      ctx.ellipse(bowP.x - 16, bowP.y, 16, 9, -0.35, 0, Math.PI * 2);
      ctx.ellipse(bowP.x + 16, bowP.y, 16, 9, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(bowP.x, bowP.y, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#ffe3c2";
      ctx.fill();
    }

    if (!giftOpened) {
      ctx.fillStyle = "rgba(248, 242, 234, 0.85)";
      ctx.font = "italic 18px 'Cormorant Garamond', Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("Tap the 3D Gift Box to open 🎁", 470, 385);
      requestAnimationFrame(renderCakeLoop);
      return;
    }
  }

  // Cake pops up smoothly from inside the box
  const popEase = 1 - Math.pow(1 - boxPop, 3);
  const popYOffset = (1 - popEase) * 90;

  // Main Golden Plate (Right)
  drawCylinder(138, 142, 76, 68, 0, Math.PI * 2, "#b58952", "#ebd0a0", null);

  // Second Small Plate for the Slice (Left, clearly separated)
  const plateOffset = { x: -245, z: 30 };
  const pSteps = 28;
  const pB = [], pT = [];
  for (let i = 0; i <= pSteps; i++) {
    const a = (Math.PI * 2 * i) / pSteps;
    pB.push(proj(plateOffset.x + 62 * Math.cos(a), 76, plateOffset.z + 62 * Math.sin(a)));
    pT.push(proj(plateOffset.x + 65 * Math.cos(a), 70, plateOffset.z + 65 * Math.sin(a)));
  }
  for (let i = 0; i < pSteps; i++) {
    ctx.beginPath();
    ctx.moveTo(pB[i].x, pB[i].y);
    ctx.lineTo(pB[i + 1].x, pB[i + 1].y);
    ctx.lineTo(pT[i + 1].x, pT[i + 1].y);
    ctx.lineTo(pT[i].x, pT[i].y);
    ctx.closePath();
    ctx.fillStyle = "#b58952";
    ctx.fill();
  }
  ctx.beginPath();
  pT.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.fillStyle = "#ebd0a0";
  ctx.fill();

  const gapOpen = cutProgress > 0.35 ? Math.min(1, (cutProgress - 0.35) / 0.65) : 0;
  // Wedge facing front-left toward the second plate
  const wedgeStart = 2.55;
  const wedgeEnd = 3.15;

  // Bottom Tier (Black Forest Dark Chocolate)
  if (gapOpen > 0.05) {
    drawCylinder(112, 106, 68, 16, wedgeEnd, wedgeStart + Math.PI * 2, "#3b1e16", "#26110c", "#4a251b");
  } else {
    drawCylinder(112, 106, 68, 16, 0, Math.PI * 2, "#3b1e16", "#26110c", null);
  }

  // Top Tier (Black Forest Dark Chocolate)
  drawCylinder(76, 70, 16, -34, 0, Math.PI * 2, "#422219", "#2b140e", null);

  // Cherries & Whipped Cream Rosettes on Top Tier
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8;
    drawCherryAndCream(56 * Math.cos(a), -36, 56 * Math.sin(a));
  }

  // Triangular Wedge Slice sliding onto Left Plate
  if (gapOpen > 0.01) {
    const ease = 1 - Math.pow(1 - gapOpen, 3);
    const ox = ease * -230;
    const oz = ease * 32;
    const oy = ease * 4;
    const steps = 10;
    const ptsB = [], ptsT = [];
    for (let i = 0; i <= steps; i++) {
      const a = wedgeStart + (wedgeEnd - wedgeStart) * (i / steps);
      ptsB.push(proj(ox + 112 * Math.cos(a), 68 + oy, oz + 112 * Math.sin(a)));
      ptsT.push(proj(ox + 106 * Math.cos(a), 16 + oy, oz + 106 * Math.sin(a)));
    }
    const cB = proj(ox, 68 + oy, oz);
    const cT = proj(ox, 16 + oy, oz);

    for (let i = 0; i < steps; i++) {
      ctx.beginPath();
      ctx.moveTo(ptsB[i].x, ptsB[i].y);
      ctx.lineTo(ptsB[i + 1].x, ptsB[i + 1].y);
      ctx.lineTo(ptsT[i + 1].x, ptsT[i + 1].y);
      ctx.lineTo(ptsT[i].x, ptsT[i].y);
      ctx.closePath();
      ctx.fillStyle = "#3b1e16";
      ctx.fill();
    }
    [0, steps].forEach((idx) => {
      ctx.beginPath();
      ctx.moveTo(cB.x, cB.y);
      ctx.lineTo(ptsB[idx].x, ptsB[idx].y);
      ctx.lineTo(ptsT[idx].x, ptsT[idx].y);
      ctx.lineTo(cT.x, cT.y);
      ctx.closePath();
      ctx.fillStyle = "#4a251b";
      ctx.fill();
    });
    ctx.beginPath();
    ctx.moveTo(cT.x, cT.y);
    ptsT.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.fillStyle = "#26110c";
    ctx.fill();
  }

  // Candle on Top Tier
  drawCylinder(5, 5, -34, -72, 0, Math.PI * 2, "#e88ca5", "#f7d098", null);
  const flameBase = proj(0, -80, 0);
  if (!candleBlown) {
    const flick = Math.sin(t * 0.02) * 2;
    const grad = ctx.createRadialGradient(flameBase.x, flameBase.y, 1, flameBase.x, flameBase.y, 14);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.45, "#ffe066");
    grad.addColorStop(1, "rgba(255, 140, 66, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(flameBase.x + flick * 0.4, flameBase.y - 4, 7, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (smokeAlpha > 0) {
    smokeY -= 0.7;
    smokeAlpha -= 0.008;
    ctx.fillStyle = `rgba(255,255,255,${Math.max(0, smokeAlpha)})`;
    ctx.beginPath();
    ctx.arc(flameBase.x, flameBase.y + smokeY, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Animated Knife: cuts down into cake (0..0.35), then carries/places slice onto left plate (0.35..0.95)
  if (cakeCut && cutProgress < 0.96) {
    let kx = -85, ky = -25, kz = 25;
    if (cutProgress < 0.35) {
      const kDrop = Math.sin((cutProgress / 0.35) * Math.PI) * 62;
      ky = -25 + kDrop;
    } else {
      const carry = Math.min(1, (cutProgress - 0.35) / 0.6);
      const ease = 1 - Math.pow(1 - carry, 3);
      kx = -85 + ease * -175;
      ky = 12 + Math.sin(carry * Math.PI) * -28;
      kz = 25 + ease * 28;
    }
    const k1 = proj(kx, ky, kz);
    const k2 = proj(kx - 50, ky - 30, kz + 20);
    ctx.beginPath();
    ctx.moveTo(k1.x, k1.y);
    ctx.lineTo(k2.x, k2.y);
    ctx.strokeStyle = "#e0e6ed";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  requestAnimationFrame(renderCakeLoop);
}

requestAnimationFrame(renderCakeLoop);
