const solarCanvas = document.getElementById("solar-canvas");
const s3Ctx = solarCanvas ? solarCanvas.getContext("2d") : null;

const planets = [
  { name: "Mercury", r: 4.5, dist: 48,  speed: 1.9,  rx: 1.38, ry: -0.48, c1: "#e6e6e6", c2: "#7a7a7a", angle: 0.4 },
  { name: "Venus",   r: 6.5, dist: 64,  speed: 1.4,  rx: 1.25, ry: 0.42,  c1: "#ffe5b4", c2: "#b87a32", angle: 1.8 },
  { name: "Earth",   r: 7.5, dist: 82,  speed: 1.05, rx: 1.15, ry: -0.32, c1: "#7ee8fa", c2: "#1b5e91", angle: 3.1 },
  { name: "Mars",    r: 5.5, dist: 98,  speed: 0.82, rx: 1.02, ry: 0.55,  c1: "#ff9b71", c2: "#9e3308", angle: 4.6 },
  { name: "Jupiter", r: 11,  dist: 118, speed: 0.58, rx: 0.92, ry: -0.58, c1: "#f0c987", c2: "#965319", angle: 0.9 },
  { name: "Saturn",  r: 9,   dist: 138, speed: 0.44, rx: 0.82, ry: 0.38,  c1: "#f7e6bd", c2: "#9e8248", angle: 2.5, ring: true },
  { name: "Uranus",  r: 7,   dist: 156, speed: 0.34, rx: 0.72, ry: -0.38, c1: "#c8f7f5", c2: "#3f8e99", angle: 5.1 },
  { name: "Neptune", r: 7,   dist: 172, speed: 0.26, rx: 0.62, ry: 0.26,  c1: "#8cb4ff", c2: "#1e418a", angle: 3.9 }
];

function rotate3D(x, y, z, rx, ry) {
  // Rotate around X
  const y1 = y * Math.cos(rx) - z * Math.sin(rx);
  const z1 = y * Math.sin(rx) + z * Math.cos(rx);
  // Rotate around Y
  const x2 = x * Math.cos(ry) + z1 * Math.sin(ry);
  const z2 = -x * Math.sin(ry) + z1 * Math.cos(ry);
  return { x: x2, y: y1, z: z2 };
}

function drawSphere(x, y, r, cLight, cDark, glow) {
  if (glow) {
    s3Ctx.save();
    s3Ctx.shadowColor = glow;
    s3Ctx.shadowBlur = 24;
    s3Ctx.beginPath();
    s3Ctx.arc(x, y, r, 0, Math.PI * 2);
    s3Ctx.fillStyle = cLight;
    s3Ctx.fill();
    s3Ctx.restore();
  }
  const grad = s3Ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  grad.addColorStop(0, cLight);
  grad.addColorStop(1, cDark);
  s3Ctx.beginPath();
  s3Ctx.arc(x, y, r, 0, Math.PI * 2);
  s3Ctx.fillStyle = grad;
  s3Ctx.fill();
}

function renderSolarSystem() {
  if (!s3Ctx) return;
  const cx = solarCanvas.width / 2;
  const cy = solarCanvas.height / 2;
  s3Ctx.clearRect(0, 0, solarCanvas.width, solarCanvas.height);

  // Draw tilted 3D orbit rings
  for (const p of planets) {
    s3Ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const a = (Math.PI * 2 * i) / 64;
      const pt = rotate3D(p.dist * Math.cos(a), p.dist * Math.sin(a), 0, p.rx, p.ry);
      if (i === 0) s3Ctx.moveTo(cx + pt.x, cy + pt.y);
      else s3Ctx.lineTo(cx + pt.x, cy + pt.y);
    }
    s3Ctx.strokeStyle = "rgba(245, 208, 169, 0.16)";
    s3Ctx.lineWidth = 1;
    s3Ctx.stroke();
  }

  // Collect Sun + Planets for depth sorting
  const bodies = [
    { z: 0, draw: () => drawSphere(cx, cy, 24, "#fff9d6", "#e85d04", "rgba(255, 190, 85, 0.85)") }
  ];

  for (const p of planets) {
    p.angle += 0.012 * p.speed;
    const pt = rotate3D(p.dist * Math.cos(p.angle), p.dist * Math.sin(p.angle), 0, p.rx, p.ry);
    const scale = 420 / (420 + pt.z);
    const px = cx + pt.x * scale;
    const py = cy + pt.y * scale;
    const pr = p.r * scale;

    bodies.push({
      z: pt.z,
      draw: () => {
        drawSphere(px, py, pr, p.c1, p.c2, null);
        if (p.ring) {
          s3Ctx.save();
          s3Ctx.translate(px, py);
          s3Ctx.rotate(-0.32);
          s3Ctx.beginPath();
          s3Ctx.ellipse(0, 0, pr * 1.9, pr * 0.52, 0, 0, Math.PI * 2);
          s3Ctx.strokeStyle = "rgba(244, 226, 184, 0.78)";
          s3Ctx.lineWidth = 2;
          s3Ctx.stroke();
          s3Ctx.restore();
        }
      }
    });
  }

  // Sort back-to-front (largest z first)
  bodies.sort((a, b) => b.z - a.z);
  for (const b of bodies) b.draw();

  requestAnimationFrame(renderSolarSystem);
}

renderSolarSystem();
