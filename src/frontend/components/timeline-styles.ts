export const TIMELINE_STYLES = `
  .lp-timeline-clock {
    border-radius:23px; padding:0 var(--suite-pad); color:var(--lp-text); overflow-wrap:anywhere;
    background:linear-gradient(116deg,color-mix(in srgb,var(--lp-accent) 15%,var(--lp-surface)),var(--lp-surface) 85%);
  }
  .lp-timeline-clock summary, .lp-event-people summary {
    display:flex; align-items:center; gap:clamp(8px,3cqw,14px); list-style:none; cursor:pointer; padding-block:16px; border-radius:16px;
  }
  :is(.lp-timeline-clock,.lp-event-people) summary::-webkit-details-marker { display:none; }
  .lp-timeline-clock summary > svg { flex:none; width:19px; height:19px; transform:rotate(-90deg); color:var(--lp-label); }
  .lp-timeline-clock[open] summary > svg { transform:rotate(90deg); }
  .lp-timeline-stamp {
    flex:none; display:grid; justify-items:center; align-content:center; width:clamp(51px,17cqw,74px); aspect-ratio:1;
    border-radius:17px; color:var(--lp-label); background:var(--lp-glass); box-shadow:var(--lp-glass-shadow);
    font-weight:650; font-size:12px; line-height:1.15; text-transform:uppercase;
  }
  .lp-timeline-stamp strong { color:var(--lp-text); font-size:clamp(23px,8cqw,34px); font-weight:600; letter-spacing:-.04em; }
  .lp-timeline-now { display:grid; flex:1; min-width:0; gap:3px; font-size:var(--suite-meta); font-variant-numeric:tabular-nums; }
  .lp-timeline-now strong { font-size:calc(var(--suite-body) + 1px); letter-spacing:-.025em; font-weight:690; }
  .lp-timeline-now small { font-size:inherit; color:var(--lp-secondary); }
  .lp-clock-fields { display:grid; grid-template-columns:minmax(0,1fr); gap:8px; border-top:1px solid var(--lp-border); padding:14px 0; }
  .lp-clock-fields p { margin:0; color:var(--lp-secondary); font-size:var(--suite-meta); }
  .lp-timeline-section h2 { margin:8px 0 11px; font-weight:670; font-size:calc(var(--suite-body) + 5px); letter-spacing:-.03em; }
  .lp-timeline-section + .lp-timeline-section { margin-top:22px; }
  .lp-timeline-section ol { list-style:none; padding:0; margin:0; }
  .lp-event { --beat:color-mix(in srgb,var(--event-color,var(--lp-accent)) 68%,var(--lp-text)); position:relative; padding-left:28px; }
  .lp-event:not(:last-child) { padding-bottom:12px; }
  .lp-event:not(:last-child)::before { content:''; position:absolute; top:23px; left:9px; height:100%; width:2px; background:var(--lp-border); }
  .lp-event-dot { position:absolute; left:4px; top:17px; width:12px; height:12px; border-radius:50%; background:var(--beat); box-shadow:0 0 0 4px var(--lp-bg),0 0 0 5px color-mix(in srgb,var(--beat) 35%,transparent); }
  .lp-event[data-completed=true] .lp-event-dot { left:0; top:13px; width:20px; height:20px; background:var(--lp-bg); color:var(--beat); box-shadow:inset 0 0 0 1.5px currentColor; }
  .lp-event-dot svg { display:block; width:100%; height:100%; padding:2px; stroke-width:2.6; }
  .lp-event-card {
    appearance:none; border:0; width:100%; min-width:0; display:grid; grid-template-columns:minmax(0,1fr); gap:6px; text-align:start;
    padding:14px var(--suite-pad); border-radius:21px; font:inherit; color:var(--lp-text); background:var(--lp-surface); cursor:pointer;
    overflow-wrap:anywhere; line-height:1.32; font-size:var(--suite-meta);
  }
  .lp-event-card:hover,.lp-event-card:focus-visible { background:color-mix(in srgb,var(--beat) 9%,var(--lp-surface)); }
  .lp-event-card:active,.lp-timeline-link:active { opacity:.68; }
  .lp-event-card > strong { font-size:calc(var(--suite-body) + 1px); letter-spacing:-.018em; font-weight:650; }
  .lp-event-when,.lp-event-guests,.lp-event-meta { display:flex; align-items:center; gap:6px; min-width:0; }
  .lp-event-when { color:color-mix(in srgb,var(--beat) 67%,var(--lp-text)); font-weight:600; }
  .lp-event-card svg { flex:none; width:16px; height:16px; }
  .lp-event-description,.lp-event-guests span { display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; color:var(--lp-secondary); font-size:calc(var(--suite-meta) + 1px); line-height:1.4; }
  .lp-event-meta { gap:8px; flex-wrap:wrap; margin-top:4px; }
  .lp-event-lane { color:var(--lp-text); background:color-mix(in srgb,var(--beat) 15%,transparent); border-radius:12px; padding:4px 9px; font-weight:550; }
  .lp-event-guests { color:var(--lp-secondary); }
  .lp-event-guests span { -webkit-line-clamp:1; font-size:inherit; }
  .lp-event-editor > :is(.lp-event-fields,.lp-event-people,.lp-event-complete) { border-radius:21px; padding:0 var(--suite-pad); background:var(--lp-surface); }
  .lp-event-fields,.lp-event-times:not([hidden]) { display:grid; grid-template-columns:minmax(0,1fr); }
  .lp-event-fields :is(.lp-label,.lp-field) { padding:12px 0 8px; gap:3px; color:var(--lp-secondary); font-size:var(--suite-meta); font-weight:560; overflow-wrap:anywhere; }
  .lp-event-fields > * + *,.lp-event-times > * + * { border-top:1px solid var(--lp-border); }
  .lp-event-fields .lp-field-label { color:inherit; font-size:inherit; font-weight:inherit; }
  .lp-suite .lp-event-fields :is(input,textarea,select) { border:0; border-radius:6px; padding:6px 0; font-size:max(16px,var(--suite-body)); font-weight:430; color:var(--lp-text); background:transparent; }
  .lp-event-fields select option { color:var(--lp-text); background:var(--lp-surface); }
  .lp-suite .lp-event-fields .lp-event-title { font-size:calc(var(--suite-body) + 6px); letter-spacing:-.025em; font-weight:650; }
  .lp-suite .lp-event-fields textarea { min-height:72px; field-sizing:content; max-height:220px; }
  .lp-suite .lp-event-fields :is(input,textarea)::placeholder { color:var(--lp-secondary); opacity:1; }
  .lp-event-editor :is(summary,.lp-event-complete) { font-size:var(--suite-body); font-weight:570; cursor:pointer; }
  .lp-event-people summary svg { color:var(--lp-label); width:21px; height:21px; }
  .lp-event-count { margin-inline-start:auto; color:var(--lp-secondary); }
  .lp-event-people summary::after { content:''; width:8px; height:8px; border:solid currentColor; border-width:0 1.5px 1.5px 0; transform:rotate(45deg); }
  .lp-event-people[open] summary::after { transform:rotate(225deg); }
  .lp-event-people .lp-contact-check { color:var(--lp-text); font-size:var(--suite-body); overflow-wrap:anywhere; cursor:pointer; }
  .lp-event-people .lp-contact-check input { accent-color:var(--lp-outgoing); }
  .lp-event-people .lp-contact-check:last-child { border:0; }
  .lp-event-people .lp-copy { font-size:var(--suite-meta); color:var(--lp-secondary); }
  .lp-event-complete { display:flex; align-items:center; justify-content:space-between; min-height:57px; gap:8px; }
  .lp-event-complete input { appearance:none; margin:0; width:48px; height:29px; padding:3px; border-radius:28px; background:color-mix(in srgb,var(--lp-text) 32%,var(--lp-surface)); cursor:pointer; }
  .lp-event-complete input::after { content:''; display:block; background:white; border-radius:50%; width:23px; height:23px; box-shadow:0 1px 3px #0003; }
  .lp-event-complete input:checked { background:var(--lp-outgoing); }
  .lp-event-complete input:checked::after { transform:translateX(19px); }
  .lp-timeline-link { appearance:none; padding:8px 14px; min-height:44px; margin:0; border:0; border-radius:24px; color:var(--lp-label); font:inherit; font-size:var(--suite-body); font-weight:560; background:none; cursor:pointer; }
  .lp-timeline-link:hover { background:color-mix(in srgb,currentColor 7%,transparent); }
  .lp-timeline-remove { color:color-mix(in srgb,var(--lp-text) 40%,#f33); }
  .lp-event-confirm { display:grid; gap:14px; min-width:0; }
  .lp-event-confirm p { margin:0; overflow-wrap:anywhere; font-size:var(--pocket-font-md); }
`
