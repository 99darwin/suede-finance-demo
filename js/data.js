/**
 * Suede Finance — raises data
 * Single source of truth for all five raises across the demo.
 */

window.SUEDE_RAISES = [
  {
    slug: "cypress-and-vine",
    name: "Cypress & Vine",
    sponsor: "Wendell Capital Partners",
    sponsorInitials: "WC",
    sponsorBio:
      "Houston-based multifamily developer with eleven completed projects across Texas and the Carolinas. Led by Anne Wendell, formerly of Camden Property Trust.",
    sponsorRole: "Principal sponsor · Track record: 11 closed projects, 2.1x avg. equity multiple",
    category: "Real estate",
    subcategory: "Multifamily",
    tagFull: "Real estate / Multifamily",
    status: "open",
    statusLabel: "Open · Closing in 18 days",
    closingInDays: 18,
    shortDesc:
      "Class A multifamily development in a high-growth Sun Belt secondary market. 248 units, structured equity.",
    raising: 8000000,
    committed: 5240000,
    minCheck: 50000,
    instrument: "Equity",
    instrumentFull: "Equity (Series A Preferred)",
    closeDate: "Dec 18, 2026",
    useOfFunds: "Acquisition & development",
    location: "Greenville, SC",
    overview: [
      "Cypress & Vine is a 248-unit Class A multifamily development in the Greenville-Spartanburg MSA, one of the fastest-growing secondary markets in the Sun Belt. The project sits on a 9.4-acre parcel two miles from the new BMW expansion and within the catchment of three Fortune 500 employers.",
      "The sponsor has assembled the land, completed entitlements, and locked in a fixed-price GMP construction contract. This raise funds the equity gap behind a committed $42M senior construction facility from Pinnacle Bank.",
      "Targeted hold is 5–7 years with a refinance event at stabilization. Underwritten to a 17.4% IRR and 2.0x equity multiple to investors, net of fees."
    ],
    useBreakdown: [
      { label: "Land acquisition", amount: 2400000, pct: 30 },
      { label: "Hard costs / construction equity gap", amount: 3600000, pct: 45 },
      { label: "Soft costs & financing", amount: 1200000, pct: 15 },
      { label: "Operating reserve & contingency", amount: 800000, pct: 10 }
    ],
    terms: [
      { k: "Instrument", v: "Series A Preferred Equity" },
      { k: "Valuation cap", v: "$32M pre-money" },
      { k: "Preferred return", v: "8% cumulative" },
      { k: "Promote / waterfall", v: "70/30 to 12% IRR, then 60/40" },
      { k: "Lockup", v: "48 months" },
      { k: "Transfer restrictions", v: "Sponsor ROFR, qualified-purchaser only" },
      { k: "Reporting", v: "Quarterly investor letters, annual audit" }
    ],
    diligence: [
      "Sponsor track record verified (11 closed projects, references with two LP groups)",
      "Land title, environmental Phase I, and Phase II reviewed by Berkadia",
      "GMP construction contract reviewed by independent QS",
      "Market study commissioned from CoStar; submarket absorption confirmed",
      "Background and OFAC screens cleared on all principals"
    ],
    risks:
      "Construction projects carry execution risk including cost overruns, delays, and lease-up softness. The Sun Belt multifamily market faces near-term oversupply pressure in several MSAs; underwriting assumes a 24-month lease-up versus market-average 18. Interest rate movements may affect refinance economics. This is an illiquid private investment with a multi-year hold and no secondary market.",
    related: ["northshore-hospitality", "meridian-compute", "harborline-trade"]
  },
  {
    slug: "northshore-hospitality",
    name: "Northshore Hospitality Group",
    sponsor: "Northshore Hospitality Partners, LP",
    sponsorInitials: "NH",
    sponsorBio:
      "Regional restaurant operator and franchisee group. Currently runs 22 QSR units across Wisconsin and Minnesota under a top-five national QSR brand. Founded 2014 by Karl Henningsen.",
    sponsorRole: "General partner · 22 units operating, $48M trailing system revenue",
    category: "Operating businesses",
    subcategory: "Franchised restaurants",
    tagFull: "Operating businesses / QSR",
    status: "open",
    statusLabel: "Open · Closing in 34 days",
    closingInDays: 34,
    shortDesc:
      "Regional QSR franchisee acquiring 14 operating units from a retiring multi-unit operator. Equity + preferred return.",
    raising: 12000000,
    committed: 4100000,
    minCheck: 100000,
    instrument: "Equity + Pref",
    instrumentFull: "Common equity with 7% preferred return",
    closeDate: "Jan 22, 2027",
    useOfFunds: "Acquisition financing",
    location: "Milwaukee, WI",
    overview: [
      "Northshore Hospitality Group is acquiring 14 operating QSR units from a retiring multi-unit franchisee in the upper Midwest. Combined trailing twelve-month system revenue across the target units is $31M with $4.2M of unit-level EBITDA.",
      "Northshore brings operational scale — corporate G&A is already in place to absorb the new units with marginal cost. The brand has approved the transfer in principle. Senior debt of $14M is committed by Live Oak Bank pending close.",
      "Equity raised funds the cash portion of the purchase price plus a $1.5M operating reserve. The structure offers investors a 7% cumulative preferred return before any sponsor promote."
    ],
    useBreakdown: [
      { label: "Cash portion of acquisition", amount: 8500000, pct: 71 },
      { label: "Transaction fees & closing costs", amount: 1100000, pct: 9 },
      { label: "Operating reserve", amount: 1500000, pct: 13 },
      { label: "Working capital", amount: 900000, pct: 7 }
    ],
    terms: [
      { k: "Instrument", v: "Common equity with preferred return" },
      { k: "Preferred return", v: "7% cumulative, non-compounding" },
      { k: "Promote", v: "80/20 above pref to 15% IRR, then 70/30" },
      { k: "Distribution", v: "Quarterly cash distributions post-stabilization" },
      { k: "Lockup", v: "36 months" },
      { k: "Transfer restrictions", v: "Sponsor consent required" },
      { k: "Reporting", v: "Monthly unit-level reporting, quarterly K-1 estimates" }
    ],
    diligence: [
      "Unit-level P&Ls reconciled with franchisor royalty reports",
      "Sponsor's existing 22-unit portfolio audited (PKF O'Connor Davies)",
      "Franchise transfer approval status confirmed in writing",
      "Senior debt commitment letter reviewed",
      "Background and OFAC screens cleared on all principals"
    ],
    risks:
      "Restaurant operations are sensitive to labor cost inflation, food cost volatility, and consumer spending. The combined entity will be more leveraged than the sponsor's existing portfolio. Integration risk includes staffing continuity at acquired units and brand-mandated capex. Distributions are subordinated to senior debt service.",
    related: ["cypress-and-vine", "harborline-trade", "anvil-reserve"]
  },
  {
    slug: "meridian-compute",
    name: "Meridian Compute",
    sponsor: "Meridian Infrastructure Holdings",
    sponsorInitials: "MI",
    sponsorBio:
      "Data center developer focused on tier-2 markets adjacent to hyperscaler clusters. Founded by ex-Equinix and ex-Digital Realty operators. Two operating facilities (Reno, Columbus) with a third under construction.",
    sponsorRole: "Sponsor · 2 operating facilities, 38MW total contracted load",
    category: "Infrastructure",
    subcategory: "Data centers",
    tagFull: "Infrastructure / Data centers",
    status: "closing-soon",
    statusLabel: "Closing in 7 days",
    closingInDays: 7,
    shortDesc:
      "Hyperscaler-adjacent data center build-out, 24MW Phase I. Mezzanine debt with a current pay coupon.",
    raising: 35000000,
    committed: 28800000,
    minCheck: 250000,
    instrument: "Mezz debt",
    instrumentFull: "Mezzanine debt (current pay)",
    closeDate: "Nov 30, 2026",
    useOfFunds: "Construction financing",
    location: "Columbus, OH",
    overview: [
      "Meridian Compute is funding the mezzanine layer of a 24MW Phase I data center build-out in central Ohio, three miles from a major hyperscaler campus. The site has a signed pre-lease for 18MW of the initial phase with a tier-1 hyperscale tenant on a 15-year triple-net lease.",
      "Senior debt of $185M is committed by a syndicate led by KeyBank. This $35M mezzanine layer sits between senior and sponsor equity, secured by a pledge of the project entity's equity interests.",
      "Coupon is 12.5% current pay with a 2% accrual feature. Targeted maturity at construction completion (~24 months) with a take-out from permanent debt at stabilization."
    ],
    useBreakdown: [
      { label: "Site infrastructure & shell", amount: 14000000, pct: 40 },
      { label: "Power & cooling systems", amount: 12000000, pct: 34 },
      { label: "Tenant fit-out reserve", amount: 6000000, pct: 17 },
      { label: "Interest reserve", amount: 3000000, pct: 9 }
    ],
    terms: [
      { k: "Instrument", v: "Mezzanine debt" },
      { k: "Coupon", v: "12.5% current pay + 2.0% accrual" },
      { k: "Term", v: "24 months, two 6-month extension options" },
      { k: "Security", v: "Pledge of project entity equity, intercreditor agreement" },
      { k: "Prepayment", v: "Non-call 12 months, then at par" },
      { k: "Reporting", v: "Monthly construction draw, quarterly tenant updates" }
    ],
    diligence: [
      "Senior debt syndicate documentation reviewed",
      "Hyperscaler tenant lease reviewed (NDA-restricted summary in data room)",
      "Power supply commitment from utility (AEP) verified",
      "Construction GMP and EPC contractor financials reviewed",
      "Sponsor's prior two facilities operating reviewed for performance vs underwriting"
    ],
    risks:
      "Construction delays could trigger interest-reserve depletion before lease commencement. Hyperscaler concentration is meaningful — single-tenant exposure to one investment-grade counterparty. Refinance risk exists if construction debt markets tighten before take-out. Mezzanine position is subordinated to ~$185M of senior debt.",
    related: ["anvil-reserve", "cypress-and-vine", "northshore-hospitality"]
  },
  {
    slug: "harborline-trade",
    name: "Harborline Trade",
    sponsor: "Harborline Capital Management",
    sponsorInitials: "HC",
    sponsorBio:
      "Trade finance specialist focused on agricultural commodity flows. Founded 2019 by former Cargill and Olam structuring desks. $140M of facilities originated to date with zero principal losses.",
    sponsorRole: "Manager · $140M facilities originated, zero principal losses",
    category: "Trade finance",
    subcategory: "Receivables-backed",
    tagFull: "Trade finance / Receivables",
    status: "open",
    statusLabel: "Open · Closing in 22 days",
    closingInDays: 22,
    shortDesc:
      "Revolving facility for specialty coffee importer flows, East Africa to North America. Structured note, short duration.",
    raising: 5000000,
    committed: 1850000,
    minCheck: 25000,
    instrument: "Structured note",
    instrumentFull: "Senior secured structured note",
    closeDate: "Dec 5, 2026",
    useOfFunds: "Working capital facility",
    location: "Brooklyn, NY",
    overview: [
      "Harborline Trade is a $5M revolving credit facility supporting a specialty coffee importer with established flows from Ethiopia, Kenya, and Rwanda into North American roasters. The facility is secured by importer receivables, inventory in bonded warehouses, and pre-shipment inspection documentation.",
      "Each drawdown is collateralized 1:1 against confirmed purchase orders from named investment-grade roaster counterparties. Receivables average 45-day collection cycles. The facility revolves up to 12 times annually.",
      "Investors receive a structured note with a 9.5% coupon paid quarterly, secured by the underlying receivable pool with collateral coverage maintained at 1.2x."
    ],
    useBreakdown: [
      { label: "Receivables advance pool", amount: 4250000, pct: 85 },
      { label: "Inventory financing reserve", amount: 500000, pct: 10 },
      { label: "Facility reserve", amount: 250000, pct: 5 }
    ],
    terms: [
      { k: "Instrument", v: "Senior secured structured note" },
      { k: "Coupon", v: "9.5% paid quarterly" },
      { k: "Term", v: "24 months, evergreen with 60-day notice" },
      { k: "Collateral", v: "Receivables + inventory, 1.2x coverage" },
      { k: "Borrowing base", v: "Eligible receivables from approved counterparties" },
      { k: "Reporting", v: "Weekly borrowing base certificate" }
    ],
    diligence: [
      "Importer audited financials reviewed (Marcum LLP)",
      "Counterparty roster verified (5 investment-grade roasters)",
      "Bonded warehouse and pre-shipment inspector relationships confirmed",
      "Loss history of sponsor's prior facilities reviewed",
      "OFAC and counterparty sanctions screens cleared"
    ],
    risks:
      "Coffee commodity prices and currency movements (USD/ETB, USD/KES) affect the borrower's gross margins, though the facility itself is USD-denominated. Counterparty concentration risk among roasters. Origin-country political and logistics risk including port disruptions. Receivables aging tail risk.",
    related: ["northshore-hospitality", "anvil-reserve", "meridian-compute"]
  },
  {
    slug: "anvil-reserve",
    name: "Anvil Reserve",
    sponsor: "Anvil Reserve, Inc.",
    sponsorInitials: "AR",
    sponsorBio:
      "Regulated stablecoin infrastructure company. NYDFS limited-purpose trust company charter granted Q4 2025. Co-founded by former Paxos and Circle infrastructure leads.",
    sponsorRole: "Issuer · NYDFS chartered trust company, regulated reserves",
    category: "Crypto infrastructure",
    subcategory: "Regulated stablecoin",
    tagFull: "Crypto infrastructure / Stablecoin",
    status: "open",
    statusLabel: "Open · Closing in 41 days",
    closingInDays: 41,
    shortDesc:
      "Series B equity for NYDFS-chartered USD stablecoin issuer. Regulated reserve model, audited monthly.",
    raising: 20000000,
    committed: 7200000,
    minCheck: 100000,
    instrument: "Equity",
    instrumentFull: "Series B Preferred Equity",
    closeDate: "Feb 18, 2027",
    useOfFunds: "Growth capital",
    location: "New York, NY",
    overview: [
      "Anvil Reserve is a regulated USD stablecoin issuer operating under a NYDFS limited-purpose trust company charter. Reserves are held 100% in cash and short-duration US Treasuries with monthly attestation from Deloitte and quarterly reserve audits.",
      "Capital raised funds growth into B2B settlement use cases — primarily cross-border payroll, marketplace settlement, and treasury operations for crypto-native businesses. Existing distribution includes integrations with two top-five exchanges and three payment processors.",
      "This Series B prices off the December 2025 Series A at a step-up reflecting 4.2x growth in float and the trust charter approval. Lead investor terms have been agreed; this raise is the co-investor allocation."
    ],
    useBreakdown: [
      { label: "Compliance & regulatory expansion", amount: 7000000, pct: 35 },
      { label: "Engineering & infrastructure", amount: 6000000, pct: 30 },
      { label: "Distribution partnerships", amount: 4000000, pct: 20 },
      { label: "Working capital", amount: 3000000, pct: 15 }
    ],
    terms: [
      { k: "Instrument", v: "Series B Preferred" },
      { k: "Valuation", v: "$240M post-money" },
      { k: "Liquidation preference", v: "1x non-participating" },
      { k: "Anti-dilution", v: "Broad-based weighted average" },
      { k: "Pro-rata rights", v: "Standard major investor pro-rata" },
      { k: "Board", v: "Two preferred seats, one independent" },
      { k: "Information rights", v: "Monthly reserve attestations, quarterly financials" }
    ],
    diligence: [
      "NYDFS trust company charter and supervisory examination history reviewed",
      "Reserve composition and custody arrangements verified (BNY Mellon custodian)",
      "Monthly attestation reports for last 12 months reviewed",
      "Material customer contracts and integration agreements reviewed",
      "Sponsor team backgrounds and prior issuer experience verified"
    ],
    risks:
      "Stablecoin regulation continues to evolve at the federal level; future regulatory frameworks may impose additional capital or operational requirements. Float depends on continued growth of regulated dollar settlement use cases. Concentration of distribution among a small number of exchange and processor partners. Reserves earn yield that is subject to interest rate movements.",
    related: ["meridian-compute", "harborline-trade", "cypress-and-vine"]
  }
];

window.SUEDE_PARTNERS = [
  "Coastline Securities",
  "Anchor Trust Company",
  "Brightline Attestation",
  "Cravath & Wells LLP",
  "Brockstone Compliance"
];

window.SUEDE_STATS = {
  committed: "$87M",
  closes: "14",
  avgDays: "31"
};

window.SUEDE_FORMAT = {
  /** Format an integer dollar amount like 8000000 → "$8M" or "$50K". */
  short(n) {
    if (n >= 1_000_000) {
      const v = n / 1_000_000;
      return "$" + (v >= 10 || v % 1 === 0 ? v.toFixed(0) : v.toFixed(1)) + "M";
    }
    if (n >= 1_000) return "$" + Math.round(n / 1_000) + "K";
    return "$" + n.toLocaleString();
  },
  /** Format full precision: 5240000 → "$5,240,000". */
  full(n) {
    return "$" + n.toLocaleString();
  },
  /** Slug to title-case label. */
  title(s) {
    return s
      .split("-")
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join(" ");
  },
  /** Look up a raise by slug. */
  bySlug(slug) {
    return window.SUEDE_RAISES.find((r) => r.slug === slug);
  }
};
