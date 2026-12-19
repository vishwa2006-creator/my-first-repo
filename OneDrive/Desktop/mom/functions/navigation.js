const chapters = [
  "Chapter 01 · The Beginning",
  "Chapter 02 · Make a Wish",
  "Chapter 03 · Memory Book",
  "Chapter 04 · A Letter for You"
];

let currentStep = 0;
let audioStarted = false;

function startBgAudio() {
  const audio = document.getElementById("bg-audio");
  if (!audio || audioStarted) return;
  audio.play().then(() => {
    audioStarted = true;
  }).catch(() => {});
}

function toggleAudio() {
  const audio = document.getElementById("bg-audio");
  const btn = document.getElementById("audio-toggle");
  if (!audio || !btn) return;
  if (audio.paused) {
    audio.play().catch(() => {});
    audioStarted = true;
    btn.textContent = "🔊 Music";
  } else {
    audio.pause();
    btn.textContent = "🔇 Muted";
  }
}

document.addEventListener("pointerdown", startBgAudio, { once: true });

function goToStep(index) {
  startBgAudio();
  document.querySelectorAll(".step").forEach((el, i) => {
    el.classList.toggle("active", i === index);
  });
  document.querySelectorAll(".nav-dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
  });
  document.getElementById("chapter-label").textContent = chapters[index];
  currentStep = index;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openLetterGift() {
  const lid = document.getElementById("letter-box-lid");
  const box = document.getElementById("letter-gift-box");
  const card = document.getElementById("letter-card");
  if (!lid || !card) return;
  lid.style.transform = "translateY(-70px) rotateX(25deg)";
  lid.style.opacity = "0";
  launchConfetti();
  setTimeout(() => {
    box.style.display = "none";
    card.style.display = "block";
  }, 550);
}
