/* ============================================================
   ALI & SONS LTD — Shared footer
   Injected on every public page so contact details and links
   only ever have to change in one place.
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  const host = document.getElementById("site-footer");
  if(!host) return;

  const wa = waLink("Hello ALI & SONS LTD, I'd like to speak with someone about your available properties.");

  host.innerHTML = `
  <div class="container">
    <div class="footer-grid">
      <div>
        <div class="footer-logo">ALI &amp; SONS LTD</div>
        <p class="footer-tag">Building Properties. Creating Opportunities. Land, homes and developments across Akure and Ondo State.</p>
        <div class="social-row">
          <a href="https://www.instagram.com/whitealhaji_?igsi=dDZzdXN2aWs4bGZh&utm_source=qr" aria-label="Instagram" target="_blank" rel="noopener">IG</a>
          <a href="https://www.tiktok.com/@aliandsonsltd?_r=1&_t=ZS-996MlSMxHjZ" aria-label="TikTok" target="_blank" rel="noopener">TT</a>
          <a href="${wa}" aria-label="WhatsApp" target="_blank" rel="noopener">WA</a>
        </div>
      </div>

      <div>
        <h4>Explore</h4>
        <ul>
          <li><a href="index.html">Home</a></li>
          <li><a href="properties.html">Properties</a></li>
          <li><a href="services.html">Services</a></li>
          <li><a href="projects.html">Projects</a></li>
          <li><a href="about.html">About Us</a></li>
          <li><a href="contact.html">Contact</a></li>
        </ul>
      </div>

      <div>
        <h4>Services</h4>
        <ul>
          <li><a href="services.html#land-sales">Land Sales</a></li>
          <li><a href="services.html#property-sales">Property Sales</a></li>
          <li><a href="services.html#property-management">Property Management</a></li>
          <li><a href="services.html#property-development">Property Development</a></li>
          <li><a href="services.html#general-contracting">Construction</a></li>
          <li><a href="services.html#interior-decoration">Interior Decoration</a></li>
        </ul>
      </div>

      <div>
        <h4>Reach Us</h4>
        <ul>
          <li><a href="tel:+2347040840578">${PHONE_DISPLAY}</a></li>
          <li><a href="mailto:Ali.sonspropertiesltd@gmail.com">Ali.sonspropertiesltd@gmail.com</a></li>
          <li>Igoba, Ado Road, Akure</li>
          <li>Ondo State, Nigeria</li>
          <li><a href="${wa}" target="_blank" rel="noopener">Chat on WhatsApp →</a></li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <span>© <span class="js-year">2026</span> ALI &amp; SONS LTD — All rights reserved</span>
      <span>Akure · Ondo State · Nigeria</span>
    </div>
  </div>`;

  injectYear();
});
