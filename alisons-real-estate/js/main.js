/* ============================================================
   ALI & SONS LTD — Shared front-end behaviour
   ------------------------------------------------------------
   Two halves:
     1. The motion layer — nav, theme, scroll reveal, pointer
        spotlight, tilt, counters. All progressive: if any of it
        fails or is switched off, the page still reads fine.
     2. The render layer — property/project cards and the inquiry
        form. Public function names (statusClass, propertyCardHTML,
        renderPropertyGrid, renderProjectGrid, initInquiryForm)
        are unchanged, so page scripts and admin.js keep working.
   ============================================================ */

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE_POINTER   = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initNav();
  initScrollChrome();
  initReveal();
  initPointerFX();
  initCounters();
  initWhatsAppFloat();
  injectYear();
});

/* ============================================================
   ICONS — inline SVG keeps the UI crisp at any size and avoids
   an icon-font request. Stroke inherits currentColor.
   ============================================================ */
const ICON = {
  pin:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  arrow:  `<svg class="arw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  phone:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8.1 9.7a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.9 2.2Z"/></svg>`,
  mail:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 7 9 6 9-6"/></svg>`,
  wa:     `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm5.7 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5-4.5-.2-.2-1.2-1.6-1.2-3s.7-2.1 1-2.4c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2c.1.2.1.4 0 .6l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l.9-1c.2-.2.4-.2.6-.1l2 1c.2.1.4.2.4.3.1.2.1.7-.1 1.3Z"/></svg>`,
  up:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>`,
  check:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`
};

/* ============================================================
   THEME — dark is the house style; light ("Harmattan") is a
   deliberate second skin. The choice is persisted, and a tiny
   inline script in each <head> applies it before first paint so
   there is no flash of the wrong theme.
   ============================================================ */
const THEME_KEY = "as-theme";

function initTheme(){
  const btn = document.getElementById("theme-toggle");
  if(!btn) return;
  btn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    btn.setAttribute("aria-label", next === "light" ? "Switch to dark theme" : "Switch to light theme");
    try{ localStorage.setItem(THEME_KEY, next); }catch(e){ /* private mode — session-only is fine */ }
  });
}

/* ============================================================
   NAVIGATION
   ============================================================ */
function initNav(){
  const toggle = document.querySelector(".nav-toggle");
  const links  = document.querySelector(".nav-links");
  if(!toggle || !links) return;

  const setOpen = (open) => {
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("nav-open", open);
  };

  toggle.addEventListener("click", () => setOpen(!links.classList.contains("open")));
  links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => {
    if(e.key === "Escape" && links.classList.contains("open")){ setOpen(false); toggle.focus(); }
  });
}

/* ---------- Header state, scroll progress, back-to-top ---------- */
function initScrollChrome(){
  const header   = document.getElementById("site-header");
  const progress = document.getElementById("scroll-progress");

  // Back-to-top is injected rather than repeated in every page's markup.
  const toTop = document.createElement("button");
  toTop.className = "to-top";
  toTop.type = "button";
  toTop.setAttribute("aria-label", "Back to top");
  toTop.innerHTML = ICON.up;
  toTop.addEventListener("click", () => window.scrollTo({ top:0, behavior: REDUCED_MOTION ? "auto" : "smooth" }));
  document.body.appendChild(toTop);

  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    if(header) header.classList.toggle("is-stuck", y > 8);
    if(progress){
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    }
    toTop.classList.toggle("show", y > 700);
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if(!ticking){ requestAnimationFrame(update); ticking = true; }
  }, { passive:true });
  update();
}

/* ---------- Scroll reveal ----------
   Elements marked [data-reveal] fade up as they enter view.
   Children of [data-reveal-group] are staggered automatically. */
function initReveal(){
  const show = (el) => el.classList.add("revealed");

  if(REDUCED_MOTION || !("IntersectionObserver" in window)){
    document.querySelectorAll("[data-reveal]").forEach(show);
    return;
  }

  // Trigger a little *before* an element scrolls in, and at threshold 0, so
  // anything already on screen reveals straight away. A negative margin here
  // would leave partially-visible content stuck at opacity 0.
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){ show(entry.target); io.unobserve(entry.target); }
    });
  }, { rootMargin:"120px 0px 120px 0px", threshold:0 });

  const observe = (root = document) => {
    root.querySelectorAll("[data-reveal-group]").forEach(group => {
      const step = parseInt(group.dataset.revealStep || "70", 10);
      [...group.children].forEach((child, i) => {
        if(!child.hasAttribute("data-reveal")) child.setAttribute("data-reveal", "");
        child.style.setProperty("--reveal-delay", (i * step) + "ms");
      });
    });
    root.querySelectorAll("[data-reveal]:not(.revealed)").forEach(el => io.observe(el));
  };

  observe();
  // Grids are filled asynchronously from Supabase — pick those up too.
  window.__asObserveReveal = observe;

  // Safety net: content must never stay invisible because the observer
  // didn't fire (print, an odd viewport, a screenshot pass). Anything still
  // hidden inside the first two screens after load gets shown outright.
  window.addEventListener("load", () => {
    setTimeout(() => {
      document.querySelectorAll("[data-reveal]:not(.revealed)").forEach(el => {
        if(el.getBoundingClientRect().top < window.innerHeight * 2) show(el);
      });
    }, 600);
  });
}

/* ---------- Pointer FX: card spotlight, tilt, magnetic buttons ----------
   All of it is delegated from the document, so it applies to cards
   rendered later without re-binding. */
function initPointerFX(){
  if(!FINE_POINTER || REDUCED_MOTION) return;

  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest(".card");
    if(card){
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");

      if(card.classList.contains("tilt")){
        const px = (e.clientX - r.left) / r.width  - 0.5;
        const py = (e.clientY - r.top)  / r.height - 0.5;
        card.style.setProperty("--tilt-y", (px *  6).toFixed(2) + "deg");
        card.style.setProperty("--tilt-x", (py * -5).toFixed(2) + "deg");
      }
    }

    const mag = e.target.closest(".magnetic");
    if(mag){
      const r = mag.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width  / 2)) * 0.22;
      const dy = (e.clientY - (r.top  + r.height / 2)) * 0.32;
      mag.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    }
  }, { passive:true });

  document.addEventListener("pointerout", (e) => {
    const card = e.target.closest(".tilt");
    if(card){ card.style.setProperty("--tilt-x","0deg"); card.style.setProperty("--tilt-y","0deg"); }
    const mag = e.target.closest(".magnetic");
    if(mag) mag.style.transform = "";
  }, { passive:true });
}

/* ---------- Number counters ---------- */
function initCounters(){
  const els = document.querySelectorAll("[data-count]");
  if(!els.length) return;

  const run = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.countSuffix || "";
    if(REDUCED_MOTION){ el.textContent = target + suffix; return; }
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if(t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if(!("IntersectionObserver" in window)){ els.forEach(run); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){ run(entry.target); io.unobserve(entry.target); }
    });
  }, { threshold:0.4 });
  els.forEach(el => io.observe(el));
}

/* ---------- WhatsApp dock ---------- */
function initWhatsAppFloat(){
  const host = document.getElementById("wa-float-host");
  if(!host) return;
  const a = document.createElement("a");
  a.href = waLink("Hello ALI & SONS LTD, I'd like to speak with someone about your available properties.");
  a.target = "_blank";
  a.rel = "noopener";
  a.className = "wa-float";
  a.setAttribute("aria-label", "Chat with us on WhatsApp");
  a.innerHTML = ICON.wa;
  host.appendChild(a);
}

function injectYear(){
  document.querySelectorAll(".js-year").forEach(el => el.textContent = new Date().getFullYear());
}

/* ============================================================
   FORMATTING HELPERS
   ============================================================ */
function formatNaira(n){
  return "₦" + Number(n).toLocaleString("en-NG");
}

// Anything interpolated into a template string gets escaped first —
// listing copy is admin-authored, but it should never be able to
// inject markup into the page.
function esc(value){
  return String(value ?? "").replace(/[&<>"']/g, c => (
    { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]
  ));
}

// Shown when a record has no photo yet, so a card never renders a
// broken image icon.
const PLACEHOLDER_IMG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%230C1112'/%3E%3Cpath d='M150 190h100M170 160l30-32 30 32' stroke='%23F0C572' stroke-width='3' fill='none' stroke-linecap='round' opacity='.5'/%3E%3C/svg%3E";

function firstImage(images){
  return (Array.isArray(images) && images[0]) ? images[0] : PLACEHOLDER_IMG;
}

/* ============================================================
   PROPERTY CARDS
   ============================================================ */
function statusClass(status){
  return {
    "Available":   "status-available",
    "Sold":        "status-sold",
    "Rented":      "status-rented",
    "Under Offer": "status-offer"
  }[status] || "status-available";
}

function propertyCardHTML(p){
  const specs = [];
  if(p.bedrooms)  specs.push(`${p.bedrooms} Bed`);
  if(p.bathrooms) specs.push(`${p.bathrooms} Bath`);
  if(p.size)      specs.push(p.size);

  return `
  <article class="card property-card gloss tilt rim" data-type="${esc(p.type)}" data-status="${esc(p.status)}">
    <span class="rim-edge" aria-hidden="true"></span>
    <div class="property-media">
      <img src="${esc(firstImage(p.images))}" alt="${esc(p.title)} — ${esc(p.location)}" loading="lazy" decoding="async">
      <span class="chip chip-type">${esc(p.type)} · ${esc(p.purpose)}</span>
      <span class="chip chip-status ${statusClass(p.status)}">${esc(p.status)}</span>
      <span class="property-ref">${esc(p.ref)}</span>
    </div>
    <div class="property-body">
      <h3>${esc(p.title)}</h3>
      <span class="property-loc">${ICON.pin}${esc(p.location)}</span>
      <div class="property-specs">${specs.map(s => `<span>${esc(s)}</span>`).join("")}</div>
      <p class="property-desc">${esc(p.desc)}</p>
      <div class="property-foot">
        <span class="property-price">${esc(p.priceLabel)}</span>
        <a class="btn btn-ghost btn-sm" href="property-detail.html?id=${encodeURIComponent(p.id)}"
           aria-label="View ${esc(p.title)}">View${ICON.arrow}</a>
      </div>
    </div>
  </article>`;
}

function renderPropertyGrid(containerId, list){
  const el = document.getElementById(containerId);
  if(!el) return;
  if(!list.length){
    el.innerHTML = `
      <div class="state-note">
        <strong>No properties match your search.</strong>
        <span>Try widening the filters, or <a href="contact.html" class="link-accent">tell us what you're looking for</a> — we'll go and find it.</span>
      </div>`;
    return;
  }
  el.innerHTML = list.map(propertyCardHTML).join("");
  refreshReveal(el);
}

/* ============================================================
   PROJECT CARDS
   ============================================================ */
function projectStatusClass(status){
  return { "Completed":"st-completed", "Ongoing":"st-ongoing", "Upcoming":"st-upcoming" }[status] || "st-ongoing";
}

function projectCardHTML(pr){
  return `
  <article class="card project-card gloss" data-status="${esc(pr.status)}">
    <div class="project-media">
      <img src="${esc(pr.image || PLACEHOLDER_IMG)}" alt="${esc(pr.name)} — ${esc(pr.location)}" loading="lazy" decoding="async">
      <span class="project-status ${projectStatusClass(pr.status)}">${esc(pr.status)}</span>
    </div>
    <div class="project-body">
      <h3>${esc(pr.name)}</h3>
      <span class="property-loc">${ICON.pin}${esc(pr.location)} · ${esc(pr.type)}</span>
      <p class="property-desc">${esc(pr.desc)}</p>
    </div>
  </article>`;
}

function renderProjectGrid(containerId, list){
  const el = document.getElementById(containerId);
  if(!el) return;
  el.innerHTML = list.length
    ? list.map(projectCardHTML).join("")
    : `<div class="state-note"><strong>Nothing here yet.</strong><span>No projects in this category at the moment.</span></div>`;
  refreshReveal(el);
}

/* ---------- Shared loading placeholder ---------- */
function renderLoading(containerId, label = "Loading…"){
  const el = document.getElementById(containerId);
  if(!el) return;
  el.innerHTML = `<div class="state-note"><span class="spinner" aria-hidden="true"></span><span>${esc(label)}</span></div>`;
}

/* Newly injected cards should reveal like the rest of the page. */
function refreshReveal(scope){
  if(typeof window.__asObserveReveal === "function"){
    [...scope.children].forEach((child, i) => {
      if(!child.classList.contains("state-note")){
        child.setAttribute("data-reveal", "");
        child.style.setProperty("--reveal-delay", Math.min(i, 8) * 60 + "ms");
      }
    });
    window.__asObserveReveal(scope);
  }
}

/* ============================================================
   INQUIRY FORM — submits to Supabase
   ============================================================ */
function initInquiryForm(formId, successId, propertyRef){
  const form = document.getElementById(formId);
  if(!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if(!form.checkValidity()){ form.reportValidity(); return; }

    const data = Object.fromEntries(new FormData(form).entries());
    data.propertyRef = propertyRef || data.propertyInterest || "General Inquiry";

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalLabel = submitBtn ? submitBtn.innerHTML : "";
    if(submitBtn){ submitBtn.disabled = true; submitBtn.textContent = "Sending…"; }

    try{
      await submitInquiryRemote(data);
      const success = document.getElementById(successId);
      if(success){
        success.classList.add("show");
        success.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth", block:"center" });
      }
      form.reset();
    }catch(err){
      console.error("Inquiry submission failed:", err);
      alert("Sorry, your inquiry could not be sent right now. Please try again, or reach us directly on WhatsApp or by phone.");
    }finally{
      if(submitBtn){ submitBtn.disabled = false; submitBtn.innerHTML = originalLabel; }
    }
  });
}
