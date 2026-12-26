export const TRACKER_PAGE_STYLES = `
  .lp-suite .lp-nav .lp-tracker-menu-toggle[aria-expanded=true] { background:color-mix(in srgb,var(--lp-accent) 18%,var(--lp-surface)); }
  .lp-tracker-menu {
    position:absolute; inset:calc(100% + 3px) var(--suite-pad) auto auto; z-index:20; display:grid;
    width:min(222px,calc(100cqw - 2 * var(--suite-pad))); max-height:55dvh; overflow:auto; padding:5px;
    border-radius:21px; background:var(--lp-glass); backdrop-filter:blur(26px) saturate(1.35);
    box-shadow:var(--lp-glass-shadow),var(--lp-elevation);
  }
  .lp-tracker-menu-item {
    appearance:none; min-height:46px; padding:10px 14px; border:0; border-radius:16px; background:none;
    color:var(--lp-text); text-align:start; font:inherit; font-size:var(--suite-body); overflow-wrap:anywhere; cursor:pointer;
  }
  .lp-tracker-menu-item:first-child { color:var(--lp-label); font-weight:600; }
  .lumiphone-shell .lp-tracker-menu-item:is(:hover,:focus-visible,:active) { background:color-mix(in srgb,var(--lp-accent) 13%,transparent); outline-offset:-3px; }

  /* The wallpaper gallery also uses this scrolling rail. */
  .lp-tracker-filters { display:flex; min-width:0; gap:6px; overflow-x:auto; padding-bottom:2px; scrollbar-width:none; }
  .lp-tracker-dashboard > .lp-tracker-filters { gap:8px; padding-block:2px; }
  .lp-tracker-filter {
    flex:none; appearance:none; border:0; border-radius:24px; min-height:44px; padding:8px 16px; cursor:pointer;
    background:var(--lp-surface); color:var(--lp-secondary); font:inherit; font-size:calc(var(--suite-meta) + 1px); font-weight:600;
  }
  .lp-tracker-filter[aria-pressed=true], .lp-tracker-primary { color:white; background:var(--lp-outgoing); }
  .lumiphone-shell .lp-tracker-filter:focus-visible { outline-offset:-4px; outline-color:currentColor; }
  .lp-tracker-filter[aria-pressed=false]:hover { background:color-mix(in srgb,var(--lp-accent) 12%,var(--lp-surface)); }
  .lp-suite > .lp-content.lp-tracker-dashboard > [hidden] { display:none; }
  .lp-tracker-empty { display:grid; justify-items:center; text-align:center; gap:10px; padding:12cqw 4px; }
  .lp-tracker-empty h2 { margin:0; font-size:calc(var(--suite-body) + 5px); letter-spacing:-.03em; }
  .lp-tracker-empty p { margin:0 0 12px; max-width:30ch; font-size:var(--suite-body); line-height:1.45; color:var(--lp-secondary); }
  .lp-tracker-primary {
    appearance:none; border:0; border-radius:28px; min-height:48px; padding:10px 18px; cursor:pointer;
    font:inherit; font-size:var(--suite-body); font-weight:650; overflow-wrap:anywhere;
  }
  .lp-tracker-primary:enabled:hover { filter:brightness(1.08); }
  .lp-tracker-filter:active, .lp-tracker-empty .lp-tracker-primary:active, .lp-tracker-settings button:enabled:active { opacity:.68; }

  .lp-tracker-settings :is(.lp-tracker-group,.lp-tracker-macros) {
    min-width:0; grid-template-columns:minmax(0,1fr); gap:10px; padding:var(--suite-pad); border:0;
    border-radius:21px; background:var(--lp-surface); box-shadow:none; overflow-wrap:anywhere;
  }
  .lp-tracker-group:not([hidden]), .lp-tracker-macros:not([hidden]) { display:grid; }
  .lp-tracker-settings :is(h2,h3,.lp-field-label) {
    margin:0; color:var(--lp-text); font-size:var(--suite-body); font-weight:650; letter-spacing:-.02em; line-height:1.3; text-transform:none;
  }
  .lp-tracker-group.lp-settings-section .lp-field-label { font-size:calc(var(--suite-meta) + 1px); font-weight:550; }
  .lp-tracker-group .lp-field + .lp-field, .lp-tracker-macros > .lp-settings-section { border-top:1px solid var(--lp-border); padding-top:12px; }
  .lp-tracker-settings :is(.lp-field-help,.lp-tracker-help,.lp-copy) {
    color:var(--lp-secondary); font-size:var(--suite-meta); margin:0; line-height:1.45; opacity:1;
  }
  .lp-tracker-settings .lp-tracker-group :is(input,select,textarea) {
    min-width:0; min-height:44px; font-size:max(16px,var(--suite-body)); padding:10px; border-color:transparent; background:var(--lp-bg);
  }
  .lp-tracker-settings :disabled { opacity:.5; cursor:default; }
  .lp-tracker-settings .lp-tracker-reset, .lp-tracker-settings .lp-tracker-macros button {
    justify-self:start; min-height:44px; max-width:100%; border:0; border-radius:16px; padding:8px 12px; cursor:pointer;
    background:color-mix(in srgb,var(--lp-accent) 10%,transparent); color:var(--lp-label); font:inherit; font-size:var(--suite-meta); font-weight:600;
  }
  .lp-tracker-settings .lp-tracker-reset:disabled { cursor:default; }
  .lp-tracker-settings :is(.lp-tracker-reset,.lp-tracker-macros button):enabled:hover { background:color-mix(in srgb,var(--lp-accent) 17%,transparent); }
  .lp-tracker-context-group { display:grid; min-width:0; gap:10px; padding-top:8px; }
  .lp-tracker-context-group h2 { margin-inline:4px; }
  .lp-tracker-context-group pre { margin:0; line-height:1.5; font-size:var(--suite-meta); }

  /* Also rendered by the context settings macro library. */
  .lp-tracker-macros { gap:10px; }
  .lp-tracker-macros[hidden], .lumiphone-shell .lp-tracker-settings [hidden] { display:none; }
  .lp-tracker-macros code { font-size:var(--suite-meta,12px); overflow-wrap:anywhere; user-select:text; }
  @container handset (max-width:310px) {
    .lp-tracker-settings .lp-tracker-group select { font-size:14px; padding-inline:5px; }
    .lp-tracker-filter { padding-inline:12px; }
  }
`
