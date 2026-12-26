export const MESSAGE_MANAGEMENT_STYLES = `
  /* The phone, not the window, sets the available reading area. */
  .lp-messages-inbox,.lp-messages-thread {
    container:messages / size; color:var(--lp-text); min-width:0;
    --msg-body:clamp(15px,calc(16px * var(--pocket-ui-scale,1)),21px);
    --msg-note:clamp(12px,calc(12px * var(--pocket-ui-scale,1)),16px);
    --msg-wash:color-mix(in srgb,var(--lp-text) 8%,transparent);
  }
  .lp-messages-inbox { height:100%; display:grid; grid-template: auto minmax(0,1fr) auto / minmax(0,1fr); background:var(--lp-bg); }
  .lumiphone-app-view.lp-messages-inbox { overflow:hidden; }
  .lp-messages-icon,.lp-messages-icon svg { display:block; flex:none; width:1em; height:1em; }
  .lumiphone-shell :is(.lp-messages-head,.lp-messages-thread-head) { border:0; color:var(--lp-text); background:transparent; backdrop-filter:none; gap:8px; position:relative; min-height:0; }
  .lumiphone-shell .lp-messages-head { display:flex; align-items:center; padding:10px 16px 18px; }
  .lumiphone-shell .lp-messages-head .lp-nav-title { flex:1; text-align:left; margin:0; font-size:clamp(25px,8.6cqw,35px); line-height:1.12; font-weight:730; letter-spacing:-.04em; }
  .lumiphone-shell :is(.lp-messages-circle,.lp-messages-pill,.lp-messages-nameplate,.lp-messages-search,.lp-messages-inputbar,.lp-messages-attach) {
    background:var(--lp-glass); box-shadow:var(--lp-glass-shadow); color:var(--lp-text); border:1px solid var(--lp-border); backdrop-filter:blur(18px) saturate(1.2);
    display:flex; align-items:center; justify-content:center; border-radius:99px; min-width:0;
  }
  .lumiphone-shell :is(.lp-messages-circle,.lp-messages-pill,.lp-messages-attach) { cursor:pointer; font:inherit; font-size:22px; min-height:44px; min-width:44px; padding:0; flex:none; }
  .lumiphone-shell .lp-messages-pill { font-size:max(14px,var(--pocket-font-md)); padding:7px 14px; font-weight:550; }
  .lp-messages-menu > .lp-messages-circle[data-active=true],.lp-messages-menu[open] > .lp-messages-circle { box-shadow:0 0 0 2px var(--lp-label); }
  :is(.lp-messages-thread,.lp-messages-inbox) :is(summary,button,input,[tabindex]):focus-visible,.lp-messages-picker .lp-picker-row:focus-within { outline:2px solid var(--lp-label); outline-offset:1px; }
  :is(.lp-messages-inbox,.lp-messages-thread) :is(button,summary):not(:disabled):active { opacity:.72; }
  :is(.lp-messages-inbox,.lp-messages-thread) button:disabled { cursor:not-allowed; opacity:.48; }
  .lp-messages-menu { position:relative; justify-self:end; }
  :is(.lp-messages-menu,.lp-messages-thread .lp-speaker-menu) > summary { list-style:none; cursor:pointer; }
  :is(.lp-messages-menu,.lp-messages-thread .lp-speaker-menu) > summary::-webkit-details-marker { display:none; }
  .lp-messages-menu .lp-conversation-menu-sheet,.lp-messages-thread .lp-speaker-sheet {
    display:grid; gap:2px; padding:7px; position:absolute; z-index:4; overflow:auto; overscroll-behavior:contain;
    border:1px solid var(--lp-border); border-radius:20px; background:var(--lp-bg); box-shadow:var(--lp-elevation); color:var(--lp-text);
  }
  .lp-messages-menu .lp-conversation-menu-sheet { top:calc(100% + 6px); right:0; width:min(232px,calc(100cqw - 92px)); max-height:calc(100cqh - 90px); }
  .lp-messages-menu .lp-conversation-menu-action,.lp-messages-thread .lp-speaker-option {
    text-align:left; background:transparent; color:inherit; border:0; border-radius:12px; min-height:44px; padding:9px 12px; font:inherit; font-size:var(--msg-body); cursor:pointer; overflow-wrap:anywhere;
  }
  .lp-messages-menu button[aria-pressed=true] { color:var(--lp-label); font-weight:650; }
  .lp-messages-menu button[aria-pressed=true]::after { content:'✓'; float:right; }
  .lp-messages-menu button[data-destructive=true],.lp-messages-dock .lp-button-destructive { color:var(--lp-destructive); }
  .lp-messages-list { min-height:0; overflow:auto; overscroll-behavior:contain; padding-bottom:10px; }
  .lp-messages-list [hidden],.lp-messages-picker [hidden] { display:none; }
  .lp-messages-list .lp-conversation-row:where(:not([hidden])) {
    display:flex; width:100%; min-width:0; align-items:center; padding:0 16px 0 6px; text-align:left; font:inherit; color:inherit; background:transparent; border:0; cursor:pointer;
  }
  .lp-messages-list .lp-conversation-row:focus-visible { outline-offset:-3px; }
  .lp-messages-marker { display:grid; place-items:center start; width:16px; flex:none; }
  .lp-messages-dot { width:9px; height:9px; border-radius:50%; background:var(--lp-outgoing); }
  .lp-conversation-select .lp-messages-marker { width:32px; justify-items:center; }
  .lp-conversation-select input { width:21px; height:21px; margin:0; accent-color:var(--lp-accent); }
  .lp-conversation-select:has(input:checked),.lp-messages-menu button:is(:hover,:focus-visible),.lp-messages-thread .lp-speaker-option:hover,.lp-messages-list .lp-conversation-row:hover { background:var(--msg-wash); }
  .lp-messages-portrait { --size:50px; position:relative; width:var(--size); height:var(--size); flex:none; display:grid; place-items:center; border-radius:50%; background:var(--lp-incoming); }
  .lp-messages-face { position:absolute; inset:0; border-radius:inherit; display:grid; place-items:center; overflow:hidden; color:white; font-weight:550; font-size:calc(var(--size) * .4); }
  .lp-messages-face img,.lp-messages-thread .lp-group-avatar img { width:100%; height:100%; object-fit:cover; position:absolute; inset:0; }
  .lp-messages-face:not(:only-child) { width:61%; height:61%; font-size:calc(var(--size) * .25); box-shadow:0 0 0 1.5px var(--lp-bg); }
  .lp-messages-face:nth-child(2) { inset:auto 0 0 auto; }
  .lp-messages-face:nth-child(3) { inset:0 2% auto auto; width:39%; height:39%; font-size:calc(var(--size) * .19); }
  .lp-messages-summary { margin-left:12px; padding:12px 0; min-width:0; flex:1; min-height:82px; border-top:1px solid var(--lp-border); }
  .lp-messages-line { display:flex; align-items:center; gap:5px; margin-bottom:3px; color:var(--lp-secondary); font-size:calc(var(--msg-note) + 1px); }
  .lp-messages-line strong,.lp-messages-nameplate span:first-child { min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .lp-messages-line strong { flex:1; color:var(--lp-text); font-size:calc(var(--msg-body) + .5px); font-weight:640; letter-spacing:-.025em; }
  .lp-messages-preview { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; overflow-wrap:anywhere; color:var(--lp-secondary); font-size:max(14px,calc(var(--msg-body) - 1.5px)); line-height:1.32; }
  .lp-messages-pins:not(:empty) { display:flex; gap:6px; justify-content:space-evenly; padding:4px 12px 16px; }
  .lp-messages-pins .lp-messages-pin { display:grid; grid-template-columns:auto minmax(0,auto); justify-content:center; justify-items:center; flex:1; padding:4px; border-radius:16px; }
  .lp-messages-pin .lp-messages-portrait { --size:min(19cqw,72px); grid-column:1/-1; grid-row:1; margin-bottom:7px; }
  .lp-messages-pin :is(.lp-messages-preview,time,.lp-messages-icon,.lp-messages-marker:empty) { display:none; }
  .lp-messages-pin .lp-messages-summary { min-height:0; padding:0; border:none; margin:0; grid-column:2; }
  .lp-messages-pin .lp-messages-line strong { font-size:max(14px,var(--pocket-font-md)); font-weight:540; }
  .lp-messages-dock { display:flex; align-items:center; gap:10px; padding:10px 14px 6px; }
  .lp-messages-search { flex:1; min-height:46px; padding:0 14px; gap:8px; }
  .lp-messages-search .lp-messages-icon { font-size:20px; color:var(--lp-secondary); }
  .lp-messages-search input { flex:1; width:0; min-width:0; color:inherit; border:0; background:transparent; font:inherit; font-size:var(--msg-body); min-height:40px; }
  .lp-messages-search input::placeholder,.lp-messages-inputbar textarea::placeholder { color:var(--lp-secondary); opacity:1; }
  .lp-messages-dock .lp-button-destructive { flex:1; min-width:0; }
  .lp-messages-picker :is(.lp-picker-row,.lp-message-picker-row) { min-height:58px; }
  .lp-messages-picker .lp-selected-members { max-height:120px; overflow:auto; overscroll-behavior:contain; }
  .lp-messages-picker .lp-selected-members .lp-chip { max-width:100%; white-space:normal; }
  .lp-messages-picker :is(.lp-input,.lp-identity-name) { font-size:max(15px,var(--pocket-font-md)); }
  .lp-messages-picker :is(.lp-chip,.lp-identity-meta,.lp-copy) { font-size:max(13px,var(--pocket-font-sm)); overflow-wrap:anywhere; }

  /* One fixed header and composer surround the only scrolling message log. */
  .lumiphone-shell .lp-messages-thread-head { display:grid; grid-template-columns:minmax(62px,1fr) minmax(0,2.55fr) minmax(62px,1fr); align-items:start; justify-items:center; padding:6px 14px 8px; }
  .lumiphone-shell .lp-messages-thread-head .lp-messages-pill { padding:0 8px; justify-self:start; font-size:22px; }
  .lp-messages-count { display:grid; place-items:center; min-width:21px; height:20px; padding-inline:4px; color:var(--lp-bg); background:var(--lp-text); border-radius:99px; font-size:13px; }
  .lp-messages-person { display:flex; flex-direction:column; align-items:center; max-width:100%; padding:0; background:none; border:0; color:inherit; cursor:pointer; font:inherit; border-radius:25px; }
  .lp-messages-person .lp-messages-portrait { --size:56px; }
  .lp-messages-person .lp-messages-nameplate { position:relative; gap:3px; margin-top:-3px; padding:5px 8px 5px 12px; max-width:100%; font-size:max(14px,var(--pocket-font-md)); font-weight:620; }
  .lp-messages-nameplate .lp-messages-icon { opacity:.68; }
  .lp-messages-thread .lp-reference-slot { max-height:36cqh; overflow:auto; overscroll-behavior:contain; }
  .lp-messages-log { display:flex; flex-direction:column; min-width:0; min-height:0; overflow:hidden auto; overflow-anchor:none; overscroll-behavior:contain; padding:8px 16px 14px; gap:4px; }
  .lp-messages-log > * { flex-shrink:0; min-width:0; }
  :where(.lp-messages-log) .lp-bubble {
    --fill:var(--lp-incoming); position:relative; align-self:flex-start; width:fit-content; max-width:82%; margin-top:8px;
    background:var(--fill); color:var(--lp-text); white-space:pre-wrap; overflow-wrap:anywhere; font-size:var(--msg-body); font-weight:420; letter-spacing:-.012em; line-height:1.36;
    border-radius:calc(var(--lp-bubble-radius,21px) * var(--pocket-ui-scale,1)); padding:calc(var(--lp-bubble-padding,9px) * var(--pocket-ui-scale,1)) clamp(11px,calc(14px * var(--pocket-ui-scale,1)),17px);
  }
  .lp-messages-log .lp-bubble[data-sender=persona] { --fill:var(--lp-outgoing); color:white; align-self:flex-end; }
  .lp-messages-log .lp-bubble-time:not(.lp-visually-hidden) { display:block; font-size:var(--msg-note); margin-top:4px; }
  .lp-messages-log .lp-bubble:has(.lp-message-more) { cursor:pointer; min-height:38px; }
  .lp-messages-log .lp-bubble:has(.lp-voice-message,.lp-message-photo) { width:min(82%,280px); }
  .lp-messages-log .lp-bubble[data-sender=system] { background:transparent; align-self:center; text-align:center; font-size:calc(var(--msg-note) + 1px); color:var(--lp-secondary); }
  .lp-messages-log .lp-bubble[data-burst-continuation=true] { margin-top:0; }
  .lp-messages-log .lp-messages-tail::after { content:''; position:absolute; bottom:0; left:-5px; width:min(17px,var(--lp-bubble-radius,19px)); height:18px; background:var(--fill); clip-path:path('M 6 0 Q 7 13 0 18 Q 12 18 16 10 Z'); pointer-events:none; }
  .lp-messages-log .lp-messages-tail[data-sender=persona]::after { left:auto; right:-5px; transform:scaleX(-1); }
  .lp-messages-log .lp-sticker-message .lp-sticker-caption { display:block; width:fit-content; color:var(--lp-text); background:var(--lp-bg); border-radius:12px; padding:6px 10px; }
  .lp-messages-log .lp-message-photo { border-radius:min(16px,var(--lp-bubble-radius,21px)); }
  .lp-messages-stamp,.lp-messages-receipt,.lp-messages-detail { text-align:center; color:var(--lp-secondary); font-weight:540; font-size:var(--msg-note,var(--pocket-font-sm)); line-height:1.35; }
  .lp-messages-detail { text-align:left; padding:0 4px 8px; }
  .lp-messages-stamp,.lp-messages-receipt { overflow-wrap:anywhere; border-radius:14px; padding:3px 9px; background:color-mix(in srgb,var(--lp-bg) 80%,transparent); }
  .lp-messages-stamp { align-self:center; max-width:94%; }
  .lp-messages-log .lp-bubble:has(.lp-messages-receipt) { margin-bottom:calc(var(--msg-note)*1.35 + 9px); }
  .lp-messages-receipt { position:absolute; top:calc(100% + 3px); right:0; text-transform:capitalize; width:max-content; }
  .lp-messages-receipt[data-status=failed] { color:var(--lp-destructive); }
  /* The bubble is tappable. A sibling hit area keeps the same actions discoverable on hover and keyboard focus without obscuring links or media. */
  .lp-messages-log .lp-message-more { position:absolute; left:100%; bottom:0; border:none; background:transparent; color:var(--lp-text); font:inherit; font-size:19px; line-height:1; width:34px; height:36px; padding:0; border-radius:20px; cursor:pointer; opacity:0; }
  .lp-messages-log [data-sender=persona] .lp-message-more { right:100%; left:auto; }
  .lp-messages-log :is(.lp-bubble:hover,.lp-bubble:focus-within) .lp-message-more,.lp-messages-log .lp-bubble:has(.lp-message-photo,.lp-voice-message) .lp-message-more { opacity:1; background:var(--lp-glass); }
  .lp-messages-log .lp-bubble:has(.lp-messages-love) { margin-top:16px; }
  .lp-messages-love { display:grid; place-items:center; position:absolute; right:-11px; top:-13px; width:33px; height:31px; border-radius:18px; background:var(--lp-incoming); color:#f54260; font-size:18px; border:2px solid var(--lp-bg); box-shadow:0 1px 4px #0001; }
  [data-sender=persona] .lp-messages-love { right:auto; left:-11px; }
  .lumiphone-shell .lp-sheet .lp-bubble-action.lp-messages-action::before { content:none; }
  .lp-messages-action .lp-messages-icon { width:24px; font-size:19px; color:var(--lp-label); }
  .lp-messages-log .lp-group-message { display:grid; grid-template-columns:30px minmax(0,1fr); align-items:end; align-self:flex-start; gap:8px; max-width:calc(100% - 36px); }
  .lp-messages-log .lp-group-message .lp-bubble { max-width:100%; }
  .lp-messages-log .lp-group-message .lp-bubble:has(.lp-voice-message,.lp-message-photo) { width:100%; }
  .lp-messages-log .lp-group-avatar { position:relative; width:30px; height:30px; display:grid; place-items:center; border-radius:50%; border:1px solid var(--message-accent); background:var(--lp-incoming); font-size:14px; font-weight:630; overflow:hidden; cursor:pointer; }
  .lp-messages-log .lp-group-avatar-spacer { visibility:hidden; }
  .lp-messages-log .lp-bubble-sender { display:block; min-height:26px; margin-bottom:2px; font-size:calc(var(--msg-note) + 1px); color:color-mix(in srgb,var(--message-accent) 27%,var(--lp-text)); max-width:100%; overflow-wrap:anywhere; font-weight:650; }
  .lp-messages-log .lp-group-typing { display:flex; align-items:center; gap:8px; align-self:flex-start; padding:10px 14px; border-radius:20px; background:var(--lp-incoming); color:var(--lp-secondary); font-size:max(14px,var(--pocket-font-md)); overflow-wrap:anywhere; max-width:100%; }
  .lp-messages-log .lp-bubble-pending { min-width:54px; }
  .lp-messages-log .lp-conversation-status { font-size:var(--msg-note); overflow-wrap:anywhere; color:var(--lp-secondary); }
  .lp-messages-log .lp-story-day { padding:8px; border:none; font-weight:560; }
  .lp-messages-thread .lp-compose-stack { min-width:0; background:color-mix(in srgb,var(--lp-bg) 85%,transparent); }
  .lp-messages-thread > .lp-conversation-status { justify-self:center; font-size:var(--msg-note); }
  .lp-messages-thread .lp-attach-menu { left:10px; max-width:calc(100% - 20px); max-height:max(80px,calc(100cqh - 172px)); overflow:auto; overscroll-behavior:contain; }
  .lp-messages-thread .lp-attach-menu-item { font-size:max(14px,var(--pocket-font-md)); }
  .lp-messages-thread .lp-speaker-menu { position:relative; padding:6px 14px 0; font-size:calc(var(--msg-note) + 1px); }
  .lp-messages-thread .lp-speaker-menu summary { width:fit-content; max-width:100%; padding:8px 12px; border-radius:20px; color:var(--lp-label); background:var(--msg-wash); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .lp-messages-thread .lp-speaker-menu .lp-messages-icon { display:inline-block; vertical-align:middle; margin-left:6px; transform:rotate(-90deg); }
  .lp-messages-thread .lp-speaker-menu[open] .lp-messages-icon { transform:rotate(90deg); }
  .lp-messages-thread .lp-speaker-sheet { left:10px; right:10px; bottom:100%; max-height:min(320px,45cqh); }
  .lp-messages-thread .lp-speaker-option { min-width:0; }
  .lp-messages-thread .lp-speaker-sheet strong { padding:6px 12px; }
  .lp-messages-composer { display:flex; align-items:center; padding:9px 14px 6px; gap:8px; }
  .lp-messages-composer .lp-compose-input { display:flex; align-items:center; min-width:0; gap:8px; flex:1; order:-1; }
  .lp-messages-composer .lp-compose-attach svg { width:23px; height:23px; }
  .lp-messages-composer .lp-messages-inputbar { flex:1; border-radius:24px; padding:3px 4px 3px 13px; gap:4px; }
  .lp-messages-composer .lp-messages-inputbar .lp-textarea { display:block; flex:1; min-width:0; max-height:112px; min-height:36px; resize:none; border:none; background:none; box-shadow:none; padding:7px 0; color:inherit; font:inherit; font-size:max(16px,var(--msg-body)); line-height:1.375; overflow-wrap:anywhere; }
  .lp-messages-inputbar:focus-within,.lp-messages-search:focus-within { outline:2px solid var(--lp-label); outline-offset:1px; }
  .lp-messages-composer .lp-textarea:focus-visible,.lp-messages-search input:focus-visible { outline:none; }
  .lp-messages-composer :is(.lp-messages-send,.lp-messages-generate) { flex:none; display:grid; place-items:center; border:0; padding:0; min-height:0; border-radius:50%; font-size:18px; color:white; background:var(--lp-outgoing); width:36px; height:36px; }
  .lp-messages-composer .lp-messages-generate { width:44px; height:44px; color:var(--lp-label); background:var(--msg-wash); }
  .lp-messages-composer:has(textarea:placeholder-shown) .lp-messages-send { background:var(--msg-wash); color:var(--lp-secondary); }
  .lp-messages-composer:has(textarea:placeholder-shown) .lp-messages-generate:not(.lp-reply-stop) { background:var(--lp-outgoing); color:white; }
  .lp-messages-composer .lp-reply-stop { color:var(--lp-destructive); }
  .lp-messages-composer .lp-button-icon :is(span,svg) { display:block; width:19px; height:19px; }
  @media (forced-colors:active) {
    .lp-messages-log .lp-bubble,.lp-messages-list .lp-messages-dot { border:1px solid CanvasText; }
    .lp-messages-log .lp-messages-tail::after { content:none; }
  }
  @container messages (width < 350px) {
    .lumiphone-shell .lp-messages-head { padding-inline:10px; gap:6px; }
    .lp-messages-summary { margin-left:8px; }
    .lp-messages-list .lp-messages-portrait { --size:43px; }
    .lp-messages-dock,.lp-messages-composer { padding-inline:8px; gap:5px; }
    .lp-messages-composer .lp-compose-input { gap:5px; }
    .lp-messages-dock .lp-messages-pill { padding-inline:9px; }
    .lp-messages-log { padding-inline:12px; }
  }
  @container messages (height < 590px) {
    .lp-messages-person .lp-messages-portrait { --size:40px; }
    .lumiphone-shell :is(.lp-messages-thread-head,.lp-messages-head) { padding-block:4px; }
    .lp-messages-composer { padding-block:5px; }
  }
  @container messages (height < 440px) {
    .lp-messages-person .lp-messages-portrait { display:none; }
    .lp-messages-thread-head .lp-messages-person { align-self:center; }
    .lp-messages-thread .lp-reference-slot { max-height:23cqh; }
  }
  .lp-conversation-delete-confirm { display:grid; gap:16px; font-size:13px; line-height:1.65; min-width:0; }
  .lp-conversation-delete-confirm p { margin:0; }
  .lp-conversation-delete-confirm ul { margin:0; padding-left:20px; max-height:200px; overflow:auto; }
  .lp-conversation-delete-confirm li { padding:4px 0; overflow-wrap:anywhere; }
  .lp-button-destructive { background:color-mix(in srgb,var(--lp-destructive,#ff899a) 15%,var(--lp-surface)); color:var(--lp-destructive,#ff899a); border:1px solid color-mix(in srgb,var(--lp-destructive,#ff899a) 35%,transparent); }
  .lp-reply-failure { align-self:stretch; padding:15px 16px; margin:12px 0; border:1px solid color-mix(in srgb,var(--lp-accent) 35%,var(--lp-border)); border-radius:15px; background:color-mix(in srgb,var(--lp-accent) 7%,var(--lp-surface)); color:var(--lp-text); font-size:12px; line-height:1.6; }
  .lp-reply-failure strong { display:block; font-size:13px; font-weight:600; }
  .lp-reply-failure p { margin:6px 0 10px; color:var(--lp-muted); overflow-wrap:anywhere; }
  .lp-reply-failure .lp-button { min-height:42px; font-size:12px; }
  .lp-conversation-selection-tools button:focus-visible,.lp-conversation-select input:focus-visible,.lp-reply-failure button:focus-visible { outline:2px solid var(--lp-accent); outline-offset:3px; }
`
