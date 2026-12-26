export const WEATHER_STYLES = `
  .lp-weather-sky {
    --zenith:#1256a4; --horizon:#89d9ff; --haze:#fff2be99; --ridge:#123e70;
    position:relative; isolation:isolate; overflow:hidden; color:white; text-shadow:0 1px 5px #10203c55;
    background:linear-gradient(100deg,#07204480,transparent 83%),var(--air,none),radial-gradient(ellipse 50% 72% at 78% 35%,var(--haze),transparent 82%),linear-gradient(165deg,var(--zenith) 10%,var(--horizon) 83%);
    box-shadow:inset 0 0 0 1px #ffffff29,0 4px 14px #131e341a;
  }
  .lp-weather-sky[data-condition=partly] { --zenith:#2757a4; --horizon:#98d7fb; --haze:#ffdda578; --ridge:#203969; }
  .lp-weather-sky[data-condition=cloud] { --zenith:#394c72; --horizon:#b0ccde; --haze:#fff6; --ridge:#203750; }
  .lp-weather-sky[data-condition=rain] { --zenith:#162c54; --horizon:#6588a8; --haze:#89c7ff66; --ridge:#102942; }
  .lp-weather-sky[data-condition=storm] { --zenith:#201e44; --horizon:#7e75a8; --haze:#ba9fff66; --ridge:#211c39; }
  .lp-weather-sky[data-condition=snow] { --zenith:#426295; --horizon:#c9edff; --haze:#e3faff66; --ridge:#375479; }
  .lp-weather-sky[data-condition=fog] { --zenith:#475669; --horizon:#c6d3d3; --haze:#fff5; --ridge:#374951; }
  .lp-weather-sky[data-condition=wind] { --zenith:#165673; --horizon:#80cfc7; --haze:#e3ffc755; --ridge:#104052; }
  .lp-weather-sky::before,.lp-weather-sky::after { content:''; position:absolute; inset:0; z-index:-1; pointer-events:none; }
  .lp-weather-sky::before {
    background:linear-gradient(180deg,transparent 28%,var(--ridge) 110%);
    clip-path:polygon(0 49%,12% 57%,16% 56%,28% 65%,40% 70%,57% 55%,62% 58%,74% 51%,81% 54%,96% 41%,100% 42%,100% 100%,0 100%);
  }
  .lp-weather-sky::after {
    background:linear-gradient(175deg,transparent 40%,var(--ridge) 90%);
    clip-path:polygon(0 40%,21% 56%,25% 55%,46% 72%,56% 68%,67% 70%,83% 58%,88% 61%,100% 52%,100% 100%,0 100%);
  }
  .lp-weather-hero:is([data-condition=rain],[data-condition=storm]) { --air:repeating-linear-gradient(112deg,transparent 0 12px,#daeeff24 13px,transparent 14px 23px); }
  .lp-weather-hero[data-condition=snow] { --air:radial-gradient(circle,#fff9 1px,transparent 2px) 0 0/27px 29px,radial-gradient(circle,#fff8 1px,transparent 1.5px) 3px 8px/19px 23px; }
  .lp-weather-hero[data-condition=fog] { --air:linear-gradient(178deg,transparent 38%,#ffffff42 50%,transparent 63%,#ffffff33 68%,transparent 80%); }
  .lp-weather-hero {
    container-type:inline-size; border-radius:24px; padding:clamp(16px,5cqw,24px); display:grid; align-items:center;
    grid-template:'place place' auto 'temp glyph' auto 'condition condition' auto 'range range' auto / minmax(0,1fr) 36%; gap:5px;
    overflow-wrap:anywhere; line-height:1.2;
  }
  .lp-weather-place { grid-area:place; font-size:clamp(19px,7cqw,25px); font-weight:620; letter-spacing:-.025em; }
  .lp-weather-temp { grid-area:temp; font-size:min(86px,25cqw); font-weight:280; letter-spacing:-.06em; line-height:1.1; }
  .lp-weather-temp small { font-size:.39em; line-height:2; font-weight:420; vertical-align:top; }
  .lp-weather-condition { grid-area:condition; font-weight:630; font-size:var(--suite-body,16px); }
  .lp-weather-range { grid-area:range; display:flex; align-items:baseline; justify-content:space-between; gap:4px; flex-wrap:wrap; white-space:pre-wrap; font-weight:550; font-size:var(--suite-meta,13px); }
  .lp-weather-range span { font-size:.94em; font-weight:450; color:#ffffffe8; }
  .lp-weather-glyph { display:block; width:28px; aspect-ratio:1; flex:none; color:color-mix(in srgb,var(--lp-text) 58%,#89c9ff); filter:drop-shadow(0 1px 1px #073f6a22); }
  .lp-weather-glyph svg { display:block; width:100%; height:100%; }
  .lp-weather-sky .lp-weather-glyph { color:white; filter:drop-shadow(0 4px 6px #17387933); }
  .lp-weather-hero .lp-weather-glyph { grid-area:glyph; width:100%; max-width:128px; justify-self:end; }
  .lp-weather-note { margin:0 5px; font-size:var(--suite-body,16px); color:var(--lp-secondary); line-height:1.45; white-space:pre-wrap; overflow-wrap:anywhere; }

  .lp-weather-week { container:forecast / inline-size; padding:0 clamp(10px,4cqw,18px) 4px; color:var(--lp-text); background:var(--lp-surface); border-radius:var(--lp-radius); font-size:var(--suite-body,16px); overflow-wrap:anywhere; }
  .lp-weather-week-head { display:flex; justify-content:space-between; align-items:center; gap:10px; min-height:46px; font-size:var(--suite-meta,13px); color:var(--lp-secondary); }
  .lp-weather-week-head h3 { margin:0; font-size:1em; font-weight:650; letter-spacing:.045em; text-transform:uppercase; }
  .lp-weather-day,.lp-weather-empty { border-top:1px solid var(--lp-border); }
  .lp-weather-empty { display:flex; align-items:center; gap:12px; padding:14px 0; font-size:var(--suite-meta,13px); line-height:1.5; }
  .lp-weather-summary { display:grid; grid-template-columns:3.4em 28px minmax(0,1fr) 10px; gap:clamp(5px,2cqw,11px); align-items:center; min-height:49px; padding:5px 0; cursor:pointer; list-style:none; }
  .lp-weather-summary::-webkit-details-marker { display:none; }
  .lp-weather-summary::after { content:''; width:6px; height:6px; border:solid var(--lp-secondary); border-width:0 1.5px 1.5px 0; transform:rotate(45deg); margin-bottom:3px; }
  .lp-weather-day[open] .lp-weather-summary::after { transform:rotate(225deg); margin:3px 0 0; }
  .lp-weather-summary:focus-visible { outline:2px solid var(--lp-label); border-radius:6px; }
  .lp-weather-summary:hover,.lp-weather-day[data-today] .lp-weather-day-name { color:var(--lp-label); }
  .lp-weather-summary:active { opacity:.65; }
  .lp-weather-summary strong { font-weight:580; }
  .lp-weather-day-range { display:grid; grid-template-columns:2.35em minmax(0,1fr) 2.35em; align-items:center; gap:6px; font-variant-numeric:tabular-nums; text-align:right; }
  .lp-weather-low { color:var(--lp-secondary); }
  .lp-weather-range-rail { position:relative; height:6px; border-radius:6px; background:color-mix(in srgb,var(--lp-text) 12%,transparent); }
  .lp-weather-range-rail > span { position:absolute; height:100%; border-radius:inherit; min-width:5px; }
  .lp-weather-range-rail .lp-weather-now { width:9px; height:9px; top:50%; transform:translate(-50%,-50%); background:var(--lp-text); box-shadow:0 0 0 2px var(--lp-surface); }
  .lp-weather-day-copy { padding:0 0 12px; color:var(--lp-secondary); font-size:var(--suite-meta,13px); line-height:1.45; }
  .lp-weather-day-copy p { margin:3px 0 0; }
  @container forecast (max-width:285px) {
    .lp-weather-summary { grid-template-columns:3.2em 24px minmax(0,1fr) 8px; gap:4px; font-size:14px; }
    .lp-weather-summary .lp-weather-glyph { width:24px; }
    .lp-weather-day-range { gap:4px; grid-template-columns:2em minmax(0,1fr) 2em; }
  }
  .lp-weather-editor,.lp-weather-readings { display:grid; gap:16px; min-width:0; grid-template-columns:minmax(0,1fr); }
  .lp-weather-readings { grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
  .lp-suite .lp-weather-editor .lp-label { color:var(--lp-secondary); font-size:var(--suite-meta); font-weight:560; }
  .lp-suite .lp-weather-editor :is(input,select,textarea) { font-weight:420; font-size:var(--suite-body); }
  .lp-weather-editor .lp-weather-note { font-size:var(--suite-meta); }
`
