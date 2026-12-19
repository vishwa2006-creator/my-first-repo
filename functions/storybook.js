const memories = [
  {
    src: "./WhatsApp Image 2026-12-19 at 10.56.20 PM.jpeg",
    caption: "Grace in pastel green",
    sideQuote: "The way you make a room feel different",
    title: "The way you make a room feel different",
    text: "Wherever you walk in, everything feels warmer, calmer, and brighter. Your smile has a way of making every celebration feel like home."
  },
  {
    src: "./WhatsApp Image 2026-12-19 at 10.56.20 PM (1).jpeg",
    caption: "Home & hugs",
    sideQuote: "Growing up along the way",
    title: "The safest hug in the world",
    text: "No matter how grown up we get, one hug from you still fixes everything. Home isn't a place—it's wherever you are."
  },
  {
    src: "./WhatsApp Image 2026-12-19 at 10.56.21 PM.jpeg",
    caption: "Radiant in mint",
    sideQuote: "Elegance in every moment",
    title: "Effortless grace",
    text: "You carry yourself with such quiet dignity and beauty. Even in the middle of a busy evening, your warmth shines right through."
  },
  {
    src: "./WhatsApp Image 2026-12-19 at 10.56.21 PM (1).jpeg",
    caption: "Golden light",
    sideQuote: "A light that never fades",
    title: "Under the golden glow",
    text: "Looking at you here, it's impossible not to smile. You bring light to every corner you stand in."
  },
  {
    src: "./WhatsApp Image 2026-12-19 at 10.56.21 PM (2).jpeg",
    caption: "Warmth & poise",
    sideQuote: "Quiet strength, endless love",
    title: "A heart full of kindness",
    text: "You give so much without ever asking for anything in return. Every little thing you do for us is noticed and deeply loved."
  },
  {
    src: "./WhatsApp Image 2026-12-19 at 10.56.21 PM (3).jpeg",
    caption: "Close-up smile",
    sideQuote: "My favorite smile",
    title: "That gentle smile",
    text: "This is the face that has cheered us on, comforted us, and loved us unconditionally. We are so lucky to call you Maa."
  },
  {
    src: "./WhatsApp Image 2026-12-19 at 10.56.22 PM.jpeg",
    caption: "Feb 18, 2017",
    sideQuote: "Memories we treasure",
    title: "Through the years",
    text: "From old family trips to today, you've been the anchor of every single happy memory we look back on."
  },
  {
    src: "./WhatsApp Image 2026-12-19 at 10.56.22 PM (1).jpeg",
    caption: "Late night laughs",
    sideQuote: "Little moments, big joy",
    title: "The best company",
    text: "Even the simplest evenings sitting together become the moments we cherish most."
  },
  {
    src: "./WhatsApp Image 2026-12-19 at 10.56.22 PM (2).jpeg",
    caption: "Under the chandelier",
    sideQuote: "Shining bright",
    title: "Royalty in every sense",
    text: "You deserve to be celebrated like this every single day—surrounded by beauty, joy, and people who adore you."
  },
  {
    src: "./WhatsApp Image 2026-12-19 at 10.56.22 PM (3).jpeg",
    caption: "Family together",
    sideQuote: "Our whole world",
    title: "Together is our favorite place",
    text: "You're the thread that keeps everyone close, laughing, and connected. Nothing beats a room full of family with you at the center."
  }
];

let currentPage = 0;

// Preload all 10 memory images so page flips have zero lag
memories.forEach((m) => {
  const img = new Image();
  img.src = m.src;
});

function renderBookPage() {
  const m = memories[currentPage];
  document.getElementById("book-photo").src = m.src;
  document.getElementById("book-caption").textContent = m.caption;
  document.getElementById("side-quote").textContent = m.sideQuote;
  document.getElementById("book-title").textContent = m.title;
  document.getElementById("book-text").textContent = m.text;
  document.getElementById("page-counter").textContent = `${currentPage + 1} / ${memories.length}`;
}

function changePage(delta) {
  const rightPage = document.querySelector(".book-page-right");
  if (rightPage) {
    rightPage.style.transformOrigin = "left center";
    rightPage.style.animation = "none";
    void rightPage.offsetWidth;
    rightPage.style.animation = delta > 0 ? "pageFlipNext 0.65s ease-in-out" : "pageFlipPrev 0.65s ease-in-out";
  }
  currentPage = (currentPage + delta + memories.length) % memories.length;
  // Update the left photo & right page after the page flip completes
  setTimeout(renderBookPage, 620);
}

renderBookPage();
