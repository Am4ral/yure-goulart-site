// Número do WhatsApp do Yure no formato internacional, só dígitos (ex.: 5511999998888).
const WHATSAPP = "5537991567857";

const waLink = (text) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

// Botões diretos de WhatsApp
document.querySelectorAll(".js-wa").forEach((a) => {
  a.href = waLink(a.dataset.msg || "Olá, Yure!");
  a.target = "_blank";
  a.rel = "noopener";
});

// Pastas (tabs ARIA) — a pasta escolhida sobe da gaveta
const tabs = [...document.querySelectorAll('.cabinet__tabs [role="tab"]')];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function openFolder(tab, { focus = false } = {}) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(t.getAttribute("aria-controls"));
    if (on) {
      const wasHidden = panel.hidden;
      panel.hidden = false;
      if (wasHidden && !reduceMotion) {
        panel.classList.remove("is-entering");
        void panel.offsetWidth;
        panel.classList.add("is-entering");
      }
    } else {
      panel.hidden = true;
    }
  });
  if (focus) tab.focus();
}

tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => openFolder(tab));
  tab.addEventListener("keydown", (e) => {
    const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    openFolder(tabs[(keys[e.key] + tabs.length) % tabs.length], { focus: true });
  });
});

// Abas espiando na primeira dobra abrem a pasta correspondente
document.querySelectorAll("[data-open]").forEach((a) => {
  a.addEventListener("click", () => {
    const tab = tabs.find((t) => t.dataset.folder === a.dataset.open);
    if (tab) openFolder(tab);
  });
});

// Ficha de contato -> mensagem pronta no WhatsApp
const form = document.getElementById("ficha");
const nome = document.getElementById("f-nome");
const erro = document.getElementById("f-nome-erro");

nome.addEventListener("input", () => {
  if (nome.value.trim()) {
    nome.removeAttribute("aria-invalid");
    erro.hidden = true;
  }
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const n = nome.value.trim();
  if (!n) {
    nome.setAttribute("aria-invalid", "true");
    erro.hidden = false;
    nome.focus();
    return;
  }
  const caso = form.elements.caso.value;
  const msg = form.elements.mensagem.value.trim();
  const text = `Olá, Yure! Meu nome é ${n} e vim pelo site. Quero conversar sobre ${caso}.${msg ? `\n\n${msg}` : ""}`;
  window.open(waLink(text), "_blank", "noopener");
});

// Navegação: marca a seção visível
const navLinks = [...document.querySelectorAll(".rail__nav a")];
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((l) =>
        l.toggleAttribute("aria-current", l.getAttribute("href") === `#${en.target.id}`)
      );
      navLinks.forEach((l) => l.hasAttribute("aria-current") && l.setAttribute("aria-current", "true"));
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
["pastas", "como-funciona", "prazos", "contato"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) io.observe(el);
});
