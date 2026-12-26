export const CONTACTS_STYLES = `
  /* Keep the measured nav and search rows out of the list's scrollport. */
  .lp-suite.lp-contacts {
    --people-fill:color-mix(in srgb,var(--lp-text) 8%,var(--lp-bg));
    --people-rule:color-mix(in srgb,var(--lp-text) 14%,transparent);
    --people-inset:clamp(10px,3.8cqw,16px);
    height:100%; min-height:0; display:grid; grid-template:auto minmax(0,1fr) / minmax(0,1fr); overflow:hidden;
  }
  .lp-suite.lp-directory-browser { grid-template:auto auto minmax(0,1fr) / minmax(0,1fr) auto; }
  .lp-suite.lp-directory-browser > :is(.lp-nav,.lp-directory-sticky) { grid-column:1/-1; }
  .lp-suite.lp-contacts > .lp-content {
    position:relative; min-height:0; min-width:0; overflow:auto; overscroll-behavior:contain; scrollbar-width:thin;
    align-content:start; grid-auto-rows:max-content; overflow-wrap:anywhere; padding-bottom:28px;
  }
  .lp-suite.lp-directory-browser > .lp-content { grid-column:1; display:block; padding-top:0; scroll-padding-top:32px; }
  .lp-suite.lp-directory-browser > .lp-content:has(+ .lp-directory-index:not([hidden])) { padding-right:0; scrollbar-width:none; }
  .lp-suite .lp-directory-sticky { display:grid; grid-template-columns:minmax(0,1fr); gap:9px; padding:6px var(--suite-pad) 10px; border-bottom:1px solid var(--people-rule); }
  .lp-suite.lp-contacts input[type=search] {
    appearance:none; min-width:0; border:0; border-radius:14px; padding:8px 10px 8px 36px; min-height:42px;
    font-size:var(--suite-body); background:var(--people-fill) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238e8e93' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='10' cy='10' r='7'/%3E%3Cpath d='m15 15 6 6'/%3E%3C/svg%3E") 10px center / 19px no-repeat;
  }
  .lp-suite .lp-directory-pills { display:flex; padding:3px; gap:2px; background:var(--people-fill); border-radius:13px; }
  .lp-suite .lp-directory-pill { flex:1; min-width:0; min-height:36px; border:0; border-radius:10px; padding:5px 2px; cursor:pointer; background:none; font-family:inherit; font-size:min(var(--suite-meta),4.15cqw); font-weight:550; line-height:1.2; color:var(--lp-secondary); }
  .lp-suite .lp-directory-pill:is([aria-pressed=true],[aria-selected=true]) { background:var(--lp-surface); box-shadow:var(--lp-glass-shadow); color:var(--lp-text); font-weight:660; opacity:1; }
  .lp-suite .lp-directory-library,.lp-suite .lp-directory-pagination { display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; font-size:var(--suite-meta); }
  .lp-suite .lp-directory-link,.lp-suite .lp-directory-add,.lp-suite .lp-directory-jump { appearance:none; border:0; background:none; padding:4px 1px; min-height:42px; font:inherit; font-size:var(--suite-meta); font-weight:590; color:var(--lp-label); cursor:pointer; }
  .lp-suite .lp-directory-add { flex:none; min-width:54px; padding:7px 12px; border-radius:24px; background:color-mix(in srgb,var(--lp-accent) 14%,var(--lp-surface)); }
  .lp-suite .lp-directory-add:disabled { background:none; color:var(--lp-secondary); }
  .lp-suite .lp-directory-count { margin:0; font-size:var(--suite-meta); text-align:center; color:var(--lp-secondary); }
  .lp-suite .lp-directory-list + .lp-directory-count { padding:18px 0; }
  .lp-suite .lp-directory-list,.lp-suite .lp-directory-section { min-width:0; }
  .lp-suite .lp-directory-letter { position:sticky; top:0; z-index:1; padding:5px 0; margin:0; font-size:var(--suite-meta); line-height:1.25; font-weight:680; color:var(--lp-secondary); background:var(--lp-bg); border-bottom:1px solid var(--people-rule); }
  .lp-suite .lp-directory-index { grid-column:2; width:30px; min-height:0; overflow-y:auto; scrollbar-width:none; overscroll-behavior:contain; display:flex; flex-direction:column; justify-content:safe center; padding-block:4px; }
  .lp-suite .lp-directory-jump { flex:0 0 auto; padding:0; min-height:24px; min-width:28px; font-size:12px; font-weight:700; line-height:1; border-radius:8px; }
  .lp-suite .lp-directory-alphabet { display:flex; min-width:0; overflow-x:auto; }
  .lp-suite .lp-directory-alphabet:empty { display:none; }
  .lp-suite .lp-directory-alphabet .lp-directory-jump { min-height:32px; min-width:32px; }
  .lp-suite :is(.lp-directory-row,.lp-directory-source,.lp-directory-resume) {
    position:relative; display:flex; align-items:center; gap:11px; width:100%; min-width:0; min-height:62px; padding:9px 0; border:0; border-radius:0;
    font:inherit; text-align:left; color:var(--lp-text); background:none;
  }
  .lp-suite :is(button,label).lp-directory-row,.lp-suite :is(.lp-directory-source,.lp-directory-resume) { cursor:pointer; }
  .lp-suite .lp-directory-row + .lp-directory-row::before { content:''; position:absolute; inset:0 0 auto 54px; height:1px; background:var(--people-rule); }
  .lp-suite .lp-directory-identity { display:grid; flex:1; min-width:0; gap:2px; }
  .lp-suite .lp-directory-identity :is(strong,small) { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; line-height:1.3; }
  .lp-suite .lp-directory-identity strong { font-size:var(--suite-body); font-weight:610; letter-spacing:-.015em; }
  .lp-suite :is(.lp-directory-identity small,.lp-directory-date,.lp-directory-source-count) { color:var(--lp-secondary); font-size:var(--suite-meta); }
  .lp-suite .lp-directory-avatar {
    position:relative; display:grid; flex:none; place-items:center; width:43px; aspect-ratio:1; overflow:hidden; border-radius:50%;
    background:linear-gradient(155deg,color-mix(in srgb,var(--person-color) 54%,#69798c),color-mix(in srgb,var(--person-color) 45%,#202a43));
    font-size:16px; line-height:1; letter-spacing:-.035em; font-weight:600; color:white;
  }
  .lp-suite .lp-directory-avatar img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
  .lp-suite .lp-directory-stack { display:flex; flex:none; padding-left:10px; }
  .lp-suite .lp-directory-stack .lp-directory-avatar { width:31px; margin-left:-10px; border:2px solid var(--lp-surface); font-size:12px; }
  .lp-suite .lp-directory-here { display:inline-flex; align-items:center; gap:5px; font-weight:550; font-size:var(--suite-meta); color:var(--lp-secondary); }
  .lp-suite:not(.lp-npc-library) .lp-directory-here::before { content:''; width:7px; height:7px; background:var(--lp-success); border-radius:50%; }
  .lp-suite .lp-directory-resume { margin-bottom:8px; padding:10px; background:var(--lp-surface); border-radius:16px; box-shadow:var(--lp-glass-shadow); }
  .lp-suite .lp-directory-scene { margin-bottom:6px; background:var(--people-fill); border-radius:12px; }
  .lp-suite .lp-directory-scene > summary { padding:11px; min-height:40px; color:var(--lp-secondary); font-size:var(--suite-meta); font-weight:550; }

  .lp-suite.lp-contacts :is(.lp-bank-info,.lp-bank-bio,.lp-directory-creator,.lp-directory-sources,.lp-contact-fields,.lp-card,.lp-disclosure:not(.lp-directory-scene)) {
    margin:0; background:var(--lp-surface); border:0; box-shadow:none; border-radius:18px; min-width:0;
  }
  .lp-suite.lp-contacts :is(.lp-bank-info,.lp-bank-bio,.lp-directory-creator,.lp-card) { padding:var(--people-inset); }
  .lp-suite.lp-contacts :is(.lp-copy,.lp-section-help,.lp-field-help,.lp-control-help) { font-size:var(--suite-meta); line-height:1.45; color:var(--lp-secondary); margin:0; }
  .lp-suite.lp-contacts :is(.lp-section-label,.lp-title,.lp-disclosure:not(.lp-directory-scene) > summary,.lp-control-label) { font-size:var(--suite-body); font-weight:570; line-height:1.3; text-transform:none; letter-spacing:-.01em; }
  .lp-suite.lp-contacts .lp-field-label { font-size:var(--suite-meta); font-weight:570; line-height:1.3; text-transform:none; letter-spacing:0; }
  .lp-suite.lp-contacts .lp-button { min-width:0; min-height:44px; white-space:normal; font-size:var(--suite-meta); font-weight:600; line-height:1.28; border-radius:15px; }
  .lp-suite.lp-contacts .lp-button-quiet { color:var(--lp-label); background:var(--people-fill); border:0; }
  .lp-suite.lp-contacts .lp-button-primary { background:var(--lp-outgoing); color:white; border:0; }
  .lp-suite.lp-contacts :is(.lp-directory-creator-actions,.lp-npc-review-tools,.lp-actions,.lp-contact-roster,.lp-directory-global-search) { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
  .lp-suite.lp-contacts :is(.lp-npc-review-tools,.lp-actions,.lp-directory-creator-actions) > button { flex:1 1 105px; }
  .lp-suite .lp-directory-creator { display:grid; gap:10px; }
  .lp-suite .lp-directory-creator h2 { margin:0; font-size:calc(var(--suite-body) + 3px); }
  .lp-suite .lp-directory-global-search .lp-input { flex:1 1 135px; }
  .lp-suite .lp-directory-sources { padding-inline:var(--people-inset); }
  .lp-suite .lp-directory-source { font-size:var(--suite-body); font-weight:550; }
  .lp-suite .lp-directory-source + .lp-directory-source { border-top:1px solid var(--people-rule); }
  .lp-suite .lp-directory-chevron { font-size:23px; color:var(--lp-secondary); }
  .lp-suite .lp-bank-tags { color:var(--lp-label); font-size:var(--suite-meta); margin:0; }
  .lp-suite .lp-bank-remove { color:var(--lp-destructive); }
  .lp-suite :is(.lp-bank-hero,.lp-contact-detail,.lp-contact-photo-editor,.lp-npc-review-heading) { display:grid; gap:6px; justify-items:center; text-align:center; min-width:0; }
  .lp-suite :is(.lp-bank-hero,.lp-contact-detail,.lp-contact-photo-editor) > .lp-directory-avatar,.lp-suite.lp-bank-editor .lp-content > .lp-directory-avatar { width:clamp(84px,29cqw,118px); font-size:clamp(32px,11cqw,44px); justify-self:center; }
  .lp-suite :is(.lp-bank-hero,.lp-contact-detail,.lp-npc-review-heading) h2 { margin:3px 0 0; font-size:clamp(23px,7.6cqw,30px); line-height:1.12; font-weight:665; letter-spacing:-.035em; }
  .lp-suite .lp-bank-info { display:grid; gap:6px; }
  .lp-suite .lp-bank-info h3 { margin:0; font-size:var(--suite-meta); color:var(--lp-label); }
  .lp-suite :is(.lp-bank-info p,.lp-bank-bio) { margin:0; line-height:1.48; font-size:var(--suite-body); white-space:pre-line; }
  .lp-suite .lp-contact-shortcuts .lp-button { display:inline-flex; align-items:center; justify-content:center; gap:6px; }
  .lp-suite .lp-contact-shortcuts svg { width:21px; height:21px; }
  .lp-suite :is(.lp-contact-presence,.lp-section-body,.lp-contact-phone-profile) { display:grid; gap:9px; min-width:0; }
  .lp-suite .lp-contact-photo-editor .lp-actions { margin-top:6px; width:100%; }
  .lp-suite .lp-contact-fields { padding-inline:var(--people-inset); }
  .lp-suite.lp-contacts .lp-disclosure > :not(summary) { margin:0 var(--people-inset) 12px; }
  .lp-suite.lp-contacts .lp-contact-fields > * { padding-block:12px; }
  .lp-suite.lp-contacts .lp-contact-fields > * + * { border-top:1px solid var(--people-rule); }
  .lp-suite.lp-contacts .lp-control-row { padding-inline:0; border-radius:0; }
  .lp-suite .lp-contact-fields :is(.lp-input,.lp-textarea,.lp-select) { font-size:var(--suite-body); background:none; border:0; border-radius:6px; padding:4px 0; min-height:36px; }
  .lp-suite .lp-contact-fields .lp-textarea { resize:vertical; min-height:80px; line-height:1.4; }
  .lp-suite.lp-contacts .lp-disclosure .lp-contact-fields { padding:0; }
  .lp-suite.lp-contacts input[type=checkbox] { flex:none; width:22px; height:22px; accent-color:var(--lp-accent); cursor:pointer; }
  .lp-suite .lp-contact-members-list .lp-identity { flex:1; min-width:0; }
  .lp-suite .lp-contact-members-list .lp-identity-line { flex-direction:column; align-items:flex-start; gap:2px; }
  .lp-suite .lp-contact-members-list .lp-identity-name { font-size:var(--suite-body); }
  .lp-suite .lp-contact-members-list .lp-identity-meta { font-size:var(--suite-meta); }
  .lp-suite .lp-contact-roster p { flex:1; }
  .lp-suite.lp-contact-members .lp-actions .lp-copy { width:100%; }
  .lp-suite.lp-contact-members .lp-content { scroll-padding-bottom:62px; }
  .lp-suite.lp-contact-members .lp-content > .lp-button-primary { position:sticky; bottom:0; }
  .lp-suite :is(.lp-npc-review-photo,.lp-npc-review-placeholder) { display:grid; place-items:center; width:100%; max-height:290px; aspect-ratio:4/3; border-radius:22px; object-fit:cover; background:var(--people-fill); font-size:54px; }

  .lp-suite.lp-contacts :is(select,.lp-directory-index,.lp-field)[hidden] { display:none; }
  .lp-suite.lp-contacts :is(button,input,select,textarea,summary):focus-visible { outline:2px solid var(--lp-accent); outline-offset:-2px; }
  .lp-suite.lp-contacts :is(button:enabled,summary):active { opacity:.67; }
  @media (hover:hover) {
    .lp-suite.lp-contacts :is(button.lp-directory-row,.lp-directory-source,.lp-directory-link,.lp-directory-jump):enabled:hover,
    .lp-suite.lp-contacts label.lp-directory-row:hover { background:var(--people-fill); }
  }
  @container handset (max-width:310px) {
    .lp-suite .lp-directory-pill { font-size:12px; }
    .lp-suite .lp-directory-library { gap:0; }
    .lp-suite .lp-directory-library .lp-directory-link { font-size:12px; }
    .lp-suite .lp-directory-row { gap:7px; }
    .lp-suite .lp-directory-index { width:25px; }
    .lp-suite .lp-directory-index .lp-directory-jump { min-width:24px; }
    .lp-suite.lp-contacts .lp-contact-shortcuts > button { flex-basis:80px; padding-inline:4px; }
    .lp-suite .lp-directory-row .lp-directory-avatar { width:36px; font-size:14px; }
    .lp-suite .lp-directory-stack .lp-directory-avatar:not(:first-child) { display:none; }
    .lp-suite.lp-contacts .lp-directory-global-search .lp-input { flex-basis:100%; }
  }
`
