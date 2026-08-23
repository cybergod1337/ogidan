/* ═══════════════════════════════════════════════════════════════════════════
   ALI & SONS LTD — front-end runtime
   Chrome (cursor, grain, boot, progress) · motion system · card rendering
   ═══════════════════════════════════════════════════════════════════════════ */

const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ─── Boot ──────────────────────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  mountChrome();
  initTheme();
  initNav();
  initHeaderState();
  initScrollProgress();
  initCursor();
  initHeroParallax();
  initMarquees();
  initReveal();
  initSpotlight();
  initTilt();
  initCounters();
  initMagnetic();
  initWhatsAppFloat();
  initToTop();
  injectYear();
  runBoot();
});

/* ─── Injected chrome layers ────────────────────────────────────────────── */
function mountChrome(){
  if(document.querySelector(".grain")) return;
  const frag = document.createDocumentFragment();

  if(!REDUCED){
    const grain = el("div", "grain");
    grain.setAttribute("aria-hidden", "true");
    frag.appendChild(grain);
  }

  const rail = el("div", "scroll-rail");
  rail.setAttribute("aria-hidden", "true");
  rail.innerHTML = "<i></i>";
  frag.appendChild(rail);

  if(FINE_POINTER && !REDUCED){
    const ring = el("div", "cursor-ring"); ring.setAttribute("aria-hidden","true");
    const dot  = el("div", "cursor-dot");  dot.setAttribute("aria-hidden","true");
    frag.appendChild(ring); frag.appendChild(dot);
  }

  document.body.appendChild(frag);
}

function el(tag, cls){ const n = document.createElement(tag); if(cls) n.className = cls; return n; }

/* ─── Preloader ─────────────────────────────────────────────────────────── */
function runBoot(){
  const boot = document.getElementById("boot");
  if(!boot) return;
  const bar = boot.querySelector(".boot-bar i");
  const pct = boot.querySelector(".boot-pct");
  const finish = () => {
    boot.classList.add("done");
    document.body.style.removeProperty("overflow");
    setTimeout(() => boot.remove(), 800);
  };

  if(REDUCED){ finish(); return; }

  document.body.style.overflow = "hidden";
  let n = 0;
  const tick = setInterval(() => {
    n = Math.min(100, n + Math.random() * 18 + 6);
    if(bar) bar.style.width = n + "%";
    if(pct) pct.textContent = String(Math.floor(n)).padStart(3, "0") + " %";
    if(n >= 100){ clearInterval(tick); setTimeout(finish, 340); }
  }, 130);
  // Never trap the page if something stalls
  setTimeout(() => { clearInterval(tick); finish(); }, 4200);
}

/* ─── Theme ─────────────────────────────────────────────────────────────── */
function initTheme(){
  const btn = document.querySelector(".theme-toggle");
  if(!btn) return;
  btn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try{ localStorage.setItem("as-theme", next); }catch(e){ /* private mode */ }
    btn.setAttribute("aria-label", next === "light" ? "Switch to dark mode" : "Switch to light mode");
  });
}

/* ─── Navigation ────────────────────────────────────────────────────────── */
function initNav(){
  const toggle = document.querySelector(".nav-toggle");
  const links  = document.querySelector(".nav-links");
  if(!toggle || !links) return;

  // The header CTA is hidden on small screens — re-home it inside the overlay
  // so the primary action is never more than one tap away.
  if(!links.querySelector(".nav-drawer-foot")){
    const foot = el("li", "nav-drawer-foot");
    foot.innerHTML = `
      <a class="btn btn-primary btn-block" href="contact.html?intent=inspection">Book an inspection</a>
      <a class="drawer-line" href="tel:+2347040840578">+234 704 084 0578</a>
      <a class="drawer-line" href="mailto:Ali.sonspropertiesltd@gmail.com">Ali.sonspropertiesltd@gmail.com</a>`;
    links.appendChild(foot);
  }

  const close = () => {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.style.removeProperty("overflow");
  };

  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  });
  links.querySelectorAll("a").forEach(a => a.addEventListener("click", close));
  document.addEventListener("keydown", e => { if(e.key === "Escape") close(); });
}

/* Header hides on scroll-down, returns on scroll-up, and densifies once moved */
function initHeaderState(){
  const header = document.querySelector(".site-header");
  if(!header) return;
  let last = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("stuck", y > 24);
    const menuOpen = document.querySelector(".nav-links.open");
    header.classList.toggle("hidden", y > 480 && y > last && !menuOpen);
    last = y;
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive:true });
}

function initScrollProgress(){
  const bar = document.querySelector(".scroll-rail i");
  if(!bar) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
  };
  update();
  window.addEventListener("scroll", update, { passive:true });
  window.addEventListener("resize", update);
}

/* ─── Custom cursor ─────────────────────────────────────────────────────── */
function initCursor(){
  const dot  = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  if(!dot || !ring) return;

  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;

  window.addEventListener("mousemove", e => {
    mx = e.clientX; my = e.clientY;
    document.body.classList.add("cursor-live");
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
  }, { passive:true });

  (function loop(){
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    requestAnimationFrame(loop);
  })();

  const HOT = "a, button, .pill, input, select, textarea, .gallery-thumbs img, .card";
  document.addEventListener("mouseover", e => {
    if(e.target.closest(HOT)) document.body.classList.add("cursor-hot");
  });
  document.addEventListener("mouseout", e => {
    if(e.target.closest(HOT)) document.body.classList.remove("cursor-hot");
  });
  document.addEventListener("mouseleave", () => document.body.classList.remove("cursor-live"));
}

/* ─── Hero parallax ─────────────────────────────────────────────────────── */
function initHeroParallax(){
  const media = document.querySelector(".hero-media");
  if(!media || REDUCED) return;
  const onScroll = () => {
    const y = window.scrollY;
    if(y > innerHeight * 1.2) return;
    media.style.transform = `scale(${1.12 + y * 0.00012}) translate3d(0, ${y * 0.18}px, 0)`;
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive:true });
}

/* ─── Marquees ──────────────────────────────────────────────────────────── */
/* Each .marquee needs its track duplicated so the loop is seamless. */
function initMarquees(){
  document.querySelectorAll(".marquee").forEach(m => {
    const track = m.querySelector(".marquee-track");
    if(!track || m.dataset.cloned) return;
    m.appendChild(track.cloneNode(true));
    m.dataset.cloned = "1";
  });
}

/* ─── Reveal on scroll ──────────────────────────────────────────────────── */
let revealObserver = null;
function initReveal(){
  if(REDUCED){
    document.querySelectorAll("[data-reveal], .split").forEach(n => n.classList.add("in"));
    return;
  }
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(!entry.isIntersecting) return;
      entry.target.classList.add("in");
      revealObserver.unobserve(entry.target);
    });
  }, { threshold:0.12, rootMargin:"0px 0px -8% 0px" });
  revealScan();
}

/* Call after injecting markup so new nodes animate too. */
function revealScan(root){
  const scope = root || document;
  scope.querySelectorAll(".split:not([data-split])").forEach(splitWords);
  if(!revealObserver){
    scope.querySelectorAll("[data-reveal], .split").forEach(n => n.classList.add("in"));
    return;
  }
  scope.querySelectorAll("[data-reveal]:not(.in), .split:not(.in)").forEach(n => revealObserver.observe(n));
}

/* Wrap each word so headlines can rise line-by-line without a library. */
function splitWords(node){
  node.dataset.split = "1";
  const walk = n => {
    [...n.childNodes].forEach(child => {
      if(child.nodeType === 3){
        const words = child.textContent.split(/(\s+)/);
        if(!child.textContent.trim()) return;
        const frag = document.createDocumentFragment();
        words.forEach(w => {
          if(!w.trim()){ frag.appendChild(document.createTextNode(w)); return; }
          const span = el("span", "w");
          const inner = document.createElement("i");
          inner.textContent = w;
          span.appendChild(inner);
          frag.appendChild(span);
        });
        child.replaceWith(frag);
      }else if(child.nodeType === 1 && !child.classList.contains("w")){
        walk(child);
      }
    });
  };
  walk(node);
  node.querySelectorAll(".w > i").forEach((n, i) => n.style.setProperty("--i", i));
}

/* ─── Pointer spotlight on cards ────────────────────────────────────────── */
function initSpotlight(){
  if(!FINE_POINTER) return;
  document.addEventListener("pointermove", e => {
    const card = e.target.closest(".spot");
    if(!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
    card.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
  }, { passive:true });
}

/* ─── 3D tilt ───────────────────────────────────────────────────────────── */
function initTilt(){
  if(!FINE_POINTER || REDUCED) return;
  const MAX = 5;
  document.addEventListener("pointermove", e => {
    const card = e.target.closest("[data-tilt]");
    if(!card) return;
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform =
      `perspective(1100px) rotateX(${(-py * MAX).toFixed(2)}deg) rotateY(${(px * MAX).toFixed(2)}deg) translateY(-6px)`;
  }, { passive:true });
  document.addEventListener("pointerout", e => {
    const card = e.target.closest("[data-tilt]");
    if(card && !card.contains(e.relatedTarget)) card.style.transform = "";
  });
}

/* ─── Magnetic buttons ──────────────────────────────────────────────────── */
function initMagnetic(){
  if(!FINE_POINTER || REDUCED) return;
  document.querySelectorAll("[data-magnetic]").forEach(btn => {
    btn.addEventListener("pointermove", e => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.22;
      const y = (e.clientY - r.top - r.height / 2) * 0.32;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
  });
}

/* ─── Count-up stats ────────────────────────────────────────────────────── */
function initCounters(){
  const nodes = document.querySelectorAll("[data-count]");
  if(!nodes.length) return;
  if(REDUCED){ nodes.forEach(n => n.textContent = n.dataset.count); return; }

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(!entry.isIntersecting) return;
      const node = entry.target;
      io.unobserve(node);
      const target = parseFloat(node.dataset.count);
      const dur = 1500;
      const t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        node.textContent = Math.round(target * eased).toLocaleString("en-NG");
        if(p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold:0.4 });
  nodes.forEach(n => io.observe(n));
}

/* ─── WhatsApp float + back to top ──────────────────────────────────────── */
function initWhatsAppFloat(){
  const host = document.getElementById("wa-float-host");
  if(!host || typeof waLink !== "function") return;
  const a = el("a", "wa-float");
  a.href = waLink("Hello ALI & SONS LTD, I'd like to speak with someone about your available properties.");
  a.target = "_blank"; a.rel = "noopener";
  a.setAttribute("aria-label", "Chat with ALI & SONS LTD on WhatsApp");
  a.innerHTML = `<span class="wa-ico" aria-hidden="true">✆</span><span class="wa-txt">Chat with an agent</span>`;
  host.appendChild(a);
}

function initToTop(){
  const btn = el("button", "to-top");
  btn.type = "button";
  btn.setAttribute("aria-label", "Back to top");
  btn.innerHTML = "↑";
  btn.addEventListener("click", () => window.scrollTo({ top:0, behavior: REDUCED ? "auto" : "smooth" }));
  document.body.appendChild(btn);
  window.addEventListener("scroll", () => {
    btn.classList.toggle("show", window.scrollY > 900);
  }, { passive:true });
}

function injectYear(){
  document.querySelectorAll(".js-year").forEach(n => n.textContent = new Date().getFullYear());
}

/* ═══ RENDERING ═════════════════════════════════════════════════════════ */

function formatNaira(n){ return "₦" + Number(n).toLocaleString("en-NG"); }

function esc(s){
  return String(s == null ? "" : s)
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}

function statusClass(status){
  return {
    "Available":   "status-available",
    "Sold":        "status-sold",
    "Rented":      "status-rented",
    "Under Offer": "status-offer"
  }[status] || "status-available";
}

const PIN_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>`;

/* ─── Property card ─────────────────────────────────────────────────────── */
function propertyCardHTML(p, i){
  const specs = [];
  if(p.bedrooms) specs.push(`${p.bedrooms} Bed`);
  if(p.bathrooms) specs.push(`${p.bathrooms} Bath`);
  if(p.size) specs.push(p.size);

  const href = `property-detail.html?id=${encodeURIComponent(p.id)}`;
  const cover = (p.images && p.images[0]) || "";

  return `
  <article class="card property-card spot" data-tilt data-reveal style="--d:${(i % 3) * 80}ms"
           data-type="${esc(p.type)}" data-status="${esc(p.status)}">
    <a class="property-media" href="${href}" aria-label="${esc(p.title)}">
      <img src="${esc(cover)}" alt="${esc(p.title)} — ${esc(p.location)}" loading="lazy" decoding="async">
      <span class="property-badges">
        <span class="chip">${esc(p.type)} · ${esc(p.purpose)}</span>
        <span class="chip property-status ${statusClass(p.status)}">${esc(p.status)}</span>
      </span>
      <span class="property-price-float">${esc(p.priceLabel)}<small>${p.purpose === "Rent" ? "Rental price" : "Asking price"}</small></span>
    </a>
    <div class="property-body">
      <h3><a href="${href}">${esc(p.title)}</a></h3>
      <span class="property-loc">${PIN_SVG}${esc(p.location)}</span>
      <div class="property-specs">${specs.map(s => `<span class="spec-pill">${esc(s)}</span>`).join("")}</div>
      <p class="property-desc">${esc(p.desc)}</p>
      <div class="property-foot">
        <span class="property-ref">${esc(p.ref)}</span>
        <a class="link-arrow" href="${href}">View listing<span aria-hidden="true">→</span></a>
      </div>
    </div>
  </article>`;
}

function skeletonCardsHTML(n){
  return Array.from({ length:n }, () => `
    <div class="skeleton" aria-hidden="true">
      <div class="sk-media"></div>
      <div class="sk-line w40"></div><div class="sk-line w80"></div><div class="sk-line w60"></div>
    </div>`).join("");
}

function showGridLoading(containerId, n){
  const node = document.getElementById(containerId);
  if(node) node.innerHTML = skeletonCardsHTML(n || 3);
}

function renderPropertyGrid(containerId, list){
  const node = document.getElementById(containerId);
  if(!node) return;
  if(!list.length){
    node.innerHTML = `
      <div class="empty-state">
        <div class="big">Nothing matches — <span class="serif-it hl-ember">yet</span>.</div>
        <p>Adjust the filters, or tell us exactly what you're after and we'll go looking.</p>
        <a class="btn btn-primary" href="contact.html">Tell us what you need <span class="btn-ico">→</span></a>
      </div>`;
    return;
  }
  node.innerHTML = list.map(propertyCardHTML).join("");
  revealScan(node);
}

/* ─── Project card ──────────────────────────────────────────────────────── */
function projectStatusClass(status){
  return { "Completed":"st-completed", "Ongoing":"st-ongoing", "Upcoming":"st-upcoming" }[status] || "st-ongoing";
}

function projectCardHTML(pr, i){
  return `
  <article class="card project-card spot" data-reveal style="--d:${(i % 3) * 80}ms" data-status="${esc(pr.status)}">
    <div class="project-media">
      <img src="${esc(pr.image)}" alt="${esc(pr.name)} — ${esc(pr.location)}" loading="lazy" decoding="async">
      <span class="chip project-status ${projectStatusClass(pr.status)}">${esc(pr.status)}</span>
    </div>
    <div class="project-body">
      <span class="property-ref">${esc(pr.type)}</span>
      <h3>${esc(pr.name)}</h3>
      <span class="property-loc">${PIN_SVG}${esc(pr.location)}</span>
      <p class="property-desc">${esc(pr.desc)}</p>
    </div>
  </article>`;
}

function renderProjectGrid(containerId, list){
  const node = document.getElementById(containerId);
  if(!node) return;
  if(!list.length){
    node.innerHTML = `<div class="empty-state"><div class="big">No projects in this category yet.</div>
      <p>New developments are added as they break ground.</p></div>`;
    return;
  }
  node.innerHTML = list.map(projectCardHTML).join("");
  revealScan(node);
}

/* ─── Service card ──────────────────────────────────────────────────────── */
function serviceCardHTML(s, i, opts){
  const o = opts || {};
  const text = o.long ? s.long : s.desc;
  const href = o.href ? o.href(s) : `services.html#${s.id}`;
  const wide = (o.wideAt || []).includes(i) ? " wide" : "";
  return `
  <article class="card service-card spot${wide}" id="${esc(s.id)}" data-reveal style="--d:${(i % 4) * 70}ms">
    <span class="service-idx">${String(i + 1).padStart(2, "0")} / ${esc(s.id)}</span>
    <span class="service-icon" aria-hidden="true">${s.icon}</span>
    <h3>${esc(s.title)}</h3>
    <p>${esc(text)}</p>
    <a class="link-arrow" href="${href}">Learn more<span aria-hidden="true">→</span></a>
  </article>`;
}

function renderServiceGrid(containerId, list, opts){
  const node = document.getElementById(containerId);
  if(!node) return;
  node.innerHTML = list.map((s, i) => serviceCardHTML(s, i, opts)).join("");
  revealScan(node);
}

/* ─── Inquiry form ──────────────────────────────────────────────────────── */
function initInquiryForm(formId, successId, propertyRef){
  const form = document.getElementById(formId);
  if(!form) return;
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if(!form.checkValidity()){ form.reportValidity(); return; }

    const data = Object.fromEntries(new FormData(form).entries());
    data.propertyRef = propertyRef || data.propertyInterest || "General Inquiry";

    const btn = form.querySelector('button[type="submit"]');
    const label = btn ? btn.innerHTML : "";
    if(btn){ btn.disabled = true; btn.innerHTML = "Sending…"; }

    try{
      await submitInquiryRemote(data);
      const success = document.getElementById(successId);
      if(success){
        success.classList.add("show");
        success.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block:"center" });
      }
      form.reset();
    }catch(err){
      console.error("Inquiry submission failed:", err);
      alert("Sorry, your inquiry could not be sent right now. Please try again, or reach us directly on WhatsApp or by phone.");
    }finally{
      if(btn){ btn.disabled = false; btn.innerHTML = label; }
    }
  });
}
