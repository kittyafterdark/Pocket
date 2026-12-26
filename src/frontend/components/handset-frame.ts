/** Hardware only. The inner display owns clipping; side keys never intercept input. */
export function handsetFrame(selector: string): string {
  return `
  ${selector} {
    --lp-metal-hi:color-mix(in srgb,var(--lp-bezel) 33%,white);
    --lp-metal-lo:color-mix(in srgb,var(--lp-bezel) 49%,black);
    --lp-key:linear-gradient(to bottom,var(--lp-metal-lo),var(--lp-metal-hi) 6%,var(--lp-bezel) 18% 80%,var(--lp-metal-lo));
    box-sizing:border-box; position:relative; isolation:isolate; overflow:visible;
    padding:var(--lp-edge); border-radius:var(--lp-corner);
    background:linear-gradient(108deg,#ffffff70,transparent 11% 88%,#ffffff52),
      linear-gradient(to bottom,var(--lp-metal-hi),var(--lp-bezel) 2%,var(--lp-metal-lo) 6%,var(--lp-metal-hi) 10%,var(--lp-bezel) 14%,var(--lp-metal-lo) 34%,var(--lp-bezel) 56%,var(--lp-metal-hi) 77%,var(--lp-bezel) 91%,var(--lp-metal-lo) 95%,var(--lp-metal-hi) 99%,var(--lp-bezel));
    box-shadow:inset 0 0 0 1px var(--lp-metal-lo),inset 0 0 0 2px #ffffff48,0 0 0 1px #050508b8,0 3px 4px #0004,0 16px 28px -11px #0006,0 34px 50px -21px var(--lp-shadow,#0006);
  }
  ${selector}::before {
    content:''; position:absolute; inset:4px; z-index:-1; pointer-events:none;
    border-radius:calc(var(--lp-corner) - 4px); background:#050507;
    box-shadow:0 0 0 1px #0009,inset 0 0 0 1px #0f0f12,inset 0 0 0 2px #ffffff16;
  }
  ${selector}::after {
    content:''; position:absolute; inset:0 -3px; pointer-events:none;
    background:var(--lp-key) left top 19% / 3px 4%,var(--lp-key) left top 29% / 3px 7.8%,
      var(--lp-key) left top 40% / 3px 7.8%,var(--lp-key) right top 34% / 3px 12%;
    background-repeat:no-repeat; filter:drop-shadow(0 1px 1px #0004);
  }`
}
