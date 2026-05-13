/**
 * Suede Finance — Raise detail page renderer.
 * Renders into #detail-root based on body[data-raise-slug].
 *
 * Depends on:
 *   - window.SUEDE_RAISES, window.SUEDE_FORMAT  (data.js)
 *   - window.Suede.renderRaiseCard              (shared.js)
 */

(function () {
  const PARTNER_CONTACT = {
    firm: "Coastline Securities",
    name: "Mason Pell",
    email: "mason@coastline-bd.com",
    role: "Placement contact"
  };

  document.addEventListener("DOMContentLoaded", () => {
    const slug = document.body.dataset.raiseSlug;
    if (!slug) return;

    const raise = window.SUEDE_FORMAT.bySlug(slug);
    if (!raise) return;

    document.title = `${raise.name} — Suede`;
    const titleEl = document.getElementById("page-title");
    if (titleEl) titleEl.textContent = `${raise.name} — Suede`;

    const root = document.getElementById("detail-root");
    if (!root) return;
    root.innerHTML = renderDetail(raise);

    // Animate progress bar after mount.
    requestAnimationFrame(() => {
      setTimeout(() => {
        const fill = root.querySelector("[data-progress-fill]");
        if (!fill) return;
        const target = Math.min(100, Math.round((raise.committed / raise.raising) * 100));
        fill.style.width = target + "%";
      }, 80);
    });

    wireCopyButtons();
  });

  function renderDetail(raise) {
    const pct = Math.min(100, Math.round((raise.committed / raise.raising) * 100));
    const closingClass =
      raise.status === "closing-soon"
        ? "status--closing"
        : raise.status === "closed"
        ? "status--closed"
        : "";

    return `
      <section class="detail-head">
        <div class="container">
          ${renderBreadcrumb(raise)}
          <span class="detail-head__pill">
            <span class="status ${closingClass}"><span class="status__dot" aria-hidden="true"></span></span>
            ${raise.statusLabel}
          </span>
          <h1>${raise.name}</h1>
          <p class="detail-head__lede">${raise.shortDesc}</p>

          <div class="detail-stats">
            <div class="detail-stat">
              <div class="detail-stat__label">Raising</div>
              <div class="detail-stat__value">${window.SUEDE_FORMAT.full(raise.raising)}</div>
              <div class="detail-stat__sub">${raise.instrumentFull}</div>
            </div>
            <div class="detail-stat">
              <div class="detail-stat__label">Committed</div>
              <div class="detail-stat__value">${window.SUEDE_FORMAT.full(raise.committed)}</div>
              <div class="progress-bar" aria-label="${pct}% committed">
                <div class="progress-bar__fill" data-progress-fill style="width: 0%"></div>
              </div>
              <div class="detail-stat__sub">${pct}% of target</div>
            </div>
            <div class="detail-stat">
              <div class="detail-stat__label">Minimum check</div>
              <div class="detail-stat__value">${window.SUEDE_FORMAT.full(raise.minCheck)}</div>
              <div class="detail-stat__sub">Accredited investors only</div>
            </div>
          </div>
        </div>
      </section>

      <section style="border-bottom:1px solid var(--border);">
        <div class="container">
          <div class="action-band" style="border-bottom:0;">
            <div class="action-band__left">
              <a class="btn btn-primary btn-lg" href="/raises/${raise.slug}/commit/index.html">Commit to this raise</a>
              <a class="btn btn-text" href="#materials" data-materials>Download materials</a>
            </div>
            <div class="action-band__mcp" aria-label="Agent endpoint">mcp://raises/${raise.slug}</div>
          </div>
        </div>
      </section>

      <section class="container">
        <div class="detail-body">
          <div class="detail-main">
            ${renderOverview(raise)}
            ${renderSponsor(raise)}
            ${renderUseOfFunds(raise)}
            ${renderTerms(raise)}
            ${renderDiligence(raise)}
            ${renderRisks(raise)}
          </div>

          <aside class="detail-sidebar">
            ${renderQuickFacts(raise)}
            ${renderAgentBlock(raise)}
            ${renderQuestionsBlock()}
          </aside>
        </div>
      </section>

      ${renderRelated(raise)}
    `;
  }

  function renderBreadcrumb(raise) {
    return `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="/raises/index.html">Raises</a>
        <span class="breadcrumb__sep">/</span>
        <a href="/raises/index.html">${raise.category}</a>
        <span class="breadcrumb__sep">/</span>
        <span>${raise.name}</span>
      </nav>
    `;
  }

  function renderOverview(raise) {
    const paragraphs = raise.overview
      .map((p, i) => `<p${i === 0 ? ' class="detail-block__lead"' : ""}>${escapeHtml(p)}</p>`)
      .join("");
    return `
      <div class="detail-block">
        <h3>Overview</h3>
        ${paragraphs}
      </div>
    `;
  }

  function renderSponsor(raise) {
    return `
      <div class="detail-block">
        <h3>The sponsor</h3>
        <div class="sponsor-block">
          <div class="sponsor-block__avatar" aria-hidden="true">${raise.sponsorInitials}</div>
          <div>
            <div class="sponsor-block__name">${raise.sponsor}</div>
            <div class="sponsor-block__role">${raise.sponsorRole}</div>
            <p class="sponsor-block__bio">${escapeHtml(raise.sponsorBio)}</p>
          </div>
        </div>
      </div>
    `;
  }

  function renderUseOfFunds(raise) {
    const rows = raise.useBreakdown
      .map(
        (item) => `
          <div class="use-row">
            <div class="use-row__label">${escapeHtml(item.label)}</div>
            <div class="use-row__pct">${item.pct}%</div>
            <div class="use-row__amt">${window.SUEDE_FORMAT.full(item.amount)}</div>
          </div>
        `
      )
      .join("");
    return `
      <div class="detail-block">
        <h3>Use of funds</h3>
        <div class="use-rows">${rows}</div>
      </div>
    `;
  }

  function renderTerms(raise) {
    const rows = raise.terms
      .map(
        (t) => `
          <tr>
            <th scope="row">${escapeHtml(t.k)}</th>
            <td>${escapeHtml(t.v)}</td>
          </tr>
        `
      )
      .join("");
    return `
      <div class="detail-block">
        <h3>Terms</h3>
        <table class="terms-table">
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function renderDiligence(raise) {
    const items = raise.diligence
      .map((d) => `<li>${escapeHtml(d)}</li>`)
      .join("");
    return `
      <div class="detail-block">
        <h3>Diligence summary</h3>
        <p>Every raise on Suede passes through a structured diligence process before listing. Items reviewed for this raise:</p>
        <ul class="diligence-list">${items}</ul>
      </div>
    `;
  }

  function renderRisks(raise) {
    return `
      <div class="detail-block">
        <h3>Risk factors</h3>
        <div class="risk-text">${escapeHtml(raise.risks)}</div>
      </div>
    `;
  }

  function renderQuickFacts(raise) {
    return `
      <div class="side-block">
        <h4>Quick facts</h4>
        <div class="side-fact">
          <span class="side-fact__label">Close date</span>
          <span class="side-fact__value">${raise.closeDate}</span>
        </div>
        <div class="side-fact">
          <span class="side-fact__label">Use of funds</span>
          <span class="side-fact__value">${escapeHtml(raise.useOfFunds)}</span>
        </div>
        <div class="side-fact">
          <span class="side-fact__label">Instrument</span>
          <span class="side-fact__value">${escapeHtml(raise.instrument)}</span>
        </div>
        <div class="side-fact">
          <span class="side-fact__label">Location</span>
          <span class="side-fact__value">${escapeHtml(raise.location)}</span>
        </div>
      </div>
    `;
  }

  function renderAgentBlock(raise) {
    const endpoint = `mcp://raises/${raise.slug}`;
    return `
      <div class="side-block agent-block">
        <h4>Agent access</h4>
        <p>This raise is queryable via our MCP endpoint. Investor agents can retrieve full deal documents, diligence summary, and terms structure.</p>
        <div class="agent-block__endpoint">
          <span data-copy-target>${endpoint}</span>
          <button class="agent-block__copy" data-copy="${endpoint}" type="button">Copy</button>
        </div>
      </div>
    `;
  }

  function renderQuestionsBlock() {
    return `
      <div class="side-block">
        <h4>Questions</h4>
        <div class="side-fact">
          <span class="side-fact__label">Firm</span>
          <span class="side-fact__value">${PARTNER_CONTACT.firm}</span>
        </div>
        <div class="side-fact">
          <span class="side-fact__label">Contact</span>
          <span class="side-fact__value">${PARTNER_CONTACT.name}</span>
        </div>
        <div class="side-fact">
          <span class="side-fact__label">Email</span>
          <span class="side-fact__value"><a href="mailto:${PARTNER_CONTACT.email}">${PARTNER_CONTACT.email}</a></span>
        </div>
      </div>
    `;
  }

  function renderRelated(raise) {
    const related = (raise.related || [])
      .map((slug) => window.SUEDE_FORMAT.bySlug(slug))
      .filter(Boolean);

    if (!related.length) return "";

    const cards = related.map((r) => window.Suede.renderRaiseCard(r)).join("");

    return `
      <section class="section-tight" style="border-top:1px solid var(--border);">
        <div class="container">
          <div class="section-header">
            <h2>Similar raises</h2>
            <div class="section-header__aside">Other live offerings curated by Suede.</div>
          </div>
          <div class="raise-grid">${cards}</div>
        </div>
      </section>
    `;
  }

  function wireCopyButtons() {
    document.querySelectorAll(".agent-block__copy").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.dataset.copy || "";
        const original = btn.textContent;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            fallbackCopy(text);
          }
        } catch (_err) {
          fallbackCopy(text);
        }
        btn.textContent = "Copied";
        setTimeout(() => {
          btn.textContent = original;
        }, 1600);
      });
    });

    // Materials link — no real download in the demo.
    const materials = document.querySelector("[data-materials]");
    if (materials) {
      materials.addEventListener("click", (e) => {
        e.preventDefault();
        const original = materials.textContent;
        materials.textContent = "Materials available on commitment";
        setTimeout(() => {
          materials.textContent = original;
        }, 2200);
      });
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "absolute";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }

  function escapeHtml(str) {
    if (str == null) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
})();
