export const APP_STORE_STYLES = `
  .lp-store-page {
    --store-pad:17px;
    --store-body:clamp(14px,calc(16px * var(--pocket-ui-scale)),19px);
    --store-small:clamp(12px,calc(13px * var(--pocket-ui-scale)),16px);
    --store-wash:color-mix(in srgb,var(--lp-text) 8%,transparent);
    --store-target:36px;
    display:flex; flex-direction:column; container:store / size; overflow-anchor:none;
    scroll-padding-block:76px; scrollbar-width:none;
  }
  .lp-store-page [hidden] { display:none !important; }
  .lp-store-page :where(button) { appearance:none; padding:0; margin:0; border:0; background:transparent; font:inherit; color:inherit; cursor:pointer; }
  .lp-store-page button:focus-visible, .lp-store-rail:focus-visible { outline:2px solid var(--lp-label); outline-offset:-2px; }
  .lp-store-page button:disabled { cursor:default; }
  .lp-store-page button:enabled:active { opacity:.66; }
  .lp-store-page :where(h2,h3,p) { margin:0; color:inherit; }
  .lp-store-page h2, .lp-store-page h3 { font-size:clamp(18px,calc(20px * var(--pocket-ui-scale)),24px); font-weight:675; line-height:1.22; letter-spacing:-.031em; }
  .lp-store-page small, .lp-store-count, .lp-store-note { display:block; font-size:var(--store-small); line-height:1.34; color:var(--lp-secondary); font-weight:430; letter-spacing:-.01em; }
  .lp-store-page .lp-sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
  .lumiphone-shell .lp-store-page .lp-nav {
    display:flex; flex:none; align-items:center; gap:8px; justify-content:space-between; padding:6px var(--store-pad) 12px;
    background:color-mix(in srgb,var(--lp-bg) 92%,transparent); border:0;
  }
  .lumiphone-shell .lp-store-page .lp-nav-title { font-size:clamp(15px,calc(17px * var(--pocket-ui-scale)),20px); font-weight:650; letter-spacing:-.025em; }
  .lumiphone-shell .lp-store-page[data-store-screen=catalog] .lp-nav-title { margin-right:auto; font-size:clamp(24px,9.4cqw,35px); font-weight:735; letter-spacing:-.04em; line-height:1.12; }
  .lumiphone-shell .lp-store-page .lp-nav-action, .lp-store-close {
    display:grid; place-items:center; width:44px; height:44px; flex:none; padding:0; border-radius:50%; background:var(--lp-glass);
    color:var(--lp-label); box-shadow:var(--lp-glass-shadow);
  }
  .lp-store-page .lp-nav svg, .lp-store-close svg { width:22px; height:22px; }
  .lp-store-notice { position:absolute; inset:100% var(--store-pad) auto; display:flex; align-items:center; gap:8px; padding:6px 6px 6px 12px; border-radius:14px; background:var(--lp-surface); color:var(--lp-text); box-shadow:var(--lp-glass-shadow); font-size:var(--store-small); overflow-wrap:anywhere; }
  .lp-store-error { flex:1; max-height:30cqh; overflow:auto; }
  .lp-store-dismiss { display:grid; place-items:center; flex:none; width:44px; height:44px; border-radius:50%; }
  .lumiphone-shell .lp-content.lp-store { display:flex; flex:1 0 auto; flex-direction:column; gap:0; padding:0 var(--store-pad) 7px; font-size:var(--store-body); line-height:1.28; overflow-wrap:anywhere; }
  .lp-store-overview { flex:auto; }
  .lp-store-search {
    order:1; display:flex; flex:none; align-items:center; gap:8px; position:sticky; bottom:7px; z-index:3; min-height:45px;
    border-radius:25px; margin-top:15px; padding:0 13px; color:var(--lp-secondary); background:var(--lp-glass);
    box-shadow:var(--lp-glass-shadow); backdrop-filter:blur(18px) saturate(150%);
  }
  .lp-store-search::before { content:''; position:absolute; inset:-12px calc(-1 * var(--store-pad)) -10px; z-index:-1; pointer-events:none; background:linear-gradient(transparent,var(--lp-bg) 22%); mask:linear-gradient(black 0 0) content-box exclude,linear-gradient(black 0 0); padding:12px var(--store-pad) 10px; }
  .lp-store-search-icon, .lp-store-search-icon svg { display:block; width:20px; height:20px; }
  .lumiphone-shell .lp-store-search .lp-input { flex:1; min-width:0; min-height:44px; padding:0; border:0; background:transparent; font-size:max(16px,var(--store-body)); box-shadow:none; }
  .lp-store-search input::placeholder { color:var(--lp-secondary); opacity:1; }
  .lp-store-search:focus-within { outline:2px solid var(--lp-label); outline-offset:1px; }
  .lp-store-filters { display:flex; align-items:stretch; padding:3px; background:var(--store-wash); border-radius:23px; }
  .lp-store-filter { flex:auto; min-width:0; padding:3px 5px; min-height:var(--store-target); border-radius:21px; font-size:var(--store-small); line-height:1.2; font-weight:560; color:var(--lp-secondary); }
  .lp-store-filter[aria-pressed=true] { background:var(--lp-surface); color:var(--lp-text); box-shadow:0 1px 5px #0002; }
  .lp-store-section-heading { margin:12px 0 6px; display:flex; align-items:center; justify-content:space-between; gap:8px; }
  .lp-store-count { flex:none; }
  .lp-store-rail-controls { display:flex; flex:none; }
  .lp-store-rail-control { display:grid; place-items:center; width:var(--store-target); height:var(--store-target); color:var(--lp-label); border-radius:50%; }
  .lp-store-rail-control:disabled { opacity:.35; }
  .lp-store-rail-control svg, .lp-store-library-item > span:last-child svg { width:18px; height:18px; }
  .lp-store-rail { display:grid; grid-auto-flow:column; grid-auto-columns:100%; gap:12px; overflow-x:auto; overflow-y:hidden; overscroll-behavior-x:contain; scroll-snap-type:x mandatory; scrollbar-width:none; padding:3px 3px 9px; margin:0 -3px; border-radius:23px; }
  .lp-store-rail > * { min-width:0; scroll-snap-align:center; }
  .lp-store-feature, .lp-store-soon, .lp-store-tile { border-radius:23px; overflow:hidden; background:var(--lp-surface); box-shadow:0 2px 6px #0001; }
  .lp-store-cover { display:block; position:relative; width:100%; text-align:left; }
  .lp-store-banner { overflow:hidden; width:100%; aspect-ratio:1.85; background:var(--lp-surface-2); }
  .lp-store-banner > svg { display:block; width:100%; height:100%; }
  .lp-store-feature-headline { position:absolute; inset:auto 0 0; padding:34px 15px 13px; color:white; background:linear-gradient(transparent,#101328c7); font-size:clamp(18px,calc(20px * var(--pocket-ui-scale)),24px); letter-spacing:-.032em; font-weight:690; }
  .lp-store-app, .lp-store-feature-caption { display:flex; gap:10px; align-items:center; }
  .lp-store-app { border-bottom:1px solid var(--lp-border); padding:6px 0; min-height:calc(40px + var(--store-target)); }
  .lp-store-app[data-highlighted=true] { background:color-mix(in srgb,var(--lp-accent) 7%,transparent); }
  .lp-store-feature-caption { padding:12px; }
  .lp-store-info { display:flex; flex:1; min-width:0; gap:11px; align-items:center; text-align:left; border-radius:12px; }
  .lp-store-app-icon { display:grid; place-items:center; flex:none; width:var(--icon-size,48px); aspect-ratio:1; border-radius:24%; color:white; box-shadow:inset 0 1px #ffffff40; }
  .lp-store-app-icon > span { display:grid; place-items:center; width:100%; height:100%; }
  .lp-store-app-icon svg { display:block; width:62%; height:62%; }
  .lp-store-copy { min-width:0; }
  .lp-store-copy strong { display:block; font-weight:610; margin-bottom:3px; }
  .lp-store-actions { display:grid; justify-items:center; align-items:center; }
  .lp-store-get { width:4.5em; min-height:var(--store-target); white-space:nowrap; border-radius:24px; background:var(--store-wash); color:var(--lp-label); font-size:clamp(14px,calc(15px * var(--pocket-ui-scale)),17px); font-weight:690; }
  .lp-store-get[data-get=true] { background:var(--lp-outgoing); color:white; }
  .lp-store-get:disabled, .lp-store-remove:disabled { opacity:.56; }
  .lp-store-get[data-saving]::before { content:''; display:inline-block; width:.6em; height:.6em; border:2px solid currentColor; border-right-color:transparent; border-radius:50%; margin-right:4px; }
  @media (prefers-reduced-motion:no-preference) {
    .lp-store-get[data-saving]::before { animation:lp-store-spin .85s linear infinite; }
  }
  @keyframes lp-store-spin { to { transform:rotate(1turn); } }
  .lp-store-remove { min-height:26px; padding:2px 6px; border-radius:18px; font-size:var(--store-small); color:var(--lp-secondary); }
  .lp-store-empty { text-align:center; color:var(--lp-secondary); padding:48px 0; }
  .lp-store-soon { margin-top:20px; }
  .lp-store-soon h2 { margin:15px 12px 4px; }
  .lp-store-soon p { margin:0 12px 6px; color:var(--lp-secondary); font-size:var(--store-small); }
  .lp-store-rail-everyday { grid-auto-columns:min(46%,170px); scroll-padding-inline:3px; }
  .lp-store-rail-everyday > * { scroll-snap-align:start; }
  .lp-store-tile, .lp-store-tile .lp-store-info { flex-direction:column; align-items:start; }
  .lp-store-note { margin-top:14px; }
  .lp-store-detail { display:grid; grid-template-columns:minmax(0,1fr); gap:17px; padding:4px 0 16px; }
  .lp-store-hero { display:flex; align-items:center; gap:14px; --icon-size:min(24cqw,85px); }
  .lp-store-detail :is(h2,h3) { font-size:clamp(21px,calc(23px * var(--pocket-ui-scale)),28px); }
  .lp-store-hero .lp-store-get { display:block; margin-top:10px; }
  .lp-store-meta { display:flex; padding:14px 0; border-block:1px solid var(--lp-border); text-align:center; color:var(--lp-secondary); font-size:var(--store-small); }
  .lp-store-meta span { display:grid; gap:5px; flex:1; padding:0 3px; min-width:0; }
  .lp-store-meta span + span { border-left:1px solid var(--lp-border); }
  .lp-store-meta b { color:var(--lp-text); font-weight:600; font-size:min(4.2cqw,var(--store-body)); }
  .lp-store-detail .lp-store-banner { border-radius:20px; }
  .lp-store-detail .lp-store-access { display:grid; }
  .lp-store-access > span { grid-area:1/1; }
  .lp-store-access[data-installed=true] > span:first-child, .lp-store-access[data-installed=false] > span:last-child { visibility:hidden; }
  .lp-store-detail p, .lp-store-library p { font-size:clamp(14px,calc(15px * var(--pocket-ui-scale)),18px); line-height:1.43; }
  .lp-store-detail .lp-store-remove { background:var(--lp-glass); box-shadow:var(--lp-glass-shadow); min-height:44px; color:color-mix(in srgb,#f14558 58%,var(--lp-text)); font-size:var(--store-body); font-weight:550; border-radius:23px; }
  .lp-store-page:has(> .lp-store-overlay) { overflow:hidden; }
  .lp-store-overlay { position:sticky; top:0; z-index:20; flex:none; height:100cqh; margin-bottom:-100cqh; background:#06061166; display:flex; align-items:end; }
  .lp-store-library { width:100%; max-height:94%; overflow:auto; overscroll-behavior:contain; scroll-padding-top:68px; background:var(--lp-bg); border-radius:28px 28px 0 0; padding:0 var(--store-pad) 20px; font-size:var(--store-body); }
  .lp-store-library header { position:sticky; top:0; display:flex; align-items:center; justify-content:space-between; padding:12px 0; background:inherit; }
  .lp-store-library p { color:var(--lp-secondary); margin-bottom:12px; }
  .lp-store-library > div { border-radius:20px; overflow:hidden; background:var(--lp-surface); }
  .lp-store-library-item { --icon-size:34px; display:flex; width:100%; align-items:center; gap:12px; padding:11px 14px; text-align:left; }
  .lp-store-library-item + .lp-store-library-item { border-top:1px solid var(--lp-border); }
  .lp-store-library-item > span:last-child { margin-left:auto; color:var(--lp-secondary); }
  .lp-launcher .lp-icon-appstore { background:linear-gradient(145deg,#89c9f4,#507cce); }
  @media (hover:hover) {
    .lp-store-page :is(.lp-store-info,.lp-store-library-item,.lp-store-rail-control,.lp-store-remove,.lp-store-filter[aria-pressed=false]):enabled:hover { background:var(--store-wash); }
    .lp-store-page :is(.lp-store-get,.lp-store-cover,.lp-nav-action,.lp-store-close):enabled:hover { filter:brightness(.92); }
  }
  @media (pointer:coarse) {
    .lp-store-page { --store-target:44px; }
    .lp-store-app { min-height:101px; }
    .lp-store-remove { min-height:44px; }
  }
  @container store (max-width:330px) {
    .lp-store-page > :is(.lp-nav,.lp-store,.lp-store-overlay) { --store-pad:12px; --icon-size:40px; }
    .lp-store-info, .lp-store-feature-caption, .lp-store-app { gap:7px; }
    .lp-store-filter { font-size:12px; }
  }
  @container store (max-height:360px) {
    .lp-store-page .lp-nav { position:relative; }
  }
`
