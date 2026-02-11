const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");
const spinBtn = document.getElementById("spinBtn");
const result = document.getElementById("result");
const flash = document.getElementById("flash");
const particles = document.getElementById("particles");

const spinSound = document.getElementById("spinSound");
const winSound = document.getElementById("winSound");

const segments = [
  "Души получены",
  "Проклятие",
  "Благословение костра",
  "Сюрприз ❓",
  "Пустота",
  "Редкий артефакт"
];

let angle = 0;
let spinning = false;

function safePlay(audio) {
  if (!audio) return;
  const p = audio.play();
  if (p && typeof p.catch === "function") p.catch(() => {});
}

function drawWheel() {
  const arc = (2 * Math.PI) / segments.length;

  for (let i = 0; i < segments.length; i++) {
    ctx.beginPath();
    ctx.fillStyle = i % 2 ? "#1f1f1f" : "#3a3a3a";
    ctx.moveTo(260, 260);
    ctx.arc(260, 260, 260, i * arc, (i + 1) * arc);
    ctx.fill();

    ctx.save();
    ctx.translate(260, 260);
    ctx.rotate(i * arc + arc / 2);
    ctx.fillStyle = "#d4af37";
    ctx.font = "18px serif";
    ctx.fillText(segments[i], 120, 5);
    ctx.restore();
  }
}

function drawRotated() {
  ctx.clearRect(0, 0, 520, 520);
  ctx.save();
  ctx.translate(260, 260);
  ctx.rotate(angle);
  ctx.translate(-260, -260);
  drawWheel();
  ctx.restore();
}

function rotateWheel(target) {
  const start = angle;
  const duration = 4000;
  const startTime = performance.now();

  function animate(time) {
    const progress = (time - startTime) / duration;
    if (progress < 1) {
      angle = start + (target - start) * (1 - Math.pow(1 - progress, 4));
      drawRotated();
      requestAnimationFrame(animate);
    } else {
      angle = target; // фикс финального угла
      drawRotated();
      spinning = false;
      showResult();
    }
  }
  requestAnimationFrame(animate);
}

function showFlash() {
  flash.style.opacity = "0.8";
  setTimeout(() => flash.style.opacity = "0", 120);
}

function spawnParticles() {
  for (let i = 0; i < 25; i++) {
    const p = document.createElement("div");
    p.style.position = "absolute";
    p.style.width = "6px";
    p.style.height = "6px";
    p.style.background = "#d4af37";
    p.style.left = "50%";
    p.style.top = "50%";
    p.style.borderRadius = "50%";
    p.style.transform = "translate(-50%,-50%)";
    p.style.transition = "1s";

    particles.appendChild(p);

    setTimeout(() => {
      p.style.left = Math.random() * 100 + "%";
      p.style.top = Math.random() * 100 + "%";
      p.style.opacity = 0;
    }, 10);

    setTimeout(() => p.remove(), 1000);
  }
}

function showResult() {
  const arc = (2 * Math.PI) / segments.length;
  const index = Math.floor((2 * Math.PI - (angle % (2 * Math.PI))) / arc) % segments.length;
  let win = segments[index];

  if (Math.random() < 0.05) {
    win = "🔥 ВЕЛИКИЙ ДАР 🔥";
    document.body.style.transform = "translateX(6px)";
    setTimeout(() => document.body.style.transform = "none", 120);
  }

  showFlash();
  spawnParticles();
  safePlay(winSound);

  result.textContent = "Судьба решила: " + win;
}

spinBtn.addEventListener("click", () => {
  if (spinning) return;
  spinning = true;
  result.textContent = "";

  safePlay(spinSound);

  const turns = Math.random() * 4 + 5;
  rotateWheel(angle + turns * 2 * Math.PI);
});

drawWheel();