/**
 * Suede Finance — shared header/footer rendering and global utilities.
 * Self-contained: depends only on the DOM and data.js globals.
 */

(function () {
  const ROOT = window.SUEDE_PATH_ROOT || "/";

  /** Inject favicon link if missing — avoids touching every HTML <head>. */
  if (!document.querySelector('link[rel="icon"]')) {
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/svg+xml";
    link.href = "/favicon.svg";
    document.head.appendChild(link);
  }

  /** Build a root-relative URL from this site's base. */
  function url(path) {
    // path is always "/-prefixed" within site; this allows easier local file:// previews via override
    if (path.startsWith("http")) return path;
    return path;
  }

  function renderHeader(opts) {
    opts = opts || {};
    const active = opts.active || "";
    const audience = sessionStorage.getItem("suede:audience") || "issuers";

    const html = `
      <header class="site-header">
        <div class="site-header__inner">
          <a class="wordmark" href="/index.html">Suede</a>
          <nav class="site-nav">
            <a href="/raises/index.html" class="${active === "raises" ? "active" : ""}">Raises</a>
            <a href="/how-it-works/index.html" class="${active === "how" ? "active" : ""}">How it works</a>
            <a href="/for-issuers/index.html" class="${active === "issuers" ? "active" : ""}">For Issuers</a>
            <a href="/about/index.html" class="${active === "about" ? "active" : ""}">About</a>
          </nav>
          <div class="audience-toggle" role="group" aria-label="Audience">
            <button data-aud-toggle="issuers" class="${audience === "issuers" ? "active" : ""}">Issuers</button>
            <button data-aud-toggle="investors" class="${audience === "investors" ? "active" : ""}">Investors</button>
          </div>
          <a href="/for-issuers/index.html" class="btn btn-primary">List your raise</a>
        </div>
      </header>
    `;

    const slot = document.querySelector("[data-slot=header]");
    if (slot) slot.outerHTML = html;

    // Wire audience toggle
    document.querySelectorAll(".audience-toggle button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const choice = btn.dataset.audToggle;
        sessionStorage.setItem("suede:audience", choice);
        document.querySelectorAll(".audience-toggle button").forEach((b) => b.classList.toggle("active", b.dataset.audToggle === choice));
        applyAudienceVisibility(choice);
        document.dispatchEvent(new CustomEvent("suede:audience-change", { detail: { audience: choice } }));
      });
    });

    // Apply current audience visibility on load
    applyAudienceVisibility(audience);
  }

  function applyAudienceVisibility(audience) {
    document.body.setAttribute("data-audience", audience);
    document.querySelectorAll("[data-audience]").forEach((el) => {
      // Skip the toggle buttons themselves; only act on content sections.
      if (el.closest(".audience-toggle")) return;
      const match = el.dataset.audience === audience;
      el.classList.toggle("aud-hide", !match);
      // Clear any legacy inline display:none from earlier shared.js versions.
      if (match && el.style.display === "none") el.style.display = "";
    });
  }

  function renderFooter() {
    const year = new Date().getFullYear();
    const html = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-brand">
              <div class="wordmark">Suede</div>
              <p>Capital formation for serious operators. Curated raises, on-chain settlement, agent-native infrastructure.</p>
            </div>
            <div class="footer-col">
              <h5>Platform</h5>
              <ul>
                <li><a href="/raises/index.html">Browse raises</a></li>
                <li><a href="/for-issuers/index.html">List your raise</a></li>
                <li><a href="/how-it-works/index.html">How it works</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h5>Resources</h5>
              <ul>
                <li><a href="/about/index.html">About</a></li>
                <li><a href="/about/index.html">Press</a></li>
                <li><a href="/about/index.html">Diligence standards</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h5>Legal</h5>
              <ul>
                <li><a href="/about/index.html">Disclosures</a></li>
                <li><a href="/about/index.html">Privacy</a></li>
                <li><a href="/about/index.html">Terms</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h5>Contact</h5>
              <ul>
                <li><a href="mailto:hello@suede.finance">hello@suede.finance</a></li>
                <li><a href="mailto:issuers@suede.finance">issuers@suede.finance</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <p>Suede Finance is a demonstration. Nothing on this site constitutes an offer to sell or a solicitation of an offer to buy any securities. All listings are illustrative. © ${year} Suede Demo.</p>
            <div class="footer-mcp">mcp.suede.finance</div>
          </div>
        </div>
      </footer>
    `;
    const slot = document.querySelector("[data-slot=footer]");
    if (slot) slot.outerHTML = html;
  }

  function setActiveAudienceLabel() {
    const audience = sessionStorage.getItem("suede:audience") || "issuers";
    applyAudienceVisibility(audience);
  }

  /** Render a compact raise card. Used on landing + index + related sections. */
  function renderRaiseCard(raise, opts) {
    opts = opts || {};
    const featured = !!opts.featured;
    const closeStatus = raise.status === "closing-soon" ? "status--closing" : raise.status === "closed" ? "status--closed" : "";
    return `
      <a class="raise-card ${featured ? "is-feature" : ""}" href="/raises/${raise.slug}/index.html">
        <div class="raise-card__top">
          <span class="tag-chip">${raise.tagFull}</span>
          <span class="status ${closeStatus}">
            ${raise.statusLabel.replace(/^Open · /, "")}
          </span>
        </div>
        <h3 class="raise-card__name">${raise.name}</h3>
        <div class="raise-card__sponsor">${raise.sponsor}</div>
        <p class="raise-card__desc">${raise.shortDesc}</p>
        <div class="raise-card__data">
          <div class="raise-card__data-item">
            <span class="raise-card__data-label">Raising</span>
            <span class="raise-card__data-value">${window.SUEDE_FORMAT.short(raise.raising)}</span>
          </div>
          <div class="raise-card__data-item">
            <span class="raise-card__data-label">Min. check</span>
            <span class="raise-card__data-value">${window.SUEDE_FORMAT.short(raise.minCheck)}</span>
          </div>
          <div class="raise-card__data-item">
            <span class="raise-card__data-label">Instrument</span>
            <span class="raise-card__data-value">${raise.instrument}</span>
          </div>
        </div>
      </a>
    `;
  }

  // Expose
  window.Suede = {
    renderHeader,
    renderFooter,
    renderRaiseCard,
    setActiveAudienceLabel,
    url
  };

  // Auto-init when DOM ready and the page hasn't manually called it
  document.addEventListener("DOMContentLoaded", () => {
    if (!document.body.dataset.suedeManualInit) {
      const active = document.body.dataset.active || "";
      renderHeader({ active });
      renderFooter();
    }
  });
})();
