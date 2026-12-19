/* Starfield Background */
const starCanvas = document.getElementById("starfield");
const sCtx = starCanvas.getContext("2d");
let stars = [];

function resizeStars() {
  starCanvas.width = window.innerWidth;
  starCanvas.height = window.innerHeight;
  stars = Array.from({ length: 110 }, () => ({
    x: Math.random() * starCanvas.width,
    y: Math.random() * starCanvas.height,
    r: Math.random() * 1.5 + 0.3,
    a: Math.random(),
    da: (Math.random() - 0.5) * 0.015
  }));
}

function drawStars() {
  sCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);
  for (const s of stars) {
    s.a += s.da;
    if (s.a <= 0.1 || s.a >= 1) s.da *= -1;
    sCtx.beginPath();
    sCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    sCtx.fillStyle = `rgba(248, 242, 234, ${s.a * 0.65})`;
    sCtx.fill();
  }
  requestAnimationFrame(drawStars);
}

/* Confetti */
const confCanvas = document.getElementById("confetti-canvas");
const cCtx = confCanvas.getContext("2d");
let confetti = [];

function launchConfetti() {
  confCanvas.width = window.innerWidth;
  confCanvas.height = window.innerHeight;
  const colors = ["#f5d0a9", "#e88ca5", "#ffffff", "#c792ea", "#ffe082"];
  confetti = Array.from({ length: 90 }, () => ({
    x: Math.random() * confCanvas.width,
    y: -20 - Math.random() * 120,
    w: Math.random() * 7 + 4,
    h: Math.random() * 4 + 3,
    vy: Math.random() * 3 + 2.2,
    vx: (Math.random() - 0.5) * 2.5,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.15,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 1
  }));
}

function drawConfetti() {
  cCtx.clearRect(0, 0, confCanvas.width, confCanvas.height);
  confetti = confetti.filter(p => p.y < confCanvas.height + 30 && p.life > 0);
  for (const p of confetti) {
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vrot;
    if (p.y > confCanvas.height * 0.75) p.life -= 0.02;
    cCtx.save();
    cCtx.translate(p.x, p.y);
    cCtx.rotate(p.rot);
    cCtx.globalAlpha = Math.max(0, p.life);
    cCtx.fillStyle = p.color;
    cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    cCtx.restore();
  }
  requestAnimationFrame(drawConfetti);
}

window.addEventListener("resize", resizeStars);
resizeStars();
drawStars();
drawConfetti();
