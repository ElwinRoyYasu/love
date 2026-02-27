const paper = document.getElementById("paper");
const actions = document.getElementById("actions");
const acceptBtn = document.getElementById("acceptBtn");
const declineBtn = document.getElementById("declineBtn");
const tip = document.getElementById("tip");
const successBox = document.getElementById("success");
const confettiCanvas = document.createElement("canvas");
confettiCanvas.id = "confetti";
document.body.appendChild(confettiCanvas);
const ctx = confettiCanvas.getContext("2d");

function resizeCanvas() {
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  confettiCanvas.width = Math.floor(window.innerWidth * dpr);
  confettiCanvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function spawnHeart(x, y, count = 8) {
  const colors = ["#ff5aa5", "#ff3b6b", "#ff86bd", "#ffd1e6"];
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "floaty";
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.background = `linear-gradient(135deg, ${colors[(Math.random() * colors.length) | 0]}, #ff3b6b)`;

    const angle = Math.random() * Math.PI * 2;
    const dist = 36 + Math.random() * 72;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - (28 + Math.random() * 50);
    const rot = 18 + Math.random() * 110;
    const scale = 0.85 + Math.random() * 0.9;

    el.animate(
      [
        { transform: "translate(-50%, -50%) rotate(45deg) scale(0.9)", opacity: 0.98 },
        {
          transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${45 + rot}deg) scale(${scale})`,
          opacity: 0.0,
        },
      ],
      { duration: 860 + Math.random() * 480, easing: "cubic-bezier(.2,.7,.2,1)", fill: "forwards" }
    );

    document.body.appendChild(el);
    window.setTimeout(() => el.remove(), 1600);
  }
}

if (paper) {
  paper.addEventListener("pointerdown", (e) => {
    const x = e.clientX;
    const y = e.clientY;
    spawnHeart(x, y, 7);
  });
}

let accepted = false;
let declineCount = 0;
const declinePhrases = ["不接收", "再想想", "真的不要吗", "不行，再选一次", "哎呀点错啦", "再给一次机会"];
const tips = [
  "不接收也可以～但要再选一次哦。",
  "小草莓熊轻轻晃了晃脑袋：再选一次嘛。",
  "这封邀请函写得很认真，再想想？",
  "好吧，再给你一次重新选择的机会～",
];

function playfulDecline() {
  if (accepted) return;
  declineCount++;
  const phrase = declinePhrases[Math.min(declineCount, declinePhrases.length - 1)];
  declineBtn.textContent = phrase;
  tip.textContent = tips[Math.min(declineCount - 1, tips.length - 1)];

  const swap = declineCount % 2 === 1;
  if (swap && actions) {
    actions.insertBefore(declineBtn, acceptBtn);
  } else if (actions) {
    actions.insertBefore(acceptBtn, declineBtn);
  }

  declineBtn.classList.remove("btn-wiggle");
  void declineBtn.offsetWidth;
  declineBtn.classList.add("btn-wiggle");
  acceptBtn.classList.add("btn-pulse");

  const rect = declineBtn.getBoundingClientRect();
  spawnHeart(rect.left + rect.width / 2, rect.top + rect.height / 2, 6);
}

function startConfetti(durationMs = 2200) {
  const colors = ["#ff5aa5", "#ff3b6b", "#ff86bd", "#ffffff", "#ffd1e6", "#5b2140"];
  const pieces = [];
  const count = 140;
  const w = () => window.innerWidth;
  const h = () => window.innerHeight;

  for (let i = 0; i < count; i++) {
    pieces.push({
      x: Math.random() * w(),
      y: -20 - Math.random() * h() * 0.35,
      w: 6 + Math.random() * 8,
      h: 8 + Math.random() * 12,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.18,
      vx: (Math.random() - 0.5) * 1.8,
      vy: 2.3 + Math.random() * 3.3,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }

  const start = performance.now();

  function tick(now) {
    const t = now - start;
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = 0.92;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();

      if (p.y > h() + 60) {
        p.y = -20 - Math.random() * 120;
        p.x = Math.random() * w();
      }
    }
    ctx.restore();

    if (t < durationMs) {
      requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  requestAnimationFrame(tick);
}

function accept() {
  if (accepted) return;
  accepted = true;
  document.body.classList.add("accepted");
  if (paper) {
    paper.classList.add("accepted");
  }
  if (actions) {
    actions.style.display = "none";
  }
  if (successBox) {
    successBox.style.display = "block";
  }

  const rect = paper.getBoundingClientRect();
  spawnHeart(rect.left + rect.width * 0.3, rect.top + rect.height * 0.3, 10);
  spawnHeart(rect.left + rect.width * 0.7, rect.top + rect.height * 0.3, 10);
  spawnHeart(rect.left + rect.width * 0.5, rect.top + rect.height * 0.55, 14);
  startConfetti(2600);
}

if (declineBtn) {
  declineBtn.addEventListener("click", () => {
    playfulDecline();
  });
}

if (acceptBtn) {
  acceptBtn.addEventListener("click", () => {
    const rect = acceptBtn.getBoundingClientRect();
    spawnHeart(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
    accept();
  });
}

// a tiny ambient burst on load
window.setTimeout(() => {
  const x = Math.round(window.innerWidth * 0.5);
  const y = Math.round(window.innerHeight * 0.22);
  spawnHeart(x, y, 6);
}, 520);

