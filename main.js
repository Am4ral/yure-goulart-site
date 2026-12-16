// Número do WhatsApp do Yure no formato internacional, só dígitos.
const WHATSAPP = "5537991567857";
const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

document.querySelectorAll(".js-wa").forEach((a) => {
  a.href = waLink(a.dataset.msg || "Olá, Yure!");
  a.target = "_blank";
  a.rel = "noopener";
});

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => 1 - Math.pow(1 - t, 3);
const lerp = (a, b, t) => a + (b - a) * t;

// Progresso de 0 a 1 de uma seção "fixa": 0 quando o topo encosta no topo da tela,
// 1 quando o fim da seção encosta no fim da tela.
function stickyProgress(el) {
  const r = el.getBoundingClientRect();
  const span = r.height - innerHeight;
  return span > 0 ? clamp(-r.top / span) : r.top < 0 ? 1 : 0;
}

// ---------- Hero: o celular cresce e a conversa acontece ----------
const hero = document.querySelector(".hero");
const heroMedia = document.querySelector("[data-hero-media]");
const heroCopy = document.querySelector("[data-hero-copy]");
const heroBeats = [...hero.querySelectorAll("[data-at]")];
let heroDark = false;

function updateHero() {
  const p = stickyProgress(hero);
  const vw = innerWidth, vh = innerHeight;
  const copyBottom = heroCopy.offsetTop + heroCopy.offsetHeight;
  const w0 = Math.min(330, vw * 0.78), h0 = w0 * 18.5 / 9;
  const top0 = Math.min(copyBottom, vh * 0.6);
  const g = ease(clamp(p / 0.55));
  heroMedia.style.setProperty("--ml", `${lerp((vw - w0) / 2, 0, g)}px`);
  heroMedia.style.setProperty("--mt", `${lerp(top0, 0, g)}px`);
  heroMedia.style.setProperty("--mw", `${lerp(w0, vw, g)}px`);
  heroMedia.style.setProperty("--mh", `${lerp(h0, vh, g)}px`);
  heroMedia.style.setProperty("--cr", `${lerp(46, 0, g)}px`);
  heroMedia.style.setProperty("--bz", `${lerp(10, 0, g)}px`);
  // em tela cheia a conversa desce para fora da nav e ganha escala no desktop
  heroMedia.style.setProperty("--pt", `${lerp(26, 49 + 22, g)}px`);
  heroMedia.style.setProperty("--fz", `${lerp(1, vw > 900 ? 1.45 : 1.08, g)}`);
  const fade = ease(clamp(p / 0.18));
  heroCopy.style.setProperty("--co", `${1 - fade}`);
  heroCopy.style.setProperty("--cy", `${-fade * 60}px`);
  heroCopy.style.setProperty("--cs", `${1 - fade * 0.06}`);
  // cada fala entra numa faixa do scroll; "digitando" some quando a resposta chega
  heroBeats.forEach((el) => {
    const at = +el.dataset.at, until = el.dataset.until ? +el.dataset.until : 2;
    const v = p >= until ? 0 : ease(clamp((p - at) / 0.06));
    el.style.setProperty("--v", `${v}`);
    el.classList.toggle("is-off", v < 0.05);
  });
  // com a tela tomada pelo celular, a nav fica escura
  const hr = hero.getBoundingClientRect();
  const dark = g > 0.92 && hr.top <= 0 && hr.bottom > 49;
  if (dark !== heroDark) {
    heroDark = dark;
    document.getElementById("nav").classList.toggle("is-light", !dark);
  }
}

// ---------- Frase palavra a palavra ----------
const statement = document.querySelector(".statement");
const words = [];
document.querySelectorAll("[data-words]").forEach((p) => {
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.append(part);
          const s = document.createElement("span");
          s.className = "w";
          s.textContent = part;
          words.push(s);
          frag.append(s);
        });
        n.replaceWith(frag);
      } else walk(n);
    });
  };
  walk(p);
});

function updateWords() {
  const p = stickyProgress(statement);
  const lit = Math.round(clamp((p - 0.08) / 0.78) * words.length);
  words.forEach((w, i) => w.classList.toggle("is-lit", i < lit));
}

// ---------- Galeria horizontal ----------
const cases = document.querySelector(".cases");
const track = document.querySelector("[data-track]");
const trackBar = document.querySelector("[data-track-bar]");
const viewport = document.querySelector(".cases__viewport");
const wide = matchMedia("(min-width: 761px)");
let trackDist = 0;

function measureCases() {
  if (!wide.matches || reduce) {
    cases.style.removeProperty("--cases-h");
    track.style.removeProperty("--tx");
    trackDist = 0;
    return;
  }
  const pad = parseFloat(getComputedStyle(viewport).paddingLeft) || 0;
  trackDist = Math.max(0, track.scrollWidth + pad * 2 - innerWidth);
  cases.style.setProperty("--cases-h", `${innerHeight + trackDist + innerHeight * 0.35}px`);
}
function updateCases() {
  let p;
  if (trackDist > 0) {
    p = stickyProgress(cases);
    const t = clamp((p - 0.12) / 0.8);
    track.style.setProperty("--tx", `${-t * trackDist}px`);
    p = t;
  } else {
    const max = viewport.scrollWidth - viewport.clientWidth;
    p = max > 0 ? viewport.scrollLeft / max : 0;
  }
  trackBar.style.setProperty("--tp", `${0.25 + p * 0.75}`);
}
viewport.addEventListener("scroll", updateCases, { passive: true });

// ---------- Passos: linha de progresso ----------
const stepsBody = document.querySelector("[data-steps]");
const stepsBar = document.querySelector("[data-steps-bar]");
const steps = [...document.querySelectorAll("[data-step]")];
function updateSteps() {
  const r = stepsBody.getBoundingClientRect();
  const mid = innerHeight * 0.55;
  const p = clamp((mid - r.top) / r.height);
  stepsBar.style.setProperty("--sp", `${p}`);
  steps.forEach((li) => {
    const lr = li.getBoundingClientRect();
    li.classList.toggle("is-on", lr.top < mid);
  });
}

// ---------- Loop de scroll ----------
let ticking = false;
function frame() {
  ticking = false;
  updateHero();
  updateWords();
  updateCases();
  updateSteps();
}
function onScroll() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(frame);
  }
}
if (!reduce) {
  measureCases();
  frame();
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { measureCases(); frame(); });
  document.fonts?.ready.then(() => { measureCases(); frame(); });
} else {
  words.forEach((w) => w.classList.add("is-lit"));
  steps.forEach((li) => li.classList.add("is-on"));
}

// ---------- Cor de fundo e tema da nav por seção ----------
const nav = document.getElementById("nav");
const themed = [...document.querySelectorAll("[data-bg]")];
const navLinks = [...document.querySelectorAll(".nav__links a")];
// a seção sob a nav define o tema dela; a seção no centro define o link ativo
const navObs = new IntersectionObserver(
  (entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target;
    nav.classList.toggle("is-light", el.dataset.theme !== "dark");
    document.querySelector('meta[name="theme-color"]').content = el.dataset.bg;
  }),
  { rootMargin: `0px 0px -${Math.max(0, innerHeight - 49)}px 0px` }
);
const midObs = new IntersectionObserver(
  (entries) => entries.forEach((en) => {
    if (!en.isIntersecting || !en.target.id) return;
    navLinks.forEach((l) => l.setAttribute("aria-current", String(l.getAttribute("href") === `#${en.target.id}`)));
  }),
  { rootMargin: "-50% 0px -50% 0px" }
);
themed.forEach((el, i) => {
  el.style.setProperty("--sec-bg", el.dataset.bg);
  // a costura vinda do celular em tela cheia só existe com a animação ligada
  const seam = matchMedia("(prefers-reduced-motion: reduce)").matches ? null : el.dataset.seamFrom;
  const prev = seam || (themed[i - 1] && themed[i - 1].dataset.bg);
  if (prev) el.style.setProperty("--prev-bg", prev);
  navObs.observe(el);
  midObs.observe(el);
});

// ---------- Reveal ----------
const revObs = new IntersectionObserver(
  (entries) => entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.classList.add("is-in");
      revObs.unobserve(en.target);
    }
  }),
  { rootMargin: "0px 0px -10% 0px" }
);
document.querySelectorAll(".reveal").forEach((el) => revObs.observe(el));

// ---------- Ficha de contato -> WhatsApp ----------
const form = document.getElementById("ficha");
const nome = document.getElementById("f-nome");
const erro = document.getElementById("f-nome-erro");
nome.addEventListener("input", () => {
  if (nome.value.trim()) { nome.removeAttribute("aria-invalid"); erro.hidden = true; }
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const n = nome.value.trim();
  if (!n) { nome.setAttribute("aria-invalid", "true"); erro.hidden = false; nome.focus(); return; }
  const caso = form.elements.caso.value;
  const msg = form.elements.mensagem.value.trim();
  window.open(waLink(`Olá, Yure! Meu nome é ${n} e vim pelo site. Quero conversar sobre ${caso}.${msg ? `\n\n${msg}` : ""}`), "_blank", "noopener");
});
