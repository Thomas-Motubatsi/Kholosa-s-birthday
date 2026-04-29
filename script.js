const PHOTOS = [
  "WhatsApp Image 2026-04-29 at 19.34.58.jpeg",
  "WhatsApp Image 2026-04-29 at 19.34.58 (1).jpeg",
];

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
}

function setPhotoByIndex(idx) {
  const el = document.getElementById("photo");
  if (!el) return;

  const safeIdx = ((idx % PHOTOS.length) + PHOTOS.length) % PHOTOS.length;
  const src = encodeURI("./" + PHOTOS[safeIdx]);

  el.classList.remove("is-on");
  const img = new Image();
  img.onload = () => {
    el.src = src;
    requestAnimationFrame(() => el.classList.add("is-on"));
  };
  img.src = src;
}

function setupPhotoLoop() {
  let i = 0;
  setPhotoByIndex(i);

  if (prefersReducedMotion()) return;

  window.setInterval(() => {
    i = (i + 1) % PHOTOS.length;
    setPhotoByIndex(i);
  }, 7000);
}

function setupWishDialog() {
  const dlg = document.getElementById("wish");
  const btnWish = document.getElementById("btnWish");
  const btnPop = document.getElementById("btnPop");
  if (!dlg || !btnWish || !btnPop) return;

  btnWish.addEventListener("click", () => {
    if (typeof dlg.showModal === "function") dlg.showModal();
  });

  btnPop.addEventListener("click", () => {
    burstConfetti(140);
  });
}

function makeConfetti(canvas) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return null;

  const DPR = Math.max(1, Math.floor(window.devicePixelRatio || 1));
  const pieces = [];

  function resize() {
    const w = Math.floor(window.innerWidth);
    const h = Math.floor(window.innerHeight);
    canvas.width = w * DPR;
    canvas.height = h * DPR;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function spawn(count = 110, originX = window.innerWidth * 0.5, originY = window.innerHeight * 0.25) {
    const colors = ["#ff4fd8", "#4ef3ff", "#ffd26f", "#b691ff", "#7cff7a", "#ffffff"];
    for (let i = 0; i < count; i++) {
      const size = 6 + Math.random() * 8;
      const ang = (-Math.PI / 2) + (Math.random() * 1.2 - 0.6);
      const spd = 6 + Math.random() * 12;
      const vx = Math.cos(ang) * spd + (Math.random() * 2 - 1);
      const vy = Math.sin(ang) * spd - (Math.random() * 2);
      pieces.push({
        x: originX + (Math.random() * 30 - 15),
        y: originY + (Math.random() * 18 - 9),
        vx,
        vy,
        g: 0.22 + Math.random() * 0.14,
        size,
        rot: Math.random() * Math.PI,
        vr: (Math.random() * 0.3 - 0.15),
        color: colors[(Math.random() * colors.length) | 0],
        life: 1,
      });
    }
  }

  function step() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      p.vy += p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 0.008;

      if (p.life <= 0 || p.y > h + 60) {
        pieces.splice(i, 1);
        continue;
      }

      const alpha = clamp(p.life, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size * 0.5, -p.size * 0.35, p.size, p.size * 0.7);
      ctx.restore();
    }

    requestAnimationFrame(step);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(step);

  return { spawn };
}

let CONFETTI = null;

function burstConfetti(amount = 120) {
  if (prefersReducedMotion()) return;
  if (!CONFETTI) return;
  CONFETTI.spawn(amount);
}

function setupPartyButton() {
  const btnParty = document.getElementById("btnParty");
  if (!btnParty) return;

  btnParty.addEventListener("click", () => {
    burstConfetti(180);
    flashTitle();
  });
}

function flashTitle() {
  const name = document.querySelector(".title__name");
  if (!name || prefersReducedMotion()) return;

  name.animate(
    [
      { filter: "drop-shadow(0 0 0 rgba(255,79,216,0))", transform: "translateY(0) scale(1)" },
      { filter: "drop-shadow(0 18px 48px rgba(255,79,216,.28))", transform: "translateY(-1px) scale(1.015)" },
      { filter: "drop-shadow(0 0 0 rgba(255,79,216,0))", transform: "translateY(0) scale(1)" },
    ],
    { duration: 650, easing: "cubic-bezier(.2,.9,.2,1)" }
  );
}

function sparkleAt(x, y) {
  if (prefersReducedMotion()) return;
  const root = document.body;
  const s = document.createElement("span");
  const size = 6 + Math.random() * 10;
  const hue = (Math.random() * 360) | 0;
  const driftX = (Math.random() * 120 - 60);
  const driftY = (Math.random() * 120 - 80);

  s.style.position = "fixed";
  s.style.left = x + "px";
  s.style.top = y + "px";
  s.style.width = size + "px";
  s.style.height = size + "px";
  s.style.borderRadius = "999px";
  s.style.pointerEvents = "none";
  s.style.zIndex = "2";
  s.style.background = `radial-gradient(circle at 30% 30%, rgba(255,255,255,.95), hsla(${hue}, 90%, 70%, .95) 45%, rgba(255,255,255,0) 72%)`;
  s.style.filter = "drop-shadow(0 16px 30px rgba(0,0,0,.22))";
  root.appendChild(s);

  s.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${driftX}px, ${driftY}px) scale(.2)`, opacity: 0 },
    ],
    { duration: 650, easing: "cubic-bezier(.2,.9,.2,1)" }
  ).finished.finally(() => s.remove());
}

function setupSparkles() {
  document.addEventListener(
    "pointerdown",
    (e) => {
      sparkleAt(e.clientX, e.clientY);
      if (Math.random() < 0.35) burstConfetti(35);
    },
    { passive: true }
  );
}

function hydrateSignature() {
  const sig = document.getElementById("sigName");
  if (!sig) return;
  sig.textContent = "— from your best friend";
}

function main() {
  const canvas = document.getElementById("confetti");
  if (canvas) CONFETTI = makeConfetti(canvas);

  setupPhotoLoop();
  setupWishDialog();
  setupPartyButton();
  setupSparkles();
  hydrateSignature();

  window.setTimeout(() => burstConfetti(120), 420);
}

main();
