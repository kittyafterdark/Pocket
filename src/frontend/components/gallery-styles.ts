export const GALLERY_STYLES = `
  .lumiphone-shell .lp-gallery {
    display:grid; grid-template:auto auto minmax(0,1fr) auto / minmax(0,1fr); min-height:0; overflow:hidden;
  }
  .lp-gallery-filters { display:flex; padding:3px; gap:2px; border-radius:17px; background:color-mix(in srgb,var(--lp-text) 9%,var(--lp-bg)); margin:2px var(--suite-pad) 10px; }
  .lp-gallery .lp-gallery-filters .lp-chip {
    flex:1 0 auto; background:none; border:0; padding:4px; font-size:min(var(--suite-meta),4cqw); min-height:38px;
    border-radius:14px; color:var(--lp-secondary); font-weight:570; letter-spacing:-.015em;
  }
  .lp-gallery .lp-gallery-filters .lp-chip[aria-pressed=true] { background:var(--lp-surface); color:var(--lp-text); box-shadow:var(--lp-glass-shadow); font-weight:650; }
  .lp-gallery .lp-gallery-filters .lp-chip:hover { color:var(--lp-text); }
  .lumiphone-shell .lp-gallery > .lp-content {
    min-height:0; overflow:auto; overscroll-behavior:contain; scrollbar-width:thin; padding:5px 6px 14px; gap:10px; align-content:start;
  }
  .lp-gallery-date { margin:4px calc(var(--suite-pad) - 6px) 0; color:var(--lp-text); font-weight:660; font-size:calc(var(--suite-body) + 2px); letter-spacing:-.025em; }
  .lp-gallery-grid { display:grid; min-width:0; grid-template-columns:repeat(3,minmax(0,1fr)); gap:3px; }
  .lp-gallery-item {
    display:grid; width:100%; aspect-ratio:1; padding:0; border:0; border-radius:7px; position:relative; overflow:hidden;
    background:color-mix(in srgb,var(--lp-text) 6%,var(--lp-surface)); color:var(--lp-secondary); font:inherit; cursor:pointer;
  }
  .lp-gallery-single .lp-gallery-item { grid-column:1/-1; aspect-ratio:4/3; border-radius:20px; }
  .lp-gallery-item img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; transition:transform .2s ease; }
  .lp-gallery-item:is(:hover,:focus-visible) img { transform:scale(1.04); }
  .lp-gallery-item .lp-gallery-meta {
    position:absolute; inset:auto 0 0; padding:22px 7px 6px; background:linear-gradient(transparent,#000b); color:white;
    font-size:var(--suite-meta); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; text-align:start;
  }
  .lp-gallery-item:not(:hover,:focus-visible,[data-missing=true]) .lp-gallery-meta { opacity:0; }
  .lp-gallery-item[data-missing=true] { place-items:center; }
  .lp-gallery-missing { display:grid; gap:4px; justify-items:center; font-size:clamp(11px,3.2cqw,14px); line-height:1.2; padding:4px 6px 22px; overflow-wrap:anywhere; }
  .lp-gallery-missing svg { width:22px; height:22px; }
  .lp-gallery-item[data-selected=true],.lumiphone-shell .lp-gallery-item:focus-visible { outline:3px solid var(--lp-accent); outline-offset:-3px; }
  .lp-gallery-error { margin:0 var(--suite-pad); font-size:var(--suite-body); overflow-wrap:anywhere; }
  .lp-gallery-pagination { display:flex; gap:8px; align-items:center; justify-content:space-between; margin:9px var(--suite-pad) 5px; color:var(--lp-secondary); font-size:var(--suite-meta); font-weight:560; font-variant-numeric:tabular-nums; }
  .lp-gallery-pagination .lp-suite-icon:last-child svg { transform:rotate(180deg); }
  @container handset (max-width:330px) {
    .lp-gallery .lp-gallery-filters .lp-chip { font-size:12px; padding-inline:2px; }
  }
  @container handset (max-width:255px) {
    .lp-gallery-filters { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); }
    .lp-gallery-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  }
  .lp-gallery-lightbox { display:grid; grid-template-columns:minmax(0,1fr); gap:12px; padding:10px; margin-top:8px; background:var(--lp-bg); color:var(--lp-text); border-radius:22px; }
  .lp-gallery-photo { display:block; width:100%; max-height:60dvh; object-fit:contain; border-radius:15px; background:var(--lp-surface); }
  .lp-gallery-info { text-align:center; color:var(--lp-secondary); margin:0; font-size:14px; }
  .lp-gallery-actions { display:flex; gap:8px; flex-wrap:wrap; }
  .lp-gallery-actions .lp-button { flex:1 1 115px; min-width:0; border:0; border-radius:22px; padding:9px 14px; font-weight:600; font-size:14px; color:var(--lp-label); overflow-wrap:anywhere; background:var(--lp-surface); }
  .lp-gallery-actions .lp-gallery-destination { flex-basis:100%; color:white; background:var(--lp-outgoing); }
  .lp-gallery-actions .lp-button-danger { color:color-mix(in srgb,var(--lp-text) 40%,#f33); }
  .lp-gallery-actions button:focus-visible { outline:2px solid var(--lp-label); }
  .lp-gallery-actions button:enabled:is(:hover,:active) { filter:brightness(1.13); }
  .lp-gallery-lightbox .lp-wallpaper-result:empty { display:none; }
`
