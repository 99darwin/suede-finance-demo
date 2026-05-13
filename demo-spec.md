# Suede Finance — Clickable Demo Spec v0.1

## 0. Meta

**Purpose:** Issuer-facing clickable demo. Static HTML, free-roam navigation, no backend. Communicates the platform's positioning, deal quality, and end-to-end commit flow to prospective issuers (real estate sponsors, institutional operators, regulated crypto infrastructure).

**Primary audience question being answered:** *"If I list my raise here, what does it look like and how does capital actually arrive?"*

**Tone:** Institutional, confident, intentional. Adult money. Agent-native by design, not by decoration.

---

## 1. Visual System

### Palette

- **Background (primary):** warm off-white / pale beige. Think unbleached paper, not stark white.
- **Ink (primary text):** near-black with a slight warm cast. Not pure `#000`.
- **Surface (cards, raised elements):** a half-step warmer than background — paper-on-paper effect.
- **Burnt umber:** deep, used for headlines, key UI structure, footer.
- **Burnt sienna:** mid-tone, used for secondary surfaces, hover states, tag chrome.
- **Deep teal / forest:** the dominant accent. Links, primary CTAs, active states, key data emphasis. Should feel grounded, not vibrant.
- **Verdigris:** extreme-sparse accent. One or two uses per page maximum — a single hero element, an active "live" indicator. Reserved like a punctuation mark. Never used for body links or routine CTAs.

The palette should feel like a leather-bound book sitting on a teak desk. Restrained, tactile, the opposite of crypto-neon.

### Typography

- **Display / Headlines:** a strong serif with weight and character. Editorial, not corporate. Suggested directions: Tiempos Headline, GT Sectra, Söhne Breit, or similar. Tracking slightly tight on large sizes.
- **Body:** a clean, modern grotesque. Söhne, Inter Tight, or similar. Set comfortably loose for readability.
- **Monospace:** used surgically — agent endpoint references, deal IDs, the "agents can read this" callouts. Should feel like a deliberate signal, not a vibe.
- **Numerals:** tabular figures for any financial data. Non-negotiable.

### Layout principles

- Generous whitespace. The site should feel uncrowded even when dense.
- Strong vertical rhythm. Headlines anchor sections, body text breathes.
- Constrained max-width for content (around 1200-1280px). No full-bleed marketing bullshit except where intentional (hero, deal flow visualization).
- Subtle borders and dividers in muted tones — no heavy boxes.
- One column on mobile, intelligent column behavior on desktop. Never more than three columns of dense content.

### Motion

- Restrained. Page transitions are crisp, not flashy.
- Hover states are subtle — slight color shift, never bouncing or scaling.
- The one place motion goes big: the capital flow visualization on the commit screen.

---

## 2. Navigation & Site Structure

**Persistent header (all pages):**
- Wordmark left: **Suede** (set in the display serif, slightly oversized)
- Nav center/right: `Raises` · `How it works` · `For Issuers` · `About`
- Right-aligned toggle/link: `Issuers / Investors` (toggling reframes "How it works" copy and CTAs; for v1 demo the underlying pages can be shared)
- Top-right CTA: `List your raise` (deep teal button)

**Footer (all pages):**
- Wordmark and one-line positioning statement
- Columns: Platform / Resources / Legal / Contact
- Compliance disclaimer in muted small text: *"Suede Finance is a demonstration. Nothing on this site constitutes an offer to sell or a solicitation of an offer to buy any securities. All listings are illustrative."*
- Faint monospace line at the very bottom: `mcp.suede.finance` (signals capability without explaining it)

**Free-roam:** every link works. Header nav routes between the four primary pages. Raise cards on the index click through to the detail page. Detail page CTA opens the commit flow.

---

## 3. The Four Pages

### Page 1: Landing (`/`)

The marketing front door. Issuer-pitched but readable by anyone.

**Section 1 — Hero**
- Single strong headline. Suggested direction: *"Capital formation for serious operators."* (replaceable — you have copy skills, this is just shape)
- One supporting paragraph (~2 sentences) below.
- Two CTAs side-by-side: `List your raise` (primary, deep teal) and `Browse live raises` (secondary, outlined or text-only).
- Right side or below: a quiet visual element. Maybe a still-frame of the capital flow visualization (particles paused mid-flow) as a teaser. Or a minimal abstract — a single rendered geometric form in burnt umber.
- Below the fold of the hero, a thin band with two or three numbers — kept minimal per your note. Suggested: `$87M committed` · `14 closes` · `Avg. 31 days to close`. No more than three. Tabular figures, muted treatment, no badges or icons.

**Section 2 — Positioning (three-up)**
Three short blocks, each a small headline + one paragraph. No icons (icons are an LLM tell). Just typography.
- Block 1: about curation / who lists here
- Block 2: about the settlement layer / how capital moves
- Block 3: about the agent-native angle (this is where the quiet-but-confident agent positioning lives — one paragraph, mentions MCP and on-chain settlement, doesn't oversell)

**Section 3 — Featured raises**
A pared selection of 2-3 of the five raises, rendered as cards. CTA below: `See all raises →`

**Section 4 — For issuers (the actual pitch)**
A more substantive section since this is the demo audience. Suggested structure: a left-side headline like "*What listing on Suede looks like*" and a right-side numbered list of 4-5 stages (Application → Diligence review → Listing → Commit window → Close & settle). Each item: one-line description.

**Section 5 — Trust band**
A thin section with placeholder names of legal/compliance partners, custodians, attestation providers. Set quietly. No logos for the demo — just typeset names in a refined row. ("In partnership with [BD entity], [custodian], [attestation provider], [legal counsel].")

**Section 6 — Footer (global)**

---

### Page 2: Raises Index (`/raises`)

The marketplace browse view.

**Header strip:**
- Page title: "Live raises"
- Filter chrome (visual only, non-functional): chips for `All` / `Real estate` / `Operating businesses` / `Infrastructure` / `Trade finance` / `Crypto infrastructure`. Subtle toggle for `Open` / `Closing soon` / `Closed`.
- Sort dropdown (visual): `Most recent`

**Grid:**
The five raises in a 2-3 column grid (responsive). To hit "two rows without being overly symmetrical," go 3-2 on desktop — three cards top row, two cards bottom row left-aligned with a slightly larger "featured" treatment on one of the bottom-row cards. Or 2-2-1 staggered. Anything that breaks pure grid symmetry without looking accidental.

**Card anatomy (consistent across all five):**
- Tag chip top-left: deal category (e.g., "Real estate / Multifamily")
- Status indicator top-right: subtle dot + label — `Open`, `Closing in 12 days`, etc. The "Closing soon" status is the one place verdigris can show as a live-pulse indicator on a single card.
- Deal name (display serif, prominent)
- Issuer name / sponsor (smaller, muted)
- One-line description (clean body copy, ~12-18 words)
- A small data row at the bottom of the card with three figures: `Raising` · `Min. check` · `Instrument` (e.g., `$8M` · `$50K` · `Equity`)
- Subtle hover: card lifts slightly, border deepens to burnt sienna
- Entire card clickable through to detail

**The five raises (final slate):**

1. **Cypress & Vine** — Class A multifamily development, secondary Sun Belt market. $8M equity. Sponsor: experienced operator, track record placeholder.
2. **Northshore Hospitality Group** — Regional QSR franchisee rollup, acquiring 14 existing units. $12M, equity + preferred return.
3. **Meridian Compute** — Hyperscaler-adjacent data center build-out, secondary market. $35M mezz debt.
4. **Harborline Trade** — Trade finance facility for specialty coffee flows from East Africa to North America. $5M revolving, structured note.
5. **Anvil Reserve** — Regulated stablecoin issuer infrastructure raise. $20M equity. (The single crypto-native deal, framed as financial infrastructure not a token play.)

Names are placeholders; replace freely. The point is they read like real institutional deals, not parody.

---

### Page 3: Raise Detail (`/raises/cypress-and-vine`)

The page an issuer is imagining their own deal on. This is the page that has to *feel right* — the demo lives or dies here.

**Top section — deal header**
- Breadcrumb: `Raises / Real estate / Cypress & Vine`
- Status pill (top, subtle): `Open · Closing in 18 days`
- Deal name: large display serif
- One-line summary below name
- Right-side or below: structured data block, no chart-junk. Just clean rows:
  - Raising: `$8,000,000`
  - Committed: `$5,240,000` (with a thin progress bar in deep teal — this is one of the few visual flourishes)
  - Minimum check: `$50,000`
  - Instrument: `Equity (Series A Preferred)`
  - Close date: `Dec 18, 2026`
  - Use of funds: `Acquisition & development`

**Action band (sticky or prominent):**
- Primary CTA: `Commit to this raise` (deep teal)
- Secondary: `Download materials` (or `View pitch.md`)
- Tertiary monospace line: `mcp://raises/cypress-and-vine` (the agent-readable hint, sits quietly)

**Body — the actual deal content**

Two-column layout on desktop. Main column gets:
- **Overview** — 2-3 paragraphs on what the deal is
- **The sponsor** — name, brief bio, track record (placeholder figures)
- **Use of funds** — clean breakdown, no pie chart, just typeset rows with figures
- **Terms** — clean table: instrument, valuation/cap, preferred return, distribution waterfall summary, lockup, transfer restrictions
- **Diligence summary** — short section indicating what diligence Suede has performed. This is critical for the issuer audience — it shows them *they will be vetted* and that this isn't a free-for-all listing.
- **Risk factors** — abbreviated, set restrained. The presence of this section signals legitimacy.

Right column (sidebar):
- Quick facts repeat (status, close date, etc.)
- A small "Agent access" block — single paragraph in muted box, monospace endpoint, copy button. Says something like "*This raise is queryable via our MCP endpoint. Investor agents can retrieve full deal documents, diligence summary, and terms structure.*" One paragraph. No further explanation.
- Contact / questions block with placeholder partner contact.

**Bottom — related raises**
Two or three cards from the index, set as "Similar raises."

---

### Page 4: Commit Flow (`/raises/cypress-and-vine/commit`)

**The differentiated screen.** This is where Suede separates from Hiveround visually and conceptually.

**Layout concept:**

Full-viewport experience. Header collapses to a minimal version (wordmark only, "Exit" link top right). The commit flow takes over the page.

**Structure — left progress rail + right working area:**

Left rail (thin, ~240px): a vertical stepper showing five stages.
1. Verify accreditation
2. Set commitment
3. Review terms
4. Sign subscription
5. Fund commitment

Stages are visited/active/upcoming with subtle state changes. Active stage in deep teal; completed in burnt umber check; upcoming muted.

Right working area: the active stage content.

**Stage 1 — Verify accreditation**
Three options as clean radio-style cards:
- "I've already verified with [Parallel Markets / VerifyInvestor]" — most prominent
- "Upload accreditation documents"
- "Agent-attested credential" — monospace, slightly distinct treatment

Visual: very clean. Single CTA at bottom right: `Continue →`

**Stage 2 — Set commitment**
A single large input for commitment amount. Min/max context below. A small calculation strip showing what that translates to in terms of the offering (% of raise, equivalent units, etc.).

**Stage 3 — Review terms**
Key terms summary in a clean table — the same terms from the detail page, reframed as "what you're agreeing to." A toggle to expand the full subscription document inline (the demo can show a scrollable lorem-ipsum'd legal block, doesn't need real content).

**Stage 4 — Sign subscription**
Mock e-signature pad / typed signature field. Placeholder DocuSign-style flow but simpler.

**Stage 5 — Fund commitment**

**This is where the visualization lives.**

Three funding method tabs at the top:
- `USDC` (default, selected)
- `Wire (USD)`
- `Agent settlement (x402)` — monospace label, slightly different treatment

When USDC is selected, the working area shows:
- Escrow contract address (monospace, copy button)
- Network selector (Base, default)
- Amount confirmation
- **Below this, the capital flow visualization**

**The visualization:**

A horizontal stage diagram, full width of the working area, maybe 280-360px tall. Four labeled stages:
`Committed` → `Escrow` → `Close` → `Issued`

Particles (small geometric tokens, burnt umber and burnt sienna on the warm background, with the active stage indicated in deep teal) flow from left to right. Speed and density are restrained — this is finance, not a screensaver. Each particle represents capital units.

At `Escrow`, particles pool in a visible reservoir with a counter ticking up showing total committed (real number from the deal, $5.24M). At `Close`, the reservoir holds steady. At `Issued`, particles disperse rightward and split into two streams: one to "Issuer treasury," one to "Cap table" (each labeled, particles transforming visually as they cross — capital becomes equity).

The user's own commitment is highlighted — a few brighter particles entering the system from the left side, joining the flow. Subtle, not heavy-handed.

Implementation note: three.js is overkill for this — clean SVG with GSAP or Framer Motion timelines will look more refined and ship faster. Three.js if you want depth/dimensionality, but the constrained palette and finance-appropriate restraint actually point toward 2D done well. **My recommendation: SVG + Framer Motion / GSAP.** Lottie if you want it locked-down and exportable. Save three.js for v2 when there's a reason for it.

Final CTA: `Confirm commitment` (deep teal). Click → confirmation modal/screen: "Your commitment of $X to Cypress & Vine has been recorded. You'll receive close notification on Dec 18." with a quiet success state. Maybe one of the particles in the visualization continues moving on its own, signaling the deal is now in motion.

---

## 4. Other notes

- **Issuer/Investor toggle:** in the header, this changes the framing copy on landing and the "How it works" section. For the demo, it can be implemented as a simple state toggle that swaps two or three text blocks. Doesn't need separate pages.
- **"For Issuers" page:** if you want to spec this as a fifth page, it expands the landing's issuer section into a fuller pitch. Optional. I'd skip for v1 demo and put that energy into the commit flow polish.
- **About page:** keep minimal — one column, a paragraph on thesis, names of founders/partners (placeholder), a contact email. Should not look like a startup pitch deck.
- **404 / empty states:** if any nav lands somewhere unbuilt, route to a placeholder with the wordmark and "more coming" — never broken links.
- **Performance:** the demo should feel fast. No external font CDNs that block render. Self-host fonts. Compress everything. The capital flow viz should be the only "loaded" thing on the page.

---

## 5. Build notes for Cowork + impeccable.style

- Single-page app or static multi-page — your call. For free-roam demo, multi-page static HTML is honest and cheaper. Use whatever Cowork's templating gives you.
- Don't over-engineer. No build pipeline if avoidable. Tailwind CDN or vanilla CSS scoped to design tokens is fine.
- All five raises should be data-driven from a single JSON object — easier to edit copy without touching markup.
- The capital flow viz is the only meaningful JS. Everything else should be CSS-driven.
