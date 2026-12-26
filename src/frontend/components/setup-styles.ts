export const SETUP_STYLES = `
  .lumiphone-shell .lp-home-setup {
    display:grid; grid-template-columns:auto minmax(0,1fr); align-items:center; gap:3px 12px;
    padding:14px; border-radius:23px; color:var(--lp-text); background:var(--lp-glass);
    backdrop-filter:blur(22px) saturate(140%); box-shadow:var(--lp-glass-shadow); overflow-wrap:anywhere;
  }
  .lp-home-setup .lp-setup-icon {
    grid-row:1 / 3; display:grid; place-items:center; width:44px; height:44px; border-radius:13px;
    background:linear-gradient(145deg,color-mix(in srgb,var(--lp-accent) 30%,var(--lp-surface)),var(--lp-surface));
    box-shadow:var(--lp-glass-shadow); color:var(--lp-label);
  }
  .lp-home-setup .lp-setup-icon svg { width:30px; height:30px; stroke-width:1.5; }
  .lp-home-setup strong { font-size:calc(16px * var(--pocket-ui-scale,1)); letter-spacing:-.025em; line-height:1.25; }
  .lp-home-setup p { margin:0; color:var(--lp-secondary); font-size:calc(13px * var(--pocket-ui-scale,1)); line-height:1.38; }
  .lp-home-setup .lp-setup-actions { grid-column:1 / -1; display:flex; flex-wrap:wrap; gap:8px; margin-top:9px; }
  .lumiphone-shell .lp-home-setup .lp-button { flex:1 1 auto; font-size:var(--pocket-font-md); }

  /* The system modal is outside the themed handset. Keep its own scroll and dismissal chrome. */
  .lp-setup {
    --lp-text:var(--lumiverse-text,#f5f4f7); --lp-surface:var(--lumiverse-bg-elevated,#201e25);
    --lp-surface-2:var(--lumiverse-surface-raised,var(--lp-surface)); --lp-accent:var(--lumiverse-primary,#aac5ff);
    --lp-border:var(--lumiverse-border,color-mix(in srgb,var(--lp-text) 14%,transparent));
    --lp-secondary:color-mix(in srgb,var(--lp-text) 74%,var(--lp-surface));
    --lp-label:color-mix(in srgb,var(--lp-accent) 55%,var(--lp-text));
    --setup-fill:color-mix(in srgb,var(--lp-text) 6%,transparent);
    container:pocket-setup / inline-size; display:grid; grid-template-columns:minmax(0,1fr); gap:12px;
    width:100%; min-width:0; color:var(--lp-text); font:400 14px/1.42 -apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;
    overflow-wrap:anywhere; padding:3px;
  }
  .lp-setup, .lp-setup * { box-sizing:border-box; }
  .lp-setup :is(.lp-setup-stage,.lp-setup-profile,.lp-identity-library) {
    min-width:0; display:grid; grid-template-columns:minmax(0,1fr); gap:10px; padding:clamp(12px,3cqi,18px);
    background:var(--lp-surface-2); border:1px solid var(--lp-border); border-radius:20px;
  }
  .lp-setup .lp-setup-stage-heading { display:flex; flex-wrap:wrap; align-items:center; gap:4px 10px; }
  .lp-setup .lp-setup-stage-title { margin:0; font-weight:700; font-size:17px; line-height:1.3; letter-spacing:-.025em; }
  .lp-setup .lp-setup-status { margin-inline-start:auto; color:var(--lp-secondary); font-size:13px; }
  .lp-setup .lp-setup-status[data-ready=true] { color:var(--lp-label); font-weight:600; }
  .lp-setup .lp-setup-status[data-ready=true]::before { content:'✓ '; }
  .lp-setup .lp-copy, .lp-setup-mode-copy > span { color:var(--lp-secondary); font-size:13px; line-height:1.45; margin:0; }
  .lp-setup .lp-row, .lp-setup-footer { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
  .lp-setup-footer .lp-copy { flex:1 1 160px; }
  .lp-setup :is(.lp-button,.lp-select,.lp-input,.lp-textarea), .lumiphone-shell .lp-home-setup .lp-button {
    max-width:100%; min-width:0; min-height:44px; border:0; border-radius:99px; padding:10px 16px;
    font-family:inherit; font-weight:600; line-height:1.35; color:var(--lp-label); background:color-mix(in srgb,var(--lp-accent) 13%,transparent);
  }
  .lp-setup .lp-button, .lumiphone-shell .lp-home-setup .lp-button { cursor:pointer; white-space:normal; overflow-wrap:anywhere; }
  .lp-setup .lp-button { font-size:14px; }
  .lp-setup .lp-button-quiet, .lumiphone-shell .lp-home-setup .lp-button-quiet { color:var(--lp-text); background:color-mix(in srgb,var(--lp-text) 7%,transparent); }
  .lp-setup .lp-setup-start { color:var(--lumiverse-text-on-primary,#15151a); background:var(--lp-accent); }
  .lumiphone-shell .lp-home-setup .lp-setup-start { flex-grow:2; color:white; background:var(--lp-outgoing); }
  .lp-setup .lp-setup-back { background:none; color:var(--lp-label); padding-inline:0; }
  .lp-setup :is(.lp-select,.lp-input,.lp-textarea) {
    width:100%; padding:10px 12px; border-radius:12px; border:1px solid var(--lp-border); font-size:15px; font-weight:400;
    color:var(--lp-text); background:var(--setup-fill);
  }
  .lp-setup .lp-select option { color:var(--lp-text); background:var(--lp-surface); }
  .lp-setup .lp-textarea { min-height:78px; resize:vertical; }
  .lp-setup :is(.lp-textarea,.lp-input)::placeholder { color:var(--lp-secondary); }
  .lp-setup :is(.lp-button,.lp-select,.lp-input,.lp-textarea):disabled { opacity:.55; cursor:default; }
  :is(.lp-setup,.lp-home-setup) :is(button,input,select,textarea):focus-visible { outline:2px solid var(--lp-accent); outline-offset:2px; }
  @media(hover:hover) {
    :is(.lp-setup,.lp-home-setup) .lp-button:enabled:hover, .lp-setup-mode:hover { box-shadow:inset 0 0 0 1px var(--lp-label); }
  }
  :is(.lp-setup,.lp-home-setup) .lp-button:enabled:active { opacity:.7; }
  .lp-setup-modes, .lp-setup-generation { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
  .lp-setup-generation > select { grid-column:1 / -1; }
  .lp-setup .lp-model-combobox { min-width:0; }
  .lp-setup .lp-setup-connection-select [role=listbox] { position:relative; inset:auto; margin-top:6px; }
  .lp-setup-mode { display:flex; align-items:flex-start; gap:9px; cursor:pointer; padding:12px; border-radius:14px; background:var(--setup-fill); }
  .lp-setup-mode:has(:checked) { background:color-mix(in srgb,var(--lp-accent) 12%,transparent); box-shadow:inset 0 0 0 1.5px var(--lp-accent); }
  .lp-setup-mode input { flex:none; appearance:auto; margin:2px 0 0; accent-color:var(--lp-accent); width:17px; height:17px; }
  .lp-setup-mode-copy { display:grid; gap:3px; min-width:0; }
  .lp-setup-title { margin:2px 0 4px; font-size:25px; line-height:1.2; letter-spacing:-.04em; }
  .lp-setup-field { min-width:0; display:grid; grid-template-columns:minmax(0,1fr); gap:6px; font-size:13px; font-weight:600; }
  .lp-setup-profile-actions .lp-setup-start { margin-inline-start:auto; }
  .lp-setup .lp-enrichment-stop { background:color-mix(in srgb,var(--lumiverse-danger,#ed7181) 18%,transparent); color:var(--lp-text); }
  .lp-setup .lp-operation-progress { font-size:13px; }
  .lp-setup .lp-operation-progress[data-phase=error] { border-color:var(--lumiverse-danger,#ed7181); }
  @media(prefers-reduced-motion:reduce) { .lp-setup .lp-indeterminate::after { animation:none; left:0; } }
  @container pocket-setup (min-width:480px) {
    .lp-setup .lp-setup-profile { grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px 10px; }
    .lp-setup-profile .lp-setup-field:has(select,textarea) { grid-column:1 / -1; }
  }
  @container pocket-setup (max-width:479px) {
    .lp-setup-modes, .lp-setup-generation { grid-template-columns:minmax(0,1fr); }
    .lp-setup-footer .lp-copy { flex-basis:100%; }
    .lp-setup :is(.lp-row,.lp-setup-footer) .lp-button { flex:1 1 auto; padding-inline:12px; }
    .lp-setup :is(.lp-input,.lp-select,.lp-textarea) { font-size:16px; }
  }
`
