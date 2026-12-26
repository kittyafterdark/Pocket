/** Shared chrome for opt-in handset pages. Specific app surfaces own their content. */
export const SUITE_PAGE_STYLES = `
  .lumiphone-shell .lp-suite {
    --suite-pad:clamp(11px,4.5cqw,19px);
    --suite-body:clamp(15px,calc(16px * var(--pocket-ui-scale)),21px);
    --suite-meta:clamp(12px,calc(13px * var(--pocket-ui-scale)),17px);
    container:handset / inline-size; min-width:0; scroll-padding-top:88px;
  }
  .lumiphone-shell .lp-suite > .lp-nav {
    display:flex; align-items:center; min-height:0; gap:clamp(7px,2.6cqw,12px); padding:6px var(--suite-pad) 11px;
    background:color-mix(in srgb,var(--lp-bg) 86%,transparent); border:0;
  }
  .lumiphone-shell .lp-suite > .lp-nav .lp-nav-title {
    flex:1; min-width:0; margin:0; font-size:clamp(18px,calc(20px * var(--pocket-ui-scale)),23px);
    font-weight:690; letter-spacing:-.032em; line-height:1.13; text-align:start;
  }
  .lumiphone-shell .lp-suite-main > .lp-nav .lp-nav-title {
    font-size:clamp(25px,8.85cqw,35px); letter-spacing:-.04em; font-weight:730;
  }
  .lp-suite-name { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
  .lumiphone-shell .lp-suite .lp-nav-subtitle {
    font-size:var(--suite-meta); color:var(--lp-secondary); font-weight:500; letter-spacing:0; margin-top:2px;
    overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
  }
  .lp-suite .lp-nav .lp-nav-action, .lp-suite button.lp-suite-icon {
    display:inline-flex; justify-content:center; align-items:center; flex:none; height:44px; border:0; padding:0 16px;
    background:var(--lp-glass); color:var(--lp-label); box-shadow:var(--lp-glass-shadow); border-radius:28px;
    font-size:var(--suite-body); font-weight:620; line-height:1.1; cursor:pointer;
  }
  .lp-suite .lp-nav .lp-suite-icon, .lp-suite button.lp-suite-icon { width:44px; padding:0; }
  .lp-suite-icon > svg { display:block; width:23px; height:23px; }
  .lp-suite .lp-nav .lp-suite-done { color:white; background:var(--lp-outgoing); }
  .lp-suite :is(.lp-nav-action,.lp-suite-icon):disabled { opacity:.45; cursor:default; }
  .lp-suite :is(.lp-nav-action,.lp-suite-icon):enabled:hover { filter:brightness(1.12); }
  .lp-suite :is(.lp-nav-action,.lp-suite-icon):enabled:active { opacity:.65; }
  .lumiphone-shell .lp-suite > .lp-content { min-width:0; grid-template-columns:minmax(0,1fr); gap:12px; padding:6px var(--suite-pad) 22px; }
  .lp-suite .lp-empty { padding:clamp(18px,8cqw,36px) 6px; }
  .lp-suite .lp-empty .lp-title { font-size:calc(var(--suite-body) + 3px); margin-bottom:6px; color:var(--lp-text); letter-spacing:-.025em; }
  .lp-suite .lp-empty .lp-copy { font-size:calc(var(--suite-meta) + 1px); color:var(--lp-secondary); max-width:32ch; }
  .lp-app-review { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
  .lp-suite .lp-app-review .lp-button { flex:auto; min-width:0; color:var(--lp-label); font-size:calc(var(--suite-meta) + 1px); font-weight:600; background:var(--lp-glass); border:0; box-shadow:var(--lp-glass-shadow); border-radius:24px; }
  .lp-app-review .lp-operation-progress { flex-basis:100%; min-width:0; overflow-wrap:anywhere; padding:6px; color:var(--lp-secondary); font-size:var(--suite-meta); }
  .lp-app-review .lp-operation-progress[data-phase=error] { color:color-mix(in srgb,var(--lp-text) 40%,#f33); }
  @container handset (max-width:260px) {
    .lumiphone-shell .lp-suite-main > .lp-nav .lp-nav-title { font-size:21px; }
    .lp-suite .lp-nav .lp-suite-done { padding-inline:11px; }
  }
`
