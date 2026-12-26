export const NOTES_STYLES = `
  .lumiphone-shell .lp-journal {
    --journal-pad:clamp(12px,4.6cqw,19px); --journal-meta:clamp(12px,calc(13px * var(--pocket-ui-scale)),17px);
    --journal-body:clamp(15px,calc(16px * var(--pocket-ui-scale)),21px); --journal-tint:color-mix(in srgb,var(--lp-accent) 48%,var(--lp-text));
    display:grid; grid-template:auto minmax(0,1fr) auto / minmax(0,1fr); overflow:hidden; container:journal / size;
  }
  .lp-journal .lp-note-count { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
  .lumiphone-shell .lp-journal .lp-nav { display:flex; align-items:center; gap:9px; min-height:0; border:0; padding:6px var(--journal-pad) 11px; background:none; }
  .lumiphone-shell .lp-journal .lp-nav-title { margin:0; font-size:clamp(28px,9cqw,35px); letter-spacing:-.04em; font-weight:730; }
  .lp-journal .lp-nav > [aria-pressed] { margin-left:auto; }
  .lp-journal button { appearance:none; padding:0; border:0; font:inherit; color:inherit; background:none; cursor:pointer; }
  .lp-journal button:disabled { opacity:.48; cursor:default; }
  .lp-journal button:enabled:active { opacity:.66; }
  .lp-journal .lp-note-glyph,.lp-note-glyph svg { display:block; width:1em; height:1em; flex:none; }
  .lumiphone-shell .lp-journal .lp-note-action,.lp-journal .lp-note-search { display:flex; justify-content:center; align-items:center; background:var(--lp-glass); box-shadow:var(--lp-glass-shadow); border-radius:26px; min-height:44px; color:var(--journal-tint); font-size:22px; }
  .lumiphone-shell .lp-journal .lp-note-action { width:44px; flex:none; padding:0; }
  .lumiphone-shell .lp-journal .lp-note-action[aria-pressed=true] { background:color-mix(in srgb,var(--lp-accent) 19%,var(--lp-surface)); }
  .lumiphone-shell .lp-journal .lp-note-save { border-radius:25px; padding:0 18px; background:var(--lp-outgoing); color:white; font-size:var(--journal-body); font-weight:630; }
  .lumiphone-shell .lp-journal .lp-content { min-width:0; min-height:0; overflow:auto; overscroll-behavior:contain; scrollbar-width:thin; }
  .lp-journal .lp-note-group { min-width:0; }
  .lumiphone-shell .lp-journal-list { align-content:start; grid-template-columns:minmax(0,1fr); gap:19px; padding:10px var(--journal-pad) 20px; }
  .lp-note-group h2 { display:flex; align-items:center; gap:7px; color:var(--lp-text); margin:0 4px 10px; font-size:clamp(18px,calc(20px * var(--pocket-ui-scale)),25px); letter-spacing:-.03em; }
  .lp-note-group h2 .lp-note-glyph { color:var(--journal-tint); font-size:17px; }
  .lp-note-rows { background:var(--lp-surface); border-radius:21px; overflow:hidden; }
  .lp-journal .lp-note-card { width:100%; min-width:0; display:grid; grid-template-columns:minmax(0,1fr); gap:5px; padding:14px 16px; text-align:left; }
  .lp-journal .lp-note-card + .lp-note-card { border-top:1px solid var(--lp-border); }
  .lp-journal .lp-note-card:is(:hover,:focus-visible) { outline-offset:-3px; background:color-mix(in srgb,var(--lp-accent) 13%,transparent); }
  .lp-journal .lp-note-card .lp-title { font-size:var(--journal-body); letter-spacing:-.02em; font-weight:650; }
  .lp-note-card .lp-title,.lp-note-card .lp-note-preview,.lp-note-card .lp-note-meta { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
  .lp-note-preview { color:var(--lp-secondary); font-size:calc(var(--journal-meta) + 1px); line-height:1.35; }
  .lp-note-meta,.lp-note-status { color:var(--lp-secondary); font-size:var(--journal-meta); overflow-wrap:anywhere; }
  .lp-note-dock { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px var(--journal-pad) 6px; }
  .lp-note-search { flex:1; min-width:0; padding:0 14px; gap:8px; }
  .lp-note-search input { font:inherit; flex:1; width:0; min-width:0; padding:0; border:0; background:none; font-size:max(16px,var(--journal-body)); min-height:42px; color:var(--lp-text); }
  .lp-journal :is(input,textarea)::placeholder { color:var(--lp-secondary); opacity:1; }
  .lp-journal .lp-note-search:focus-within { outline:2px solid var(--lp-label); }
  .lumiphone-shell .lp-journal .lp-note-search input:focus-visible { outline:0; }
  .lp-note-empty { display:grid; gap:8px; justify-items:center; padding-top:12cqh; font-size:var(--journal-body); }
  .lp-journal .lp-note-link { min-height:44px; color:var(--lp-label); }
  .lumiphone-shell .lp-journal .lp-note-editor { display:flex; flex-direction:column; gap:14px; border-radius:24px; padding:var(--journal-pad); margin:0 11px; background:var(--lp-surface); }
  .lp-note-editor > * { flex:none; }
  .lp-note-editor .lp-note-meta,.lp-note-status { text-align:center; line-height:1.35; }
  .lp-note-editor :is(input,textarea) { box-sizing:border-box; border:0; padding:0; margin:0; background:transparent; color:var(--lp-text); font:inherit; font-size:max(16px,var(--journal-body)); border-radius:6px; min-width:0; }
  .lp-note-editor .lp-note-title { font-size:clamp(23px,calc(26px * var(--pocket-ui-scale)),32px); letter-spacing:-.032em; font-weight:690; resize:none; line-height:1.18; field-sizing:content; max-height:4.8em; }
  .lp-note-editor .lp-note-body { flex:1 0 160px; resize:none; line-height:1.52; overflow-wrap:anywhere; }
  .lp-note-editor .lp-note-mood { padding:11px 12px; border-radius:13px; background:color-mix(in srgb,var(--lp-text) 7%,transparent); }
  .lp-note-pin { display:flex; align-items:center; gap:12px; justify-content:space-between; cursor:pointer; font-size:var(--journal-body); border-top:1px solid var(--lp-border); min-height:48px; padding-top:10px; }
  .lp-note-pin input { appearance:none; background:color-mix(in srgb,var(--lp-text) 33%,var(--lp-surface)); width:48px; height:29px; padding:3px; border-radius:30px; flex:none; cursor:pointer; }
  .lp-note-pin input::before { content:''; display:block; width:23px; height:23px; border-radius:50%; background:white; box-shadow:0 1px 5px #0003; }
  .lp-note-pin input:checked { background:var(--lp-outgoing); }
  .lp-note-pin input:checked::before { transform:translateX(19px); }
  @container journal (height < 460px) {
    .lumiphone-shell .lp-journal .lp-nav,.lp-journal .lp-note-dock { padding-block:4px; }
    .lp-note-editor .lp-note-body { flex-basis:100px; }
  }
`