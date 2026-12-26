export const CONTACTS_MEDIA_STYLES = `
  .lp-media-viewer { --lp-accent:#a99bff; font:400 13px/1.5 Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
  .lp-media-viewer .lp-sheet { font-family:inherit; }
  .lp-media-viewer .lp-wallpaper-choice .lp-button-primary { background:var(--lp-outgoing,#6857ce); color:#fff; }
  .lp-wallpaper-choice label:has(input:checked) { border-color:var(--lp-accent,#a99bff); background:color-mix(in srgb,var(--lp-accent,#a99bff) 8%,transparent); }
  .lp-wallpaper-choice { display:grid; gap:14px; min-width:0; }
  .lp-wallpaper-choice fieldset { border:0; margin:0; padding:0; min-width:0; display:grid; gap:8px; }
  .lp-wallpaper-choice legend { margin:0 0 8px; color:var(--lp-muted); font-size:11px; }
  .lp-wallpaper-choice label { display:flex; align-items:center; gap:10px; padding:12px; border:1px solid var(--lp-border); border-radius:12px; font-size:13px; }
  .lp-wallpaper-choice input { accent-color:var(--lp-accent,#a99bff); }
  .lp-wallpaper-choice :is(input,button):focus-visible { outline:2px solid var(--lp-accent,#a99bff); outline-offset:3px; }
  .lp-wallpaper-result { font-size:12px; line-height:1.5; color:var(--lp-text); margin:0; }
`
