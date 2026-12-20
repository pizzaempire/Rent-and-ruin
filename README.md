# Rent & Ruin v0.1.0

A portrait-first, playable browser prototype by Authentic Encore. It runs offline, has no runtime dependencies and stores saved games locally in the browser.

## Play
Open `play.html` (standalone) in a desktop/mobile browser, or serve this repository and open `index.html`. Start a new game, select a difficulty and buy your first property in Rexdale. Review tenant applications, manage the rental, and advance monthly. The included code does not publish a live website by itself.

## Development
- `engine.js`: seeded simulation and domain logic.
- `ui.js`: menus, map, portfolio, finances, market, politics, ClockTock.
- `style.css`: reused Pizza Rivals visual base with Rent & Ruin layout.
- `index.html`: source entry point. Run `node build.js` to regenerate standalone `play.html`.
- `node test.js`: simulation regression tests.
- `browser-test.js`: optional Playwright smoke test; requires a locally installed Chromium and Playwright. Browser not available in build environment, so this test remains unverified.

## v0.1 scope
- Easy $200k, Medium $120k, Hard $80k; no starting properties; min. 20% down.
- 180 assets across 13 districts; Rexdale six sale listings, seven rival-owned and three private. Stage 2 unlocks five districts after two properties or twelve months of ownership. Further stages choose 3/2/2 districts at 8/20/40 units or pay a 60%/65%/70% net-worth fast-track fee.
- Purchase/negotiation, selling, mortgages, refinancing, double-rate private lending, transaction fees, municipal property levy and condo fees.
- Tenant selection, vacancy, market rents, annual rent caps, missed rent, payment plans, evictions, disputed evictions and rare old-tenant repayment.
- Repairs, condition renovation and capacity conversion; six named property managers with salaries, assistants and repair permissions.
- Fifteen competing landlords, monthly economy fluctuations, rival purchases and offers, four-year elections with policies, ClockTock.
- Empire Score, 8,000-point win threshold, 480-turn limit, rival wins, bankruptcy, sandbox continuation and local save slots.

## Prototype assumptions and limitations
The design and economy chats list two slightly different property taxonomies. The game uses the six map types (condo, townhouse, detached house, mansion, low-rise apartment, high-rise apartment), with duplex/triplex represented by converting detached houses to two/three units. Specific unconfirmed parameters (market prices/rents, rates, timing, AI portfolio weights, event probabilities, manager performance) are provisional for balancing. The separate income-tax/corporate/insurance/utility/depreciation systems are omitted; explicitly approved municipal levy and transfer fee remain. Election policies are simplified, character dialogue limited, the map schematic, and art/audio, rich reviews, full delegation options, multi-city and Unity integration deferred. No real-world legal or financial advice is intended.
