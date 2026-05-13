/**
 * Suede Finance — capital flow visualization.
 * SVG + requestAnimationFrame. No external deps.
 *
 * Particles flow left-to-right through four stages:
 *   Committed -> Escrow -> Close -> Issued
 *
 * - Generic particles: alternating umber / sienna circles at low opacity.
 * - User particles: deep teal, slightly larger, with a thin verdigris ring.
 * - At Escrow: particles oscillate in a soft reservoir; counter ticks up.
 * - At Close: particles consolidate briefly then change color to teal.
 * - At Issued: particles split into two streams (Treasury / Cap table).
 *
 * Restraint: ~one new particle every 600ms, ~30 max in flight.
 *
 * API:
 *   const ctrl = window.CapitalFlowViz.mount(svgEl, {
 *     committedStart: 5240000,
 *     userCommitment: 100000,
 *     dealName: "Cypress & Vine"
 *   });
 *   ctrl.destroy();
 */

(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";

  // Palette tuned to commit-page styles
  const COLORS = {
    rail: "rgba(28,22,18,0.10)",
    railSoft: "rgba(28,22,18,0.05)",
    umber: "#3F2715",
    sienna: "#8B4A24",
    teal: "#1E4742",
    tealSoft: "#2F6962",
    verdigris: "#5C9C82",
    label: "#6F6557",
    counter: "#2A1A0E"
  };

  // Stage X anchors are computed as fractions of the SVG width.
  const STAGE_FRACTIONS = {
    committed: 0.07,
    escrow: 0.32,
    close: 0.56,
    issued: 0.78
  };

  const HEIGHT = 320;
  const CENTER_Y = 150;

  const SPAWN_INTERVAL_MS = 600;
  const MAX_PARTICLES = 30;
  const RESERVOIR_RADIUS = 38;
  const RESERVOIR_CAPACITY = 8; // pooled particles before release
  const RESERVOIR_HOLD_MIN_MS = 1100;
  const RESERVOIR_HOLD_MAX_MS = 1900;
  const CLOSE_HOLD_MS = 500;

  // Easings
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  /**
   * Mount the capital flow viz inside an SVG element.
   */
  function mount(svgEl, opts) {
    opts = opts || {};
    const committedStart = typeof opts.committedStart === "number" ? opts.committedStart : 0;
    const userCommitment = typeof opts.userCommitment === "number" ? opts.userCommitment : 0;

    // Establish viewBox / coordinate system from the rendered width.
    let width = svgEl.clientWidth || svgEl.parentElement?.clientWidth || 720;
    svgEl.setAttribute("viewBox", `0 0 ${width} ${HEIGHT}`);
    svgEl.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svgEl.innerHTML = "";

    const layers = buildStaticLayers(svgEl, width);

    // Respect prefers-reduced-motion — render the still-frame structure with the counter
    // at its starting value, but skip the particle animation loop.
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      renderCounter(layers.counterText, committedStart);
      return { destroy() {} };
    }

    const state = {
      svgEl,
      width,
      particles: [],
      reservoir: [], // particle refs currently pooled
      lastSpawn: 0,
      userSpawnedCount: 0,
      userSpawnTotal: 5, // 5 user particles total
      counter: committedStart,
      counterTarget: committedStart,
      // Counter climbs by a fraction of userCommitment as user particles pool.
      // For visual effect: distribute userCommitment + a small drift across spawns.
      committedStart,
      userCommitment,
      destroyed: false,
      rafId: 0,
      lastFrameTs: 0,
      genericPaletteToggle: false,
      layers
    };

    // Initial counter render
    renderCounter(layers.counterText, state.counter);

    // Handle resize: recompute width and reposition static elements.
    const onResize = () => {
      const w = svgEl.clientWidth || svgEl.parentElement?.clientWidth || width;
      if (Math.abs(w - state.width) < 4) return;
      state.width = w;
      svgEl.setAttribute("viewBox", `0 0 ${w} ${HEIGHT}`);
      repositionStatic(layers, w);
    };
    window.addEventListener("resize", onResize);

    // Animation loop
    function tick(ts) {
      if (state.destroyed) return;
      if (!state.lastFrameTs) state.lastFrameTs = ts;
      const dt = Math.min(64, ts - state.lastFrameTs);
      state.lastFrameTs = ts;

      // Spawn cadence
      if (ts - state.lastSpawn >= SPAWN_INTERVAL_MS && state.particles.length < MAX_PARTICLES) {
        spawnParticle(state);
        state.lastSpawn = ts;
      }

      // Update + render each particle
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        updateParticle(p, dt, ts, state);
        if (p.removed) {
          if (p.node && p.node.parentNode) p.node.parentNode.removeChild(p.node);
          if (p.ring && p.ring.parentNode) p.ring.parentNode.removeChild(p.ring);
          state.particles.splice(i, 1);
          const ri = state.reservoir.indexOf(p);
          if (ri !== -1) state.reservoir.splice(ri, 1);
        }
      }

      // Counter smoothing
      if (state.counter !== state.counterTarget) {
        const diff = state.counterTarget - state.counter;
        const step = Math.sign(diff) * Math.max(1, Math.abs(diff) * 0.06);
        state.counter += step;
        if (Math.abs(state.counterTarget - state.counter) < 1) state.counter = state.counterTarget;
        renderCounter(layers.counterText, state.counter);
      }

      state.rafId = requestAnimationFrame(tick);
    }
    state.rafId = requestAnimationFrame(tick);

    return {
      destroy() {
        state.destroyed = true;
        cancelAnimationFrame(state.rafId);
        window.removeEventListener("resize", onResize);
      }
    };
  }

  // ---------------------------------------------------------------------------
  // Static structure: rail, stages, labels, reservoir outline, counter, splits
  // ---------------------------------------------------------------------------

  function buildStaticLayers(svgEl, width) {
    const stageX = (frac) => width * frac;

    const xCommitted = stageX(STAGE_FRACTIONS.committed);
    const xEscrow = stageX(STAGE_FRACTIONS.escrow);
    const xClose = stageX(STAGE_FRACTIONS.close);
    const xIssued = stageX(STAGE_FRACTIONS.issued);

    // Soft pathway: a wide low-opacity band rather than literal pipe.
    const pathBand = document.createElementNS(SVG_NS, "path");
    pathBand.setAttribute(
      "d",
      `M ${xCommitted - 20} ${CENTER_Y}
       C ${(xCommitted + xEscrow) / 2} ${CENTER_Y - 16},
         ${(xCommitted + xEscrow) / 2} ${CENTER_Y + 16},
         ${xEscrow} ${CENTER_Y}
       L ${xClose} ${CENTER_Y}
       L ${xIssued} ${CENTER_Y}`
    );
    pathBand.setAttribute("stroke", COLORS.railSoft);
    pathBand.setAttribute("stroke-width", "22");
    pathBand.setAttribute("fill", "none");
    pathBand.setAttribute("stroke-linecap", "round");
    svgEl.appendChild(pathBand);

    // Thin rail
    const rail = document.createElementNS(SVG_NS, "line");
    rail.setAttribute("x1", xCommitted);
    rail.setAttribute("y1", CENTER_Y);
    rail.setAttribute("x2", xIssued);
    rail.setAttribute("y2", CENTER_Y);
    rail.setAttribute("stroke", COLORS.rail);
    rail.setAttribute("stroke-width", "1");
    svgEl.appendChild(rail);

    // Issued split lines: up to cap table, down to treasury.
    // Anchor destination near the right edge so labels never clip at narrow widths.
    const svgWidth = svgEl.clientWidth || svgEl.getBoundingClientRect().width || 800;
    const treasuryX = Math.min(xIssued + 60, svgWidth - 124);
    const treasuryY = CENTER_Y + 56;
    const capTableY = CENTER_Y - 56;
    const splitTreasury = document.createElementNS(SVG_NS, "path");
    splitTreasury.setAttribute(
      "d",
      `M ${xIssued} ${CENTER_Y} Q ${(xIssued + treasuryX) / 2} ${CENTER_Y + 8}, ${treasuryX} ${treasuryY}`
    );
    splitTreasury.setAttribute("stroke", COLORS.rail);
    splitTreasury.setAttribute("stroke-width", "1");
    splitTreasury.setAttribute("fill", "none");
    svgEl.appendChild(splitTreasury);

    const splitCap = document.createElementNS(SVG_NS, "path");
    splitCap.setAttribute(
      "d",
      `M ${xIssued} ${CENTER_Y} Q ${(xIssued + treasuryX) / 2} ${CENTER_Y - 8}, ${treasuryX} ${capTableY}`
    );
    splitCap.setAttribute("stroke", COLORS.rail);
    splitCap.setAttribute("stroke-width", "1");
    splitCap.setAttribute("fill", "none");
    svgEl.appendChild(splitCap);

    // Reservoir outline at escrow
    const reservoirRing = document.createElementNS(SVG_NS, "circle");
    reservoirRing.setAttribute("cx", xEscrow);
    reservoirRing.setAttribute("cy", CENTER_Y);
    reservoirRing.setAttribute("r", RESERVOIR_RADIUS);
    reservoirRing.setAttribute("fill", "none");
    reservoirRing.setAttribute("stroke", COLORS.rail);
    reservoirRing.setAttribute("stroke-dasharray", "3 4");
    reservoirRing.setAttribute("stroke-width", "1");
    svgEl.appendChild(reservoirRing);

    // Counter group above reservoir
    const counterGroup = document.createElementNS(SVG_NS, "g");
    counterGroup.setAttribute("transform", `translate(${xEscrow}, ${CENTER_Y - RESERVOIR_RADIUS - 28})`);
    svgEl.appendChild(counterGroup);

    const counterLabel = document.createElementNS(SVG_NS, "text");
    counterLabel.setAttribute("x", 0);
    counterLabel.setAttribute("y", -12);
    counterLabel.setAttribute("text-anchor", "middle");
    counterLabel.setAttribute("fill", COLORS.label);
    counterLabel.setAttribute(
      "style",
      "font-family: 'Inter Tight', sans-serif; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase;"
    );
    counterLabel.textContent = "Committed to escrow";
    counterGroup.appendChild(counterLabel);

    const counterText = document.createElementNS(SVG_NS, "text");
    counterText.setAttribute("x", 0);
    counterText.setAttribute("y", 8);
    counterText.setAttribute("text-anchor", "middle");
    counterText.setAttribute("fill", COLORS.counter);
    counterText.setAttribute(
      "style",
      "font-family: 'Fraunces', serif; font-size: 22px; font-variant-numeric: tabular-nums; letter-spacing: -0.01em;"
    );
    counterText.textContent = "$0";
    counterGroup.appendChild(counterText);

    // Stage labels under rail
    const stageDefs = [
      { x: xCommitted, label: "Committed" },
      { x: xEscrow, label: "Escrow" },
      { x: xClose, label: "Close" },
      { x: xIssued, label: "Issued" }
    ];
    const stageLabels = stageDefs.map((s) => {
      const t = document.createElementNS(SVG_NS, "text");
      t.setAttribute("x", s.x);
      t.setAttribute("y", CENTER_Y + 70);
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("fill", COLORS.label);
      t.setAttribute(
        "style",
        "font-family: 'Inter Tight', sans-serif; font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; font-weight: 500;"
      );
      t.textContent = s.label;
      svgEl.appendChild(t);

      // Stage tick mark
      const tick = document.createElementNS(SVG_NS, "circle");
      tick.setAttribute("cx", s.x);
      tick.setAttribute("cy", CENTER_Y);
      tick.setAttribute("r", 3);
      tick.setAttribute("fill", COLORS.umber);
      tick.setAttribute("opacity", "0.5");
      svgEl.appendChild(tick);

      return t;
    });

    // Split destination labels at right.
    // At narrow widths the long labels overlap each other and clip the viewport,
    // so abbreviate and tighten the font.
    const isNarrow = svgWidth < 520;
    const labelFontSize = isNarrow ? 9 : 10;
    const labelLetterSpacing = isNarrow ? 0.08 : 0.12;
    const treasuryText = isNarrow ? "Treasury" : "Issuer treasury";
    const capText = isNarrow ? "Cap table" : "Cap table";
    const labelStyle = `font-family: 'Inter Tight', sans-serif; font-size: ${labelFontSize}px; letter-spacing: ${labelLetterSpacing}em; text-transform: uppercase;`;

    const treasuryLabel = document.createElementNS(SVG_NS, "text");
    treasuryLabel.setAttribute("x", treasuryX + 6);
    treasuryLabel.setAttribute("y", treasuryY + 4);
    treasuryLabel.setAttribute("fill", COLORS.label);
    treasuryLabel.setAttribute("style", labelStyle);
    treasuryLabel.textContent = treasuryText;
    svgEl.appendChild(treasuryLabel);

    const capLabel = document.createElementNS(SVG_NS, "text");
    capLabel.setAttribute("x", treasuryX + 6);
    capLabel.setAttribute("y", capTableY + 4);
    capLabel.setAttribute("fill", COLORS.label);
    capLabel.setAttribute("style", labelStyle);
    capLabel.textContent = capText;
    svgEl.appendChild(capLabel);

    // Particle container drawn on top of static
    const particleLayer = document.createElementNS(SVG_NS, "g");
    particleLayer.setAttribute("class", "viz-particles");
    svgEl.appendChild(particleLayer);

    return {
      pathBand,
      rail,
      reservoirRing,
      splitTreasury,
      splitCap,
      counterGroup,
      counterText,
      counterLabel,
      stageLabels,
      treasuryLabel,
      capLabel,
      particleLayer,
      xCommitted,
      xEscrow,
      xClose,
      xIssued,
      treasuryX,
      treasuryY,
      capTableY
    };
  }

  function repositionStatic(layers, width) {
    const xCommitted = width * STAGE_FRACTIONS.committed;
    const xEscrow = width * STAGE_FRACTIONS.escrow;
    const xClose = width * STAGE_FRACTIONS.close;
    const xIssued = width * STAGE_FRACTIONS.issued;
    const treasuryX = Math.min(xIssued + 60, width - 124);
    const treasuryY = CENTER_Y + 56;
    const capTableY = CENTER_Y - 56;

    layers.pathBand.setAttribute(
      "d",
      `M ${xCommitted - 20} ${CENTER_Y}
       C ${(xCommitted + xEscrow) / 2} ${CENTER_Y - 16},
         ${(xCommitted + xEscrow) / 2} ${CENTER_Y + 16},
         ${xEscrow} ${CENTER_Y}
       L ${xClose} ${CENTER_Y}
       L ${xIssued} ${CENTER_Y}`
    );
    layers.rail.setAttribute("x1", xCommitted);
    layers.rail.setAttribute("x2", xIssued);
    layers.reservoirRing.setAttribute("cx", xEscrow);
    layers.splitTreasury.setAttribute(
      "d",
      `M ${xIssued} ${CENTER_Y} Q ${(xIssued + treasuryX) / 2} ${CENTER_Y + 8}, ${treasuryX} ${treasuryY}`
    );
    layers.splitCap.setAttribute(
      "d",
      `M ${xIssued} ${CENTER_Y} Q ${(xIssued + treasuryX) / 2} ${CENTER_Y - 8}, ${treasuryX} ${capTableY}`
    );
    layers.counterGroup.setAttribute("transform", `translate(${xEscrow}, ${CENTER_Y - RESERVOIR_RADIUS - 28})`);
    const xs = [xCommitted, xEscrow, xClose, xIssued];
    layers.stageLabels.forEach((t, i) => t.setAttribute("x", xs[i]));
    layers.treasuryLabel.setAttribute("x", treasuryX + 6);
    layers.capLabel.setAttribute("x", treasuryX + 6);

    layers.xCommitted = xCommitted;
    layers.xEscrow = xEscrow;
    layers.xClose = xClose;
    layers.xIssued = xIssued;
    layers.treasuryX = treasuryX;
    layers.treasuryY = treasuryY;
    layers.capTableY = capTableY;
  }

  // ---------------------------------------------------------------------------
  // Particle lifecycle
  // ---------------------------------------------------------------------------

  function spawnParticle(state) {
    const layers = state.layers;
    const isUser = state.userSpawnedCount < state.userSpawnTotal && Math.random() < 0.32;

    let color, r;
    if (isUser) {
      color = COLORS.teal;
      r = 4.2;
      state.userSpawnedCount += 1;
    } else {
      // Alternate umber / sienna
      color = state.genericPaletteToggle ? COLORS.umber : COLORS.sienna;
      state.genericPaletteToggle = !state.genericPaletteToggle;
      r = 3 + Math.random() * 1.2;
    }

    const node = document.createElementNS(SVG_NS, "circle");
    node.setAttribute("r", r);
    node.setAttribute("fill", color);
    node.setAttribute("opacity", isUser ? "0.95" : "0.7");
    node.setAttribute("cx", layers.xCommitted - 28);
    node.setAttribute("cy", CENTER_Y + (Math.random() - 0.5) * 6);
    layers.particleLayer.appendChild(node);

    let ring = null;
    if (isUser) {
      ring = document.createElementNS(SVG_NS, "circle");
      ring.setAttribute("r", r + 2.5);
      ring.setAttribute("fill", "none");
      ring.setAttribute("stroke", COLORS.verdigris);
      ring.setAttribute("stroke-width", "1");
      ring.setAttribute("opacity", "0.55");
      ring.setAttribute("cx", layers.xCommitted - 28);
      ring.setAttribute("cy", node.getAttribute("cy"));
      layers.particleLayer.appendChild(ring);
    }

    const particle = {
      node,
      ring,
      r,
      isUser,
      color,
      // phases: "to-escrow", "in-reservoir", "to-close", "at-close", "to-issued", "to-destination"
      phase: "to-escrow",
      phaseStart: performance.now(),
      phaseDuration: 2400 + Math.random() * 600,
      fromX: layers.xCommitted - 28,
      fromY: parseFloat(node.getAttribute("cy")),
      toX: layers.xEscrow,
      toY: CENTER_Y,
      reservoirAngle: Math.random() * Math.PI * 2,
      reservoirHold: RESERVOIR_HOLD_MIN_MS + Math.random() * (RESERVOIR_HOLD_MAX_MS - RESERVOIR_HOLD_MIN_MS),
      pooledAt: 0,
      destinationIsTreasury: Math.random() < 0.5,
      removed: false
    };

    state.particles.push(particle);
  }

  function updateParticle(p, dt, ts, state) {
    const layers = state.layers;
    const elapsed = ts - p.phaseStart;

    switch (p.phase) {
      case "to-escrow": {
        // If reservoir is at capacity, slow last leg slightly — but mostly just travel.
        const t = Math.min(1, elapsed / p.phaseDuration);
        const e = easeInOut(t);
        const x = lerp(p.fromX, p.toX, e);
        // Soft curve: lift then fall to center y
        const arc = Math.sin(t * Math.PI) * 12 * (p.isUser ? -1 : 1) * 0.6;
        const y = lerp(p.fromY, p.toY, e) + arc;
        setXY(p, x, y);
        if (t >= 1) {
          enterReservoir(p, ts, state);
        }
        break;
      }
      case "in-reservoir": {
        // Gentle orbit inside reservoir
        const speed = 0.0012; // rad / ms
        p.reservoirAngle += speed * dt;
        const wobble = 4 + Math.sin(ts * 0.002 + p.reservoirAngle) * 2;
        const radius = RESERVOIR_RADIUS * 0.55 + wobble;
        const x = layers.xEscrow + Math.cos(p.reservoirAngle) * radius;
        const y = CENTER_Y + Math.sin(p.reservoirAngle) * radius * 0.7;
        setXY(p, x, y);
        // Release after hold OR when reservoir is overcrowded and this is oldest.
        const overcrowded = state.reservoir.length > RESERVOIR_CAPACITY;
        const aged = ts - p.pooledAt > p.reservoirHold;
        if (aged || (overcrowded && state.reservoir[0] === p)) {
          releaseFromReservoir(p, ts, state);
        }
        break;
      }
      case "to-close": {
        const t = Math.min(1, elapsed / p.phaseDuration);
        const e = easeInOut(t);
        const x = lerp(p.fromX, p.toX, e);
        const y = lerp(p.fromY, p.toY, e);
        setXY(p, x, y);
        if (t >= 1) {
          // Arrived at Close — consolidate briefly, transform color to teal.
          p.phase = "at-close";
          p.phaseStart = ts;
          p.phaseDuration = CLOSE_HOLD_MS;
          // Transition color to teal (equity transformation)
          p.node.setAttribute("fill", COLORS.teal);
          if (p.isUser) {
            // User particles already teal — pulse the ring instead
          }
        }
        break;
      }
      case "at-close": {
        const t = Math.min(1, elapsed / p.phaseDuration);
        // Tiny pulse
        const scale = 1 + Math.sin(t * Math.PI) * 0.25;
        p.node.setAttribute("r", p.r * scale);
        if (p.ring) p.ring.setAttribute("r", (p.r + 2.5) * scale);
        if (t >= 1) {
          // Begin journey to Issued
          p.phase = "to-issued";
          p.phaseStart = ts;
          p.phaseDuration = 1400 + Math.random() * 400;
          p.fromX = layers.xClose;
          p.fromY = CENTER_Y;
          p.toX = layers.xIssued;
          p.toY = CENTER_Y;
          p.node.setAttribute("r", p.r);
          if (p.ring) p.ring.setAttribute("r", p.r + 2.5);
        }
        break;
      }
      case "to-issued": {
        const t = Math.min(1, elapsed / p.phaseDuration);
        const e = easeInOut(t);
        const x = lerp(p.fromX, p.toX, e);
        const y = lerp(p.fromY, p.toY, e);
        setXY(p, x, y);
        if (t >= 1) {
          // Split toward treasury or cap table
          p.phase = "to-destination";
          p.phaseStart = ts;
          p.phaseDuration = 1300 + Math.random() * 400;
          p.fromX = layers.xIssued;
          p.fromY = CENTER_Y;
          p.toX = layers.treasuryX + 30;
          p.toY = p.destinationIsTreasury ? layers.treasuryY : layers.capTableY;
        }
        break;
      }
      case "to-destination": {
        const t = Math.min(1, elapsed / p.phaseDuration);
        const e = easeInOut(t);
        // Quadratic curve toward destination
        const x = lerp(p.fromX, p.toX, e);
        const ctrlY = (p.fromY + p.toY) / 2 + (p.toY < CENTER_Y ? -10 : 10);
        const y = quadBezier(p.fromY, ctrlY, p.toY, e);
        setXY(p, x, y);
        // Fade as it leaves
        const fade = 1 - t;
        p.node.setAttribute("opacity", String((p.isUser ? 0.95 : 0.7) * fade));
        if (p.ring) p.ring.setAttribute("opacity", String(0.55 * fade));
        if (t >= 1) p.removed = true;
        break;
      }
    }
  }

  function enterReservoir(p, ts, state) {
    p.phase = "in-reservoir";
    p.pooledAt = ts;
    p.phaseStart = ts;
    state.reservoir.push(p);

    // Counter bumps when a particle pools.
    // Generic particles each contribute a small slice of "drift" up from start.
    // User particles each contribute userCommitment / userSpawnTotal.
    if (p.isUser && state.userCommitment > 0) {
      state.counterTarget += state.userCommitment / state.userSpawnTotal;
    } else {
      // Tiny drift — a few thousand per particle
      const drift = 1500 + Math.random() * 3500;
      state.counterTarget += drift;
    }
  }

  function releaseFromReservoir(p, ts, state) {
    const idx = state.reservoir.indexOf(p);
    if (idx !== -1) state.reservoir.splice(idx, 1);
    p.phase = "to-close";
    p.phaseStart = ts;
    p.phaseDuration = 1700 + Math.random() * 500;
    p.fromX = parseFloat(p.node.getAttribute("cx"));
    p.fromY = parseFloat(p.node.getAttribute("cy"));
    p.toX = state.layers.xClose;
    p.toY = CENTER_Y;
  }

  function setXY(p, x, y) {
    p.node.setAttribute("cx", x);
    p.node.setAttribute("cy", y);
    if (p.ring) {
      p.ring.setAttribute("cx", x);
      p.ring.setAttribute("cy", y);
    }
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function quadBezier(p0, p1, p2, t) {
    const u = 1 - t;
    return u * u * p0 + 2 * u * t * p1 + t * t * p2;
  }

  function renderCounter(textNode, value) {
    textNode.textContent = formatShortCurrency(value);
  }

  function formatShortCurrency(n) {
    if (n >= 1_000_000) {
      const v = n / 1_000_000;
      return "$" + (v >= 10 ? v.toFixed(2) : v.toFixed(2)) + "M";
    }
    if (n >= 1_000) return "$" + Math.round(n / 1_000).toLocaleString() + "K";
    return "$" + Math.round(n).toLocaleString();
  }

  window.CapitalFlowViz = { mount };
})();
