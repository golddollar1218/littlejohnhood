// ===== NAVBAR SCROLL =====
const navbar = document.getElementById("navbar");
const navToggle = document.getElementById("navToggle");
const navLinks = document.querySelector(".nav-links");

window.addEventListener(
  "scroll",
  () => {
    navbar.classList.toggle("scrolled", window.scrollY > 40);
  },
  { passive: true }
);

navToggle.addEventListener("click", () => {
  navToggle.classList.toggle("active");
  navLinks.classList.toggle("open");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navToggle.classList.remove("active");
    navLinks.classList.remove("open");
  });
});

// ===== CURSOR GLOW =====
const cursorGlow = document.getElementById("cursorGlow");
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (canHover && cursorGlow) {
  let glowX = window.innerWidth / 2;
  let glowY = window.innerHeight / 2;
  let targetX = glowX;
  let targetY = glowY;

  window.addEventListener(
    "pointermove",
    (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    },
    { passive: true }
  );

  const tickGlow = () => {
    glowX += (targetX - glowX) * 0.12;
    glowY += (targetY - glowY) * 0.12;
    cursorGlow.style.left = `${glowX}px`;
    cursorGlow.style.top = `${glowY}px`;
    requestAnimationFrame(tickGlow);
  };
  tickGlow();
}

// ===== GOLDEN SPARKS =====
const canvas = document.getElementById("sparkCanvas");
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (canvas && !prefersReduced) {
  const ctx = canvas.getContext("2d");
  let sparks = [];
  let w = 0;
  let h = 0;
  let raf = 0;

  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };

  const makeSpark = () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 1.8 + 0.4,
    vx: (Math.random() - 0.5) * 0.25,
    vy: -Math.random() * 0.35 - 0.1,
    life: Math.random() * 1,
    max: 0.55 + Math.random() * 0.45,
    gold: Math.random() > 0.35,
  });

  const init = () => {
    resize();
    const count = Math.min(48, Math.floor((w * h) / 28000));
    sparks = Array.from({ length: count }, makeSpark);
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (const s of sparks) {
      s.x += s.vx;
      s.y += s.vy;
      s.life += 0.004;
      if (s.life > s.max || s.y < -10 || s.x < -10 || s.x > w + 10) {
        Object.assign(s, makeSpark(), { y: h + 10, life: 0 });
      }
      const alpha = Math.sin((s.life / s.max) * Math.PI) * 0.7;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      if (s.gold) {
        ctx.fillStyle = `rgba(240, 213, 106, ${alpha})`;
        ctx.shadowColor = "rgba(201, 162, 39, 0.8)";
      } else {
        ctx.fillStyle = `rgba(61, 255, 66, ${alpha * 0.7})`;
        ctx.shadowColor = "rgba(0, 200, 5, 0.6)";
      }
      ctx.shadowBlur = 8;
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    raf = requestAnimationFrame(draw);
  };

  init();
  draw();
  window.addEventListener("resize", init, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(draw);
    }
  });
}

// ===== SCROLL REVEAL =====
const revealElements = document.querySelectorAll(".reveal");

revealElements.forEach((el, i) => {
  if (!el.style.getPropertyValue("--delay")) {
    el.style.setProperty("--delay", `${(i % 5) * 0.06}s`);
  }
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
);

revealElements.forEach((el) => revealObserver.observe(el));

// ===== SMOOTH ANCHOR OFFSET =====
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (e) => {
    const targetId = anchor.getAttribute("href");
    if (targetId === "#") return;

    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();
    const navHeight = navbar.offsetHeight;
    const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
    window.scrollTo({ top, behavior: "smooth" });
  });
});

// ===== COPY CONTRACT ADDRESS =====
const copyBtn = document.getElementById("copyBtn");
const caInput = document.getElementById("caInput");
const copyText = document.getElementById("copyText");
const copyToast = document.getElementById("copyToast");
const copyCaQuick = document.getElementById("copyCaQuick");
const CA_ADDRESS = caInput?.value || "";

let toastTimer;

const showCopyToast = (message = "Copied to clipboard, merry man.") => {
  if (!copyToast) return;
  copyToast.textContent = message;
  copyToast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => copyToast.classList.remove("show"), 2200);
};

const copyAddress = async (buttonEl, labelEl) => {
  try {
    await navigator.clipboard.writeText(CA_ADDRESS);
    if (buttonEl) buttonEl.classList.add("copied");
    if (labelEl) labelEl.textContent = "Copied!";
    showCopyToast();

    setTimeout(() => {
      if (buttonEl) buttonEl.classList.remove("copied");
      if (labelEl) labelEl.textContent = "Copy";
    }, 2000);
  } catch {
    if (labelEl) labelEl.textContent = "Failed";
    showCopyToast("Copy failed — try again.");
    setTimeout(() => {
      if (labelEl) labelEl.textContent = "Copy";
    }, 2000);
  }
};

copyBtn?.addEventListener("click", () => copyAddress(copyBtn, copyText));
copyCaQuick?.addEventListener("click", () => copyAddress(copyCaQuick, null));

// ===== MEME LIGHTBOX =====
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");
const memeCards = Array.from(document.querySelectorAll(".meme-card"));
let memeIndex = 0;

const showMeme = (index) => {
  memeIndex = (index + memeCards.length) % memeCards.length;
  const card = memeCards[memeIndex];
  lightboxImg.src = card.dataset.src;
  lightboxImg.alt = card.querySelector("img")?.alt || "";
  lightboxCaption.textContent = card.dataset.caption || "";
};

const openLightbox = (index) => {
  showMeme(index);
  lightbox.hidden = false;
  requestAnimationFrame(() => lightbox.classList.add("open"));
  document.body.style.overflow = "hidden";
};

const closeLightbox = () => {
  lightbox.classList.remove("open");
  document.body.style.overflow = "";
  setTimeout(() => {
    if (!lightbox.classList.contains("open")) {
      lightbox.hidden = true;
      lightboxImg.src = "";
    }
  }, 280);
};

memeCards.forEach((card, i) => {
  card.addEventListener("click", () => openLightbox(i));
});

lightboxClose.addEventListener("click", closeLightbox);
lightboxPrev.addEventListener("click", () => showMeme(memeIndex - 1));
lightboxNext.addEventListener("click", () => showMeme(memeIndex + 1));

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") showMeme(memeIndex - 1);
  if (e.key === "ArrowRight") showMeme(memeIndex + 1);
});

// ===== SECTION BG PARALLAX =====
const sectionBgs = Array.from(document.querySelectorAll(".section-bleed .section-bg img"));

if (sectionBgs.length && !prefersReduced) {
  let ticking = false;
  const updateParallax = () => {
    const vh = window.innerHeight;
    for (const img of sectionBgs) {
      const section = img.closest(".section-bleed");
      if (!section) continue;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > vh) continue;
      const progress = (vh / 2 - (rect.top + rect.height / 2)) / vh;
      img.style.transform = `scale(1.08) translate3d(0, ${progress * 28}px, 0)`;
    }
    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateParallax);
    },
    { passive: true }
  );
  updateParallax();
}

// ===== PAGE LOAD =====
window.addEventListener("load", () => {
  document.body.style.opacity = "0";
  requestAnimationFrame(() => {
    document.body.style.transition = "opacity 0.7s ease";
    document.body.style.opacity = "1";
  });
});
