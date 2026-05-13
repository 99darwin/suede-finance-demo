/**
 * Suede Finance — commit flow state machine and renderer.
 *
 * Stages:
 *   0. Verify accreditation
 *   1. Set commitment
 *   2. Review terms
 *   3. Sign subscription
 *   4. Fund commitment
 *
 * State is held in a single object. Rendering re-builds the active stage on
 * navigation; per-stage live updates are handled imperatively (input listeners
 * recompute calc strip / signature meta without full re-render).
 */

(function () {
  const STAGE_DEFS = [
    { id: "accreditation", label: "Verify accreditation", eyebrow: "Step 01" },
    { id: "amount", label: "Set commitment", eyebrow: "Step 02" },
    { id: "terms", label: "Review terms", eyebrow: "Step 03" },
    { id: "signature", label: "Sign subscription", eyebrow: "Step 04" },
    { id: "fund", label: "Fund commitment", eyebrow: "Step 05" }
  ];

  const ACCREDITATION_OPTIONS = [
    {
      id: "parallel",
      title: "I've already verified with Parallel Markets / VerifyInvestor",
      desc: "Recommended — fastest path"
    },
    {
      id: "upload",
      title: "Upload accreditation documents",
      desc: "PDF, JPG. Reviewed within 1 business day."
    },
    {
      id: "mcp",
      title: "mcp://attest/accreditation",
      desc: "Agent-attested credential. Verifiable on-chain.",
      mono: true
    }
  ];

  let vizController = null;

  document.addEventListener("DOMContentLoaded", () => {
    const slug = document.body.dataset.raiseSlug;
    if (!slug) {
      console.error("commit.js: data-raise-slug missing on body");
      return;
    }
    const raise = window.SUEDE_FORMAT.bySlug(slug);
    if (!raise) {
      console.error("commit.js: raise not found for slug", slug);
      return;
    }

    document.title = `Commit to ${raise.name} — Suede`;

    // Header meta + exit link
    const metaEl = document.getElementById("commit-deal-meta");
    if (metaEl) {
      metaEl.innerHTML = `Committing to <strong style="color:var(--umber-deep);font-weight:500;">${raise.name}</strong>`;
    }
    const exitEl = document.getElementById("commit-exit");
    if (exitEl) exitEl.setAttribute("href", `/raises/${slug}/index.html`);

    const defaultAmount = Math.max(raise.minCheck, Math.min(100000, raise.raising - raise.committed));

    const state = {
      raise,
      stage: 0,
      maxReached: 0,
      accreditation: "parallel",
      amount: defaultAmount,
      signature: "",
      signedAt: null,
      docHash: generateDocHash(raise.slug),
      fundMethod: "usdc",
      network: "base",
      confirmed: false,
      commitId: generateCommitId()
    };

    initCommit(state);
  });

  // ---------------------------------------------------------------------------
  // Top-level render
  // ---------------------------------------------------------------------------

  function initCommit(state) {
    renderStepper(state);
    renderStage(state);
  }

  function renderStepper(state) {
    const stepper = document.getElementById("stepper");
    if (!stepper) return;
    stepper.innerHTML = STAGE_DEFS.map((s, i) => {
      const isActive = i === state.stage;
      const isDone = i < state.stage || (state.confirmed && i === state.stage);
      const cls = ["stepper__item"];
      if (isActive && !isDone) cls.push("is-active");
      if (isDone) cls.push("is-done");
      const dotContent = isDone ? "&#10003;" : String(i + 1).padStart(2, "0");
      const locked = i > state.maxReached;
      return `
        <div class="${cls.join(" ")}" data-step-index="${i}" data-locked="${locked ? "1" : "0"}">
          <div class="stepper__dot">${dotContent}</div>
          <div class="stepper__label">${s.label}</div>
        </div>
      `;
    }).join("");

    stepper.querySelectorAll(".stepper__item").forEach((el) => {
      el.addEventListener("click", () => {
        if (state.confirmed) return;
        const idx = Number(el.dataset.stepIndex);
        const locked = el.dataset.locked === "1";
        if (locked) return;
        if (idx === state.stage) return;
        setStage(state, idx);
      });
    });
  }

  function renderStage(state) {
    if (state.confirmed) {
      renderSuccess(state);
      return;
    }
    const root = document.getElementById("stage-root");
    if (!root) return;
    const def = STAGE_DEFS[state.stage];

    // Tear down viz if leaving fund stage
    if (vizController && def.id !== "fund") {
      vizController.destroy();
      vizController = null;
    }

    switch (def.id) {
      case "accreditation":
        root.innerHTML = stageAccreditation(state);
        wireAccreditation(state);
        break;
      case "amount":
        root.innerHTML = stageAmount(state);
        wireAmount(state);
        break;
      case "terms":
        root.innerHTML = stageTerms(state);
        wireTerms(state);
        break;
      case "signature":
        root.innerHTML = stageSignature(state);
        wireSignature(state);
        break;
      case "fund":
        root.innerHTML = stageFund(state);
        wireFund(state);
        break;
    }
    wireStageNav(state);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setStage(state, nextIdx) {
    state.stage = Math.max(0, Math.min(STAGE_DEFS.length - 1, nextIdx));
    state.maxReached = Math.max(state.maxReached, state.stage);
    renderStepper(state);
    renderStage(state);
  }

  function canContinue(state) {
    switch (STAGE_DEFS[state.stage].id) {
      case "accreditation":
        return !!state.accreditation;
      case "amount":
        return (
          state.amount >= state.raise.minCheck &&
          state.amount <= state.raise.raising - state.raise.committed
        );
      case "terms":
        return true;
      case "signature":
        return state.signature.trim().length >= 3;
      case "fund":
        return true;
      default:
        return false;
    }
  }

  // ---------------------------------------------------------------------------
  // Stage 1 — Accreditation
  // ---------------------------------------------------------------------------

  function stageAccreditation(state) {
    const def = STAGE_DEFS[state.stage];
    const cards = ACCREDITATION_OPTIONS.map((opt) => {
      const selected = state.accreditation === opt.id;
      return `
        <div class="option-card ${opt.mono ? "option-card--mono" : ""} ${selected ? "is-selected" : ""}" data-option="${opt.id}">
          <span class="option-card__radio"></span>
          <div>
            <div class="option-card__title">${opt.title}</div>
            <div class="option-card__desc">${opt.desc}</div>
          </div>
          <span></span>
        </div>
      `;
    }).join("");
    return `
      <div class="commit-stage">
        <span class="eyebrow commit-stage__eyebrow">${def.eyebrow}</span>
        <h2>${def.label}</h2>
        <p class="commit-stage__lede">Accredited investor verification is required before you can commit. Pick the path that fits how you've handled this before.</p>
        <div class="option-cards">${cards}</div>
        ${stageNav(state)}
      </div>
    `;
  }

  function wireAccreditation(state) {
    document.querySelectorAll(".option-card[data-option]").forEach((el) => {
      el.addEventListener("click", () => {
        state.accreditation = el.dataset.option;
        document.querySelectorAll(".option-card[data-option]").forEach((other) => {
          other.classList.toggle("is-selected", other.dataset.option === state.accreditation);
        });
        refreshNavState(state);
      });
    });
  }

  // ---------------------------------------------------------------------------
  // Stage 2 — Amount
  // ---------------------------------------------------------------------------

  function stageAmount(state) {
    const def = STAGE_DEFS[state.stage];
    const remaining = state.raise.raising - state.raise.committed;
    return `
      <div class="commit-stage">
        <span class="eyebrow commit-stage__eyebrow">${def.eyebrow}</span>
        <h2>${def.label}</h2>
        <p class="commit-stage__lede">Set the amount you're allocating to ${state.raise.name}. Minimum check applies; the maximum is the remaining allocation.</p>

        <div class="commit-amount">
          <input
            type="text"
            class="commit-amount__input"
            id="amount-input"
            value="${formatAmountInput(state.amount)}"
            inputmode="numeric"
            autocomplete="off"
            spellcheck="false"
          />
          <div class="commit-amount__hint" id="amount-hint">
            Minimum check: ${window.SUEDE_FORMAT.full(state.raise.minCheck)} · Maximum: remaining ${window.SUEDE_FORMAT.full(remaining)} available
          </div>
        </div>

        <div class="calc-strip" id="calc-strip">
          ${renderCalcStrip(state)}
        </div>

        ${stageNav(state)}
      </div>
    `;
  }

  function renderCalcStrip(state) {
    const pctOfRaise = (state.amount / state.raise.raising) * 100;
    const units = Math.floor(state.amount / 1000);
    const proRata = (state.amount / (state.raise.committed + state.amount)) * 100;
    return `
      <div>
        <div class="calc-strip__label">% of raise</div>
        <div class="calc-strip__value">${pctOfRaise.toFixed(2)}%</div>
      </div>
      <div>
        <div class="calc-strip__label">Equivalent units</div>
        <div class="calc-strip__value">${units.toLocaleString()}</div>
      </div>
      <div>
        <div class="calc-strip__label">Pro-rata at close</div>
        <div class="calc-strip__value">${proRata.toFixed(2)}%</div>
      </div>
    `;
  }

  function wireAmount(state) {
    const input = document.getElementById("amount-input");
    const hint = document.getElementById("amount-hint");
    const calcEl = document.getElementById("calc-strip");
    const remaining = state.raise.raising - state.raise.committed;

    input.addEventListener("input", () => {
      const raw = input.value.replace(/[^\d]/g, "");
      const parsed = raw ? Number(raw) : 0;
      state.amount = parsed;
      // Reformat preserving caret loosely
      input.value = formatAmountInput(parsed);
      calcEl.innerHTML = renderCalcStrip(state);
      const out = parsed < state.raise.minCheck || parsed > remaining;
      hint.style.color = out ? "var(--sienna)" : "var(--muted)";
      refreshNavState(state);
    });

    input.addEventListener("focus", () => input.select());
  }

  function formatAmountInput(n) {
    if (!n) return "$0";
    return "$" + Number(n).toLocaleString();
  }

  // ---------------------------------------------------------------------------
  // Stage 3 — Terms
  // ---------------------------------------------------------------------------

  function stageTerms(state) {
    const def = STAGE_DEFS[state.stage];
    const rows = state.raise.terms
      .map((t) => `<tr><th>${t.k}</th><td>${t.v}</td></tr>`)
      .join("");
    return `
      <div class="commit-stage">
        <span class="eyebrow commit-stage__eyebrow">${def.eyebrow}</span>
        <h2>${def.label}</h2>
        <p class="commit-stage__lede">These are the material terms of your subscription. The full subscription agreement is below — you can expand and scroll through it.</p>

        <table class="terms-review-table">
          <tbody>${rows}</tbody>
        </table>

        <details class="disclosure">
          <summary>Full subscription agreement</summary>
          <div class="disclosure__body">
            ${legalBoilerplate(state.raise)}
          </div>
        </details>

        ${stageNav(state)}
      </div>
    `;
  }

  function wireTerms(_state) {
    // No live wiring beyond stage nav
  }

  function legalBoilerplate(raise) {
    return `
      <p><strong>1. Subscription.</strong> The undersigned (the "Subscriber") hereby irrevocably subscribes for the securities of ${raise.name} (the "Company") described in the offering materials, in the amount set forth on the cover page of this Subscription Agreement, and agrees to be bound by all the terms and conditions hereof and of the Operating Agreement, Private Placement Memorandum, and any related transaction documents (collectively, the "Offering Documents").</p>
      <p><strong>2. Representations and Warranties of the Subscriber.</strong> The Subscriber represents and warrants to the Company that: (a) the Subscriber is an "accredited investor" within the meaning of Rule 501(a) of Regulation D under the Securities Act of 1933, as amended (the "Securities Act"); (b) the Subscriber has such knowledge and experience in financial and business matters that the Subscriber is capable of evaluating the merits and risks of the investment in the securities and of making an informed investment decision; (c) the Subscriber has had access to all information that the Subscriber considers necessary or appropriate for deciding whether to purchase the securities; (d) the securities are being acquired for the Subscriber's own account, for investment purposes only, and not with a view to or for resale or distribution thereof.</p>
      <p><strong>3. Restrictions on Transfer.</strong> The Subscriber acknowledges that the securities have not been registered under the Securities Act or under any state securities laws and may not be sold, transferred, pledged, hypothecated, or otherwise disposed of unless subsequently registered under the Securities Act and applicable state securities laws or pursuant to an available exemption from such registration requirements. The Subscriber further acknowledges that any transfer is subject to the provisions of the Operating Agreement, including any rights of first refusal, tag-along, drag-along, and consent rights of the Company and other holders.</p>
      <p><strong>4. Risk of Loss.</strong> The Subscriber understands that an investment in the Company involves significant risks, including the risks described in the "Risk Factors" section of the offering materials. The Subscriber is able to bear the economic risk of the investment, including the total loss thereof, for an indefinite period of time. There is no public market for the securities and none is expected to develop.</p>
      <p><strong>5. Confidentiality.</strong> The Subscriber agrees to maintain in confidence the offering materials, this Subscription Agreement, and all information provided to the Subscriber by or on behalf of the Company in connection with the offering, and not to disclose any such information to any third party except as required by law or with the prior written consent of the Company.</p>
      <p><strong>6. Indemnification.</strong> The Subscriber agrees to indemnify and hold harmless the Company, its officers, directors, managers, members, affiliates, and agents from and against any and all losses, claims, damages, liabilities, and expenses (including reasonable attorneys' fees) arising out of or based upon any false representation or warranty or breach or failure by the Subscriber to comply with any covenant or agreement made by the Subscriber herein or in any other document furnished to the Company in connection with this transaction.</p>
      <p><strong>7. Governing Law.</strong> This Subscription Agreement shall be governed by and construed in accordance with the laws of the State of Delaware, without giving effect to its conflict of laws principles. Each party submits to the exclusive jurisdiction of the state and federal courts located in the State of Delaware for any action arising out of or relating to this Agreement.</p>
      <p><strong>8. Electronic Signature.</strong> The parties consent to the execution and delivery of this Subscription Agreement by electronic signature, which shall have the same force and effect as an original ink signature. The parties acknowledge that this Subscription Agreement may be retained in electronic form and that an electronic record shall be admissible in any proceeding to enforce the terms hereof.</p>
      <p><strong>9. Entire Agreement.</strong> This Subscription Agreement, together with the Offering Documents, constitutes the entire agreement between the parties with respect to the subject matter hereof and supersedes all prior negotiations, understandings, and agreements, whether written or oral.</p>
    `;
  }

  // ---------------------------------------------------------------------------
  // Stage 4 — Signature
  // ---------------------------------------------------------------------------

  function stageSignature(state) {
    const def = STAGE_DEFS[state.stage];
    return `
      <div class="commit-stage">
        <span class="eyebrow commit-stage__eyebrow">${def.eyebrow}</span>
        <h2>${def.label}</h2>
        <p class="commit-stage__lede">Type your full legal name below. By signing, you accept the subscription terms reviewed in the prior step.</p>

        <div class="signature-pad">
          <input
            type="text"
            class="signature-field"
            id="signature-input"
            placeholder="Your full legal name"
            autocomplete="off"
            spellcheck="false"
            value="${escapeAttr(state.signature)}"
          />
          <div class="signature-pad__caption">Type your full legal name. This counts as your signature for this demo.</div>
        </div>

        <div class="sig-meta">
          <div class="sig-meta__item">
            <div class="sig-meta__label">Signed at</div>
            <div class="sig-meta__value" id="sig-time">${state.signedAt ? formatTimestamp(state.signedAt) : "—"}</div>
          </div>
          <div class="sig-meta__item">
            <div class="sig-meta__label">Document hash</div>
            <div class="sig-meta__value">${state.docHash}</div>
          </div>
        </div>

        ${stageNav(state)}
      </div>
    `;
  }

  function wireSignature(state) {
    const input = document.getElementById("signature-input");
    const timeEl = document.getElementById("sig-time");
    input.addEventListener("input", () => {
      state.signature = input.value;
      if (state.signature.trim().length >= 3 && !state.signedAt) {
        state.signedAt = Date.now();
      }
      if (state.signature.trim().length < 3) {
        state.signedAt = null;
      }
      timeEl.textContent = state.signedAt ? formatTimestamp(state.signedAt) : "—";
      refreshNavState(state);
    });
    input.focus();
  }

  function formatTimestamp(ms) {
    const d = new Date(ms);
    return d.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  // ---------------------------------------------------------------------------
  // Stage 5 — Fund
  // ---------------------------------------------------------------------------

  function stageFund(state) {
    const def = STAGE_DEFS[state.stage];
    return `
      <div class="commit-stage" style="max-width:none;">
        <span class="eyebrow commit-stage__eyebrow">${def.eyebrow}</span>
        <h2>${def.label}</h2>
        <p class="commit-stage__lede">Send ${window.SUEDE_FORMAT.full(state.amount)} to the escrow address below. Funds are held in escrow until close on ${state.raise.closeDate}.</p>

        <div class="fund-tabs" id="fund-tabs">
          <button class="fund-tab ${state.fundMethod === "usdc" ? "is-active" : ""}" data-fund="usdc">USDC</button>
          <button class="fund-tab ${state.fundMethod === "wire" ? "is-active" : ""}" data-fund="wire">Wire (USD)</button>
          <button class="fund-tab fund-tab--mono ${state.fundMethod === "x402" ? "is-active" : ""}" data-fund="x402">Agent settlement (x402)</button>
        </div>

        <div id="fund-config-root">
          ${renderFundConfig(state)}
        </div>

        ${(state.fundMethod === "usdc" || state.fundMethod === "x402") ? renderVizFrame(state) : ""}

        ${stageNav(state, true)}
      </div>
    `;
  }

  function renderFundConfig(state) {
    if (state.fundMethod === "usdc") {
      return `
        <div class="fund-config">
          <div class="fund-config__row">
            <span class="fund-config__label">Escrow address</span>
            <span class="fund-config__value">${escrowAddress(state.raise.slug)}</span>
            <button class="fund-config__action" data-copy="${escrowAddress(state.raise.slug)}">Copy</button>
          </div>
          <div class="fund-config__row">
            <span class="fund-config__label">Network</span>
            <span class="fund-config__value">
              <select class="network-select" id="network-select">
                <option value="base" ${state.network === "base" ? "selected" : ""}>Base</option>
                <option value="optimism" ${state.network === "optimism" ? "selected" : ""}>Optimism</option>
                <option value="arbitrum" ${state.network === "arbitrum" ? "selected" : ""}>Arbitrum</option>
                <option value="ethereum" ${state.network === "ethereum" ? "selected" : ""}>Ethereum</option>
              </select>
            </span>
            <span></span>
          </div>
          <div class="fund-config__row">
            <span class="fund-config__label">Amount to send</span>
            <span class="fund-config__value">${window.SUEDE_FORMAT.full(state.amount)}</span>
            <span></span>
          </div>
          <div class="fund-config__row">
            <span class="fund-config__label">Asset</span>
            <span class="fund-config__value">USDC</span>
            <span></span>
          </div>
        </div>
      `;
    }
    if (state.fundMethod === "wire") {
      return `
        <div class="fund-config">
          <div class="fund-config__row">
            <span class="fund-config__label">Beneficiary</span>
            <span class="fund-config__value">Suede Escrow Services LLC</span>
            <span></span>
          </div>
          <div class="fund-config__row">
            <span class="fund-config__label">Bank name</span>
            <span class="fund-config__value">Anchor Trust Company, N.A.</span>
            <span></span>
          </div>
          <div class="fund-config__row">
            <span class="fund-config__label">Routing (ABA)</span>
            <span class="fund-config__value">021000089</span>
            <button class="fund-config__action" data-copy="021000089">Copy</button>
          </div>
          <div class="fund-config__row">
            <span class="fund-config__label">Account</span>
            <span class="fund-config__value">${wireAccount(state.raise.slug)}</span>
            <button class="fund-config__action" data-copy="${wireAccount(state.raise.slug)}">Copy</button>
          </div>
          <div class="fund-config__row">
            <span class="fund-config__label">Reference code</span>
            <span class="fund-config__value">${state.commitId.toUpperCase()}</span>
            <button class="fund-config__action" data-copy="${state.commitId.toUpperCase()}">Copy</button>
          </div>
          <div class="fund-config__row">
            <span class="fund-config__label">Amount</span>
            <span class="fund-config__value">${window.SUEDE_FORMAT.full(state.amount)} USD</span>
            <span></span>
          </div>
        </div>
      `;
    }
    // x402
    return `
      <div class="fund-config">
        <div class="fund-config__row">
          <span class="fund-config__label">x402 endpoint</span>
          <span class="fund-config__value">https://mcp.suede.finance/x402/commit/${state.raise.slug}</span>
          <button class="fund-config__action" data-copy="https://mcp.suede.finance/x402/commit/${state.raise.slug}">Copy</button>
        </div>
        <div class="fund-config__row" style="grid-template-columns:160px 1fr;align-items:start;">
          <span class="fund-config__label" style="padding-top:6px;">Payload</span>
          <pre style="font-family:var(--font-mono);font-size:0.8rem;color:var(--ink);background:var(--bg-deep);padding:10px 12px;border-radius:var(--radius);margin:0;white-space:pre-wrap;line-height:1.55;">{
  "raise": "${state.raise.slug}",
  "amount_usd": ${state.amount},
  "asset": "USDC",
  "network": "${state.network}",
  "commit_id": "${state.commitId}",
  "settlement": "x402"
}</pre>
        </div>
        <div class="fund-config__row">
          <span class="fund-config__label">Action</span>
          <span class="fund-config__value">Trigger agent payment via 402 Payment Required</span>
          <button class="fund-config__action">Trigger</button>
        </div>
      </div>
    `;
  }

  function renderVizFrame(state) {
    return `
      <div class="viz-frame">
        <div class="viz-frame__heading">
          <span class="viz-frame__title">Capital flow — ${state.raise.name}</span>
          <span class="viz-frame__live">
            <span class="viz-frame__live-dot"></span>
            Live
          </span>
        </div>
        <svg id="capital-flow" role="img" aria-label="Capital flow visualization"></svg>
        <div class="viz-legend">
          <div class="viz-legend__item">
            <span class="viz-legend__swatch" style="background:#8B4A24;"></span>
            Other commitments
          </div>
          <div class="viz-legend__item">
            <span class="viz-legend__swatch" style="background:#1E4742;"></span>
            Your commitment
          </div>
          <div class="viz-legend__item">
            <span class="viz-legend__swatch" style="background:#1E4742;border:1px solid #5C9C82;"></span>
            Capital → equity at close
          </div>
        </div>
      </div>
    `;
  }

  function wireFund(state) {
    // Tabs
    document.querySelectorAll("#fund-tabs .fund-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        const choice = btn.dataset.fund;
        if (choice === state.fundMethod) return;
        state.fundMethod = choice;
        // Tear down viz before reflow
        if (vizController) {
          vizController.destroy();
          vizController = null;
        }
        renderStage(state);
      });
    });

    // Network select
    const netSel = document.getElementById("network-select");
    if (netSel) {
      netSel.addEventListener("change", () => {
        state.network = netSel.value;
      });
    }

    // Copy buttons (visual only — write to clipboard if available)
    document.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const text = btn.getAttribute("data-copy");
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text).catch(() => {});
        }
        const original = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => {
          btn.textContent = original;
        }, 1400);
      });
    });

    // Mount viz if applicable
    const svgEl = document.getElementById("capital-flow");
    if (svgEl && window.CapitalFlowViz) {
      // Defer to next frame so SVG width is settled
      requestAnimationFrame(() => {
        if (vizController) vizController.destroy();
        vizController = window.CapitalFlowViz.mount(svgEl, {
          committedStart: state.raise.committed,
          userCommitment: state.amount,
          dealName: state.raise.name
        });
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Stage nav (Back / Continue or Confirm)
  // ---------------------------------------------------------------------------

  function stageNav(state, isFinal) {
    const lastIdx = STAGE_DEFS.length - 1;
    const isLast = isFinal || state.stage === lastIdx;
    const canGo = canContinue(state);
    const primary = isLast
      ? `<button class="btn btn-primary btn-lg" id="confirm-btn" ${canGo ? "" : "disabled"}>Confirm commitment</button>`
      : `<button class="btn btn-primary" id="continue-btn" ${canGo ? "" : "disabled"}>Continue &rarr;</button>`;
    const back =
      state.stage === 0
        ? `<a class="btn btn-secondary" href="/raises/${state.raise.slug}/index.html">Cancel</a>`
        : `<button class="btn btn-secondary" id="back-btn">Back</button>`;
    return `
      <div class="stage-nav">
        ${back}
        ${primary}
      </div>
    `;
  }

  function wireStageNav(state) {
    const back = document.getElementById("back-btn");
    if (back) {
      back.addEventListener("click", () => setStage(state, state.stage - 1));
    }
    const cont = document.getElementById("continue-btn");
    if (cont) {
      cont.addEventListener("click", () => {
        if (!canContinue(state)) return;
        setStage(state, state.stage + 1);
      });
    }
    const confirm = document.getElementById("confirm-btn");
    if (confirm) {
      confirm.addEventListener("click", () => {
        if (!canContinue(state)) return;
        state.confirmed = true;
        renderStepper(state);
        renderSuccess(state);
      });
    }
  }

  function refreshNavState(state) {
    const canGo = canContinue(state);
    const btn = document.getElementById("continue-btn") || document.getElementById("confirm-btn");
    if (btn) {
      if (canGo) btn.removeAttribute("disabled");
      else btn.setAttribute("disabled", "");
    }
  }

  // ---------------------------------------------------------------------------
  // Success state
  // ---------------------------------------------------------------------------

  function renderSuccess(state) {
    const root = document.getElementById("stage-root");
    if (!root) return;
    // Keep the viz one final time, ticking quietly. Mount after render.
    root.innerHTML = `
      <div class="commit-success">
        <div class="commit-success__icon" aria-hidden="true">&#10003;</div>
        <h2>Commitment recorded</h2>
        <p>Your commitment of <strong style="color:var(--umber-deep);">${window.SUEDE_FORMAT.full(state.amount)}</strong> to ${state.raise.name} has been recorded. You'll receive a close notification on ${state.raise.closeDate}.</p>
        <div class="commit-success__id">Commit ID: ${state.commitId}</div>
        <div style="margin-top:32px;">
          <a href="/raises/${state.raise.slug}/index.html" style="color:var(--muted);font-size:0.92rem;">Return to deal page &rarr;</a>
        </div>
      </div>

      <div class="viz-frame" style="margin-top:48px;max-width:880px;margin-left:auto;margin-right:auto;">
        <div class="viz-frame__heading">
          <span class="viz-frame__title">Your commitment is in motion</span>
          <span class="viz-frame__live">
            <span class="viz-frame__live-dot"></span>
            Settling
          </span>
        </div>
        <svg id="capital-flow" role="img" aria-label="Capital flow visualization"></svg>
      </div>
    `;
    const svgEl = document.getElementById("capital-flow");
    if (svgEl && window.CapitalFlowViz) {
      requestAnimationFrame(() => {
        if (vizController) vizController.destroy();
        vizController = window.CapitalFlowViz.mount(svgEl, {
          committedStart: state.raise.committed + state.amount,
          userCommitment: state.amount,
          dealName: state.raise.name
        });
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Utilities
  // ---------------------------------------------------------------------------

  function escapeAttr(s) {
    return String(s).replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function generateDocHash(seed) {
    // Deterministic-ish fake SHA — based on seed + random component for variety
    const chars = "0123456789abcdef";
    let out = "0x";
    let s = (seed || "x").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    for (let i = 0; i < 40; i++) {
      s = (s * 9301 + 49297 + i * 7) % 233280;
      out += chars[s % 16];
    }
    return out;
  }

  function generateCommitId() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "C-";
    for (let i = 0; i < 10; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
      if (i === 4) out += "-";
    }
    return out;
  }

  function escrowAddress(slug) {
    // Deterministic-ish fake EVM address
    const chars = "0123456789abcdef";
    let out = "0x";
    let s = slug.split("").reduce((a, c) => a + c.charCodeAt(0), 17);
    for (let i = 0; i < 40; i++) {
      s = (s * 1103515245 + 12345 + i * 31) % 2147483648;
      out += chars[s % 16];
    }
    // Checksum-style mixed case
    return out
      .split("")
      .map((c, i) => (i > 1 && /[a-f]/.test(c) && i % 3 === 0 ? c.toUpperCase() : c))
      .join("");
  }

  function wireAccount(slug) {
    // 10-digit deterministic-ish account number
    let s = slug.split("").reduce((a, c) => a + c.charCodeAt(0), 991);
    let out = "";
    for (let i = 0; i < 10; i++) {
      s = (s * 48271) % 2147483647;
      out += String(s % 10);
    }
    return out;
  }
})();
