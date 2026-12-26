export const CAMERA_STYLES = `
  .lumiphone-shell .lp-camera { display:grid; grid-template:auto minmax(0,1fr) / minmax(0,1fr); min-height:0; overflow:hidden; }
  .lp-camera-mode { flex:none; display:grid; justify-items:end; gap:2px; color:var(--lp-label); font-size:var(--suite-meta); font-weight:650; }
  .lp-camera-ratio { color:var(--lp-secondary); font-weight:480; }
  .lp-camera-body {
    min-width:0; min-height:0; display:grid; grid-template-columns:minmax(0,1fr); grid-template-rows:minmax(186px,1fr) auto auto;
    margin:0; padding:4px var(--suite-pad) 5px; gap:12px; overflow:auto; scrollbar-width:thin; overscroll-behavior:contain;
  }
  .lp-camera[data-capture-state=review] .lp-camera-body { grid-template-rows:minmax(180px,1fr) auto; }
  .lp-photo-viewfinder {
    position:relative; display:grid; grid-template-columns:minmax(0,1fr); place-items:center; padding:16px;
    min-width:0; min-height:0; overflow:hidden; isolation:isolate; border-radius:26px; color:white;
    background:radial-gradient(ellipse at 90% 110%,color-mix(in srgb,var(--lp-accent) 28%,#171324),transparent 60%),
      radial-gradient(ellipse at 10% 5%,color-mix(in srgb,var(--lp-accent) 35%,#191923),transparent 68%),#101018;
    box-shadow:inset 0 0 0 1px #ffffff16;
  }
  .lp-photo-viewfinder::before {
    content:''; position:absolute; inset:0; pointer-events:none; z-index:-1;
    background:linear-gradient(to right,#ffffff14 1px,transparent 1px) 0 0/33.33% 100%,linear-gradient(#ffffff14 1px,transparent 1px) 0 0/100% 33.33%;
  }
  .lp-photo-viewfinder > img { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; background:#08080a; }
  .lp-camera-subject { display:grid; justify-items:center; gap:8px; text-align:center; font-size:calc(var(--suite-meta) + 1px); }
  .lp-camera-subject svg { color:color-mix(in srgb,#fff 55%,var(--lp-accent)); width:clamp(44px,17cqw,78px); stroke-width:1.25; }
  .lp-camera-subject strong { font-size:calc(var(--suite-body) + 3px); letter-spacing:-.025em; overflow-wrap:anywhere; line-height:1.2; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; }
  .lp-camera-subject span { max-width:25ch; line-height:1.4; color:#ffffffcf; }
  .lumiphone-shell .lp-camera-floating-brief { border-radius:20px; padding:13px 15px; background:var(--lp-glass); box-shadow:var(--lp-glass-shadow); gap:5px; }
  .lumiphone-shell .lp-camera-floating-brief[hidden] { display:none; }
  .lp-camera-floating-brief .lp-field-label { color:var(--lp-label); font-size:var(--suite-meta); }
  .lumiphone-shell .lp-camera-floating-brief .lp-textarea {
    border:0; min-height:50px; resize:none; font-size:max(16px,var(--suite-body)); line-height:1.4;
    color:var(--lp-text); background:none; padding:0; border-radius:6px; box-shadow:none;
  }
  .lp-camera-floating-brief .lp-textarea::placeholder { color:var(--lp-secondary); opacity:1; }
  .lp-camera-bottom-strip { display:grid; grid-template-columns:minmax(0,1fr); align-items:center; gap:9px; }
  .lp-camera-bottom-strip > .lp-button-quiet { font-size:var(--suite-meta); color:var(--lp-label); }
  .lp-camera-progress { text-align:center; color:var(--lp-secondary); font-size:var(--suite-meta); overflow-wrap:anywhere; }
  .lp-camera-progress:empty { display:none; }
  .lp-shutter-row { display:grid; grid-template-columns:1fr auto 1fr; align-items:center; justify-items:center; gap:8px; }
  .lp-shutter-row .lp-suite-icon { position:relative; overflow:hidden; width:48px; height:48px; margin-bottom:19px; }
  .lp-shutter-row .lp-camera-album { border-radius:15px; }
  .lp-camera-album img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
  .lp-camera-shutter-action { display:grid; justify-items:center; gap:4px; cursor:pointer; }
  .lp-camera-shutter-label { font-size:var(--suite-meta); font-weight:600; color:var(--lp-label); line-height:1.2; }
  .lp-shutter {
    appearance:none; display:grid; place-items:center; cursor:pointer; width:68px; aspect-ratio:1; padding:4px; border:3px solid var(--lp-text);
    background:var(--lp-bg); border-radius:50%; box-shadow:var(--lp-glass-shadow);
  }
  .lp-shutter::after { content:''; width:100%; height:100%; border-radius:50%; background:var(--lp-text); transition:transform .15s var(--lp-ease); }
  .lp-shutter:enabled:active::after { transform:scale(.86); }
  .lp-shutter:disabled { opacity:.4; cursor:default; }
  .lp-shutter[data-busy=true]::after { width:55%; height:55%; border-radius:7px; background:var(--lp-destructive); }
  .lp-portrait-variants { min-width:0; display:flex; gap:7px; overflow:auto; padding:3px; justify-content:safe center; scrollbar-width:thin; }
  .lp-portrait-choice { appearance:none; cursor:pointer; flex:none; width:46px; height:52px; padding:2px; border:2px solid transparent; border-radius:12px; background:var(--lp-surface); }
  .lp-portrait-choice[aria-pressed=true] { border-color:var(--lp-label); }
  .lp-portrait-choice img { width:100%; height:100%; object-fit:cover; border-radius:8px; }
  .lp-camera-review-actions { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
  .lp-camera-options-chip,.lp-camera-review-actions .lp-camera-accept {
    appearance:none; border:0; padding:9px; border-radius:25px; background:var(--lp-surface); min-height:46px; min-width:0;
    font:inherit; font-size:calc(var(--suite-meta) + 1px); font-weight:600; line-height:1.25; color:var(--lp-label); cursor:pointer;
  }
  .lp-camera-review-actions .lp-camera-accept { color:white; background:var(--lp-outgoing); }
  .lp-camera-sheet-fields,.lp-camera-option-basics,.lp-avatar-framing-controls { display:grid; gap:12px; min-width:0; grid-template-columns:minmax(0,1fr); text-align:start; }
  .lp-camera-options .lp-sheet-panel { grid-template-columns:minmax(0,1fr); }
  .lp-camera-options .lp-title { font-size:calc(20px * var(--pocket-ui-scale)); letter-spacing:-.025em; }
  .lp-camera-options :is(.lp-copy,.lp-label,.lp-field-label,.lp-camera-profile-status) { overflow-wrap:anywhere; color:var(--lp-secondary); font-size:max(13px,var(--pocket-font-md)); }
  .lp-camera-enhance { display:flex; align-items:center; gap:10px; cursor:pointer; min-height:44px; }
  .lp-camera-enhance input { flex:none; width:20px; height:20px; accent-color:var(--lp-outgoing); }
  .lp-camera-profile-status { display:grid; gap:6px; min-width:0; padding:14px; border-radius:16px; background:var(--lp-surface); }
  .lp-camera-profile-status strong { color:var(--lp-text); }
  .lp-camera-profile-status small { font-size:max(12px,var(--pocket-font-sm)); line-height:1.45; }
  .lp-camera-advanced > summary { font-size:max(13px,var(--pocket-font-md)); }
  .lp-camera-advanced .lp-model-combobox input { box-sizing:border-box; max-width:100%; }
  .lp-avatar-framing { display:grid; place-items:center; }
  .lp-avatar-framing img { width:min(160px,65%); aspect-ratio:1; border-radius:50%; object-fit:cover; }
  .lp-avatar-framing-controls input { width:100%; height:32px; accent-color:var(--lp-accent); }
  @container handset (max-width:300px) {
    .lp-camera-body { gap:8px; }
    .lp-camera-mode { font-size:12px; }
    .lp-shutter { width:60px; }
  }
`
