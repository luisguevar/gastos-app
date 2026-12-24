// Estilos aislados del rediseño azul (bajo .vlt-shell). Fijo en modo claro.
// Navbar flotante tipo rail, hero dentro de un card con filtros, hover y tooltips.
export const styles = `
.vlt-shell{
  --vlt-screen:#eef3fc; --vlt-surface:#ffffff; --vlt-surface-2:#eef3fb;
  --vlt-ink:#121f38; --vlt-muted:#6c7c99; --vlt-faint:#9aa7c2; --vlt-line:#e9eff8;
  --vlt-primary:#2f6bff; --vlt-primary-soft:#e8f0ff; --vlt-track:#eef3fb; --vlt-ctl-hover:#e3eaf6;
  --vlt-good:#17a35b; --vlt-bad:#e2574c;
  --vlt-g1:#4178ff; --vlt-g2:#2450d8;
  --vlt-shadow:0 16px 36px rgba(28,52,120,.14); --vlt-shadow-sm:0 10px 28px rgba(28,52,120,.06);
  --vlt-nav-shadow:0 14px 34px rgba(28,52,120,.18);
  font-family:var(--font-nunito),ui-rounded,system-ui,sans-serif;
  color:var(--vlt-ink); font-weight:600; background:var(--vlt-screen); min-height:100vh;
}
.vlt-shell *{box-sizing:border-box}
.vlt-shell .tnum{font-variant-numeric:tabular-nums}

/* ===== navbar flotante (rail) ===== */
.vlt-nav{position:fixed;z-index:60;left:50%;bottom:16px;transform:translateX(-50%);
  display:flex;align-items:center;gap:4px;background:var(--vlt-surface);
  border-radius:999px;padding:8px 10px;box-shadow:var(--vlt-nav-shadow)}
.vlt-nav .logo{display:none}
.vlt-nav .brandname{display:none}
.vlt-nav .me{display:none;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;
  background:linear-gradient(135deg,#dbe7ff,#bcd1ff);color:var(--vlt-primary);font-weight:900;font-size:16px}
.vlt-nav a{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
  width:52px;height:50px;border-radius:15px;color:var(--vlt-faint);text-decoration:none;
  font-size:9.5px;font-weight:800;transition:background .15s,color .15s}
.vlt-nav a .lblx{display:none}
.vlt-nav a:hover{color:var(--vlt-ink);background:var(--vlt-surface-2)}
.vlt-nav a.active{color:var(--vlt-primary);background:var(--vlt-primary-soft)}

/* ===== contenido ===== */
.vlt-main{padding:16px 14px 104px}
.vlt{max-width:460px;margin:0 auto;display:flex;flex-direction:column;gap:16px}

/* hero dentro de un card con barra de filtros */
.vlt-herobox{background:var(--vlt-surface);border-radius:26px;padding:16px;box-shadow:var(--vlt-shadow-sm)}
.vlt-hbar{display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap}
.vlt-hi{font-size:13px;font-weight:700;color:var(--vlt-muted)}
.vlt-hi b{display:block;font-size:21px;font-weight:900;color:var(--vlt-ink);letter-spacing:-.01em}
.vlt-hbar .vlt-hi{margin-right:auto}
.vlt-controls{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.vlt-ctl{display:inline-flex;align-items:center;gap:6px;background:var(--vlt-surface-2);border-radius:999px;
  padding:8px 13px;font-size:12.5px;font-weight:800;color:var(--vlt-ink);text-decoration:none;transition:.15s;cursor:pointer}
.vlt-ctl:hover{background:var(--vlt-ctl-hover)}
.vlt-ctl .lead,.vlt-ctl .chev{color:var(--vlt-muted);display:inline-flex}
.vlt-bell{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;
  background:var(--vlt-surface-2);color:var(--vlt-muted);cursor:pointer;transition:.15s}
.vlt-bell:hover{background:var(--vlt-ctl-hover);color:var(--vlt-ink)}
.vlt-dd{position:relative}
.vlt-dd>summary{list-style:none;outline:none}
.vlt-dd>summary::-webkit-details-marker{display:none}
.vlt-dd>summary::marker{content:""}
.vlt-dd[open]>summary{background:var(--vlt-ctl-hover)}
.vlt-badge{width:7px;height:7px;border-radius:50%;background:var(--vlt-primary);display:inline-block;margin-left:2px}
.vlt-menu{position:absolute;top:calc(100% + 8px);right:0;z-index:30;background:var(--vlt-surface);border-radius:14px;
  box-shadow:0 16px 36px rgba(28,52,120,.18);padding:6px;min-width:168px;display:flex;flex-direction:column;gap:2px;border:1px solid var(--vlt-line)}
.vlt-menu a{padding:9px 12px;border-radius:10px;font-size:13px;font-weight:800;color:var(--vlt-ink);text-decoration:none;transition:background .12s,color .12s}
.vlt-menu a:hover{background:var(--vlt-surface-2)}
.vlt-menu a.on{color:var(--vlt-primary);background:var(--vlt-primary-soft)}
.vlt-menu.grid{display:grid;grid-template-columns:1fr 1fr;gap:5px;min-width:248px}
.vlt-menu.grid a{text-align:center;justify-content:center;background:var(--vlt-surface-2)}
.vlt-menu.grid a:hover{background:var(--vlt-ctl-hover)}
.vlt-menu.grid a.on{background:var(--vlt-primary-soft);color:var(--vlt-primary)}
/* periodo: presets + calendario */
.vlt-pmenu{position:absolute;top:calc(100% + 8px);right:0;z-index:30;background:var(--vlt-surface);border-radius:16px;
  box-shadow:0 18px 40px rgba(28,52,120,.2);padding:8px;width:300px;border:1px solid var(--vlt-line)}
@media (max-width:620px){.vlt-pmenu{width:min(300px,86vw)}}
.vlt-pre{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:8px}
.vlt-pre button{padding:9px;border:0;background:var(--vlt-surface-2);border-radius:10px;font-family:inherit;font-weight:800;font-size:12.5px;color:var(--vlt-ink);cursor:pointer;transition:background .12s,color .12s}
.vlt-pre button:hover{background:var(--vlt-ctl-hover)}
.vlt-pre button.on{background:var(--vlt-primary-soft);color:var(--vlt-primary)}
.vlt-cal{border-top:1px solid var(--vlt-line);padding-top:8px}
.vlt-calhead{display:flex;align-items:center;justify-content:space-between;padding:2px 4px 8px}
.vlt-calhead b{font-size:13.5px;font-weight:900;color:var(--vlt-ink)}
.vlt-calnav{display:flex;gap:4px}
.vlt-calnav button{width:26px;height:26px;border:0;background:var(--vlt-surface-2);border-radius:8px;color:var(--vlt-muted);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:.12s}
.vlt-calnav button:hover{background:var(--vlt-ctl-hover);color:var(--vlt-ink)}
.vlt-calgrid{display:grid;grid-template-columns:repeat(7,1fr);gap:3px}
.vlt-day{aspect-ratio:1;border:0;background:transparent;border-radius:50%;font-family:inherit;font-weight:800;font-size:12px;color:var(--vlt-ink);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .1s}
.vlt-day:hover:not(.fut):not(.pad){background:var(--vlt-surface-2)}
.vlt-day.pad{visibility:hidden;cursor:default}
.vlt-day.fut{color:var(--vlt-faint);cursor:not-allowed;opacity:.45}
.vlt-day.inr{background:var(--vlt-primary-soft);border-radius:4px;color:var(--vlt-primary)}
.vlt-day.sel{background:var(--vlt-primary);color:#fff}
.vlt-calhint{text-align:center;font-size:10.5px;color:var(--vlt-faint);font-weight:700;margin-top:8px}

/* hero carrusel */
.vlt-herorow{display:flex;gap:13px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:2px;margin:0}
.vlt-herorow::-webkit-scrollbar{height:0}
.vlt-hero{scroll-snap-align:start;flex:0 0 86%;min-width:0;position:relative;overflow:hidden;border-radius:22px;
  padding:20px;color:#fff;background:linear-gradient(135deg,var(--vlt-g1),var(--vlt-g2));
  box-shadow:var(--vlt-shadow);transition:transform .18s,box-shadow .18s}
.vlt-hero:hover{transform:translateY(-3px);box-shadow:0 22px 46px rgba(28,52,120,.22)}
.vlt-hero.alt{background:linear-gradient(135deg,#19b6d8,#0e6aa8)}
.vlt-hero.cobrar{background:linear-gradient(135deg,#17c3a3,#0d8f74)}
.vlt-hero.credito{background:linear-gradient(135deg,#f3a52f,#d9770f)}
.vlt-foot{position:relative;z-index:1;margin-top:14px;font-size:12.5px;font-weight:800;opacity:.95;display:flex;align-items:center;gap:5px}
.vlt-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 33%,rgba(255,255,255,.18) 50%,transparent 67%);transform:translateX(-130%);animation:vltsheen 3.6s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.vlt-hero::after{display:none}}
@keyframes vltsheen{0%{transform:translateX(-130%)}62%,100%{transform:translateX(240%)}}
.vlt-lab{position:relative;z-index:1;font-size:13px;font-weight:700;opacity:.92}
.vlt-big{position:relative;z-index:1;font-size:36px;font-weight:900;letter-spacing:-.025em;line-height:1;margin:8px 0 10px}
.vlt-meta{position:relative;z-index:1;display:flex;align-items:center;gap:9px;font-size:13px;font-weight:700;opacity:.95}
.vlt-pill{display:inline-flex;align-items:center;gap:4px;background:rgba(255,255,255,.2);border-radius:999px;padding:4px 10px;font-weight:800;font-size:12.5px}
.vlt-spark{position:relative;z-index:1;width:100%;height:40px;margin-top:12px;display:block}
.vlt-hspark{position:relative;z-index:1;display:flex;align-items:flex-end;gap:2px;height:42px;margin-top:12px}
.vlt-hspark span{flex:1;min-width:0;background:rgba(255,255,255,.5);border-radius:3px 3px 1px 1px;min-height:3px;transition:background .15s}
.vlt-hero:hover .vlt-hspark span{background:rgba(255,255,255,.68)}
.vlt-hero.add{flex-basis:116px;flex-direction:column;align-items:center;justify-content:center;gap:8px;
  color:var(--vlt-primary);background:var(--vlt-surface-2);border:2px dashed #cdd9ee;box-shadow:none;
  font-weight:800;font-size:13px;text-decoration:none;display:flex}
.vlt-hero.add:hover{transform:translateY(-3px);box-shadow:var(--vlt-shadow-sm)}
.vlt-hero.add::after{display:none}
.vlt-plus{width:46px;height:46px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center}
.vlt-dots{display:flex;gap:6px;justify-content:center;margin-top:12px}
.vlt-dots i{width:7px;height:7px;border-radius:50%;background:#c6d2e8}
.vlt-dots i.on{background:var(--vlt-primary);width:19px;border-radius:4px}

/* card */
.vlt-card{background:var(--vlt-surface);border-radius:24px;padding:18px;box-shadow:var(--vlt-shadow-sm);transition:box-shadow .18s}
.vlt-card:hover{box-shadow:0 18px 40px rgba(28,52,120,.13)}
.vlt-h4{font-size:15px;font-weight:900;display:flex;justify-content:space-between;align-items:center;color:var(--vlt-ink)}
.vlt-see{font-size:12.5px;font-weight:800;color:var(--vlt-primary);display:inline-flex;align-items:center;gap:4px;text-decoration:none;transition:.15s}
.vlt-see:hover{opacity:.72}
.vlt-sub{font-size:12px;color:var(--vlt-muted);font-weight:700;margin-top:1px}
.vlt-empty{font-size:13px;color:var(--vlt-faint);font-weight:700}

/* dona */
.vlt-donarow{display:flex;align-items:center;gap:16px;margin-top:14px}
.vlt-dona{width:112px;height:112px;border-radius:50%;flex:none;position:relative}
.vlt-dona::after{content:"";position:absolute;inset:16px;border-radius:50%;background:var(--vlt-surface)}
.vlt-dona b{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:1;font-size:15px;font-weight:900;color:var(--vlt-ink)}
.vlt-dona b small{font-size:10px;font-weight:800;color:var(--vlt-muted)}
.vlt-dona-wrap{width:112px;height:112px;flex:none;position:relative}
.vlt-dsvg{width:100%;height:100%;display:block;overflow:visible}
.vlt-dona-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none}
.vlt-dona-center b{font-size:15px;font-weight:900;color:var(--vlt-ink)}
.vlt-dona-center small{font-size:10px;font-weight:800;color:var(--vlt-muted)}
.vlt-dtip{position:absolute;transform:translate(-50%,-135%);background:var(--vlt-ink);color:#fff;font-size:10.5px;font-weight:800;padding:5px 9px;border-radius:9px;white-space:nowrap;pointer-events:none;z-index:9;box-shadow:0 6px 16px rgba(0,0,0,.2)}
.vlt-leg{flex:1;display:flex;flex-direction:column;gap:4px;min-width:0}
.vlt-lrow{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:800;padding:5px 8px;border-radius:9px;margin:0 -8px;transition:background .15s}
.vlt-lrow:hover{background:var(--vlt-surface-2)}
.vlt-d{width:10px;height:10px;border-radius:3px;flex:none}
.vlt-nm{color:var(--vlt-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vlt-am{margin-left:auto;color:var(--vlt-muted);font-weight:800;white-space:nowrap}

/* barras + tooltip */
.vlt-bars{display:flex;align-items:flex-end;gap:5px;height:104px;margin-top:16px}
.vlt-bcol{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;justify-content:flex-end;height:100%;cursor:default}
.vlt-bk{width:100%;border-radius:5px 5px 2px 2px;background:var(--vlt-surface-2);transition:filter .15s}
.vlt-bk.on{background:linear-gradient(180deg,var(--vlt-g1),var(--vlt-g2))}
.vlt-bcol:hover .vlt-bk{filter:brightness(.92)}
.vlt-bcol:hover .vlt-bk.on{filter:brightness(1.08)}
.vlt-bm{font-size:9px;font-weight:800;color:var(--vlt-faint)}
.vlt-bcol.on .vlt-bm{color:var(--vlt-primary)}
.vlt-tip{position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%) translateY(4px);
  background:var(--vlt-ink);color:#fff;font-size:10.5px;font-weight:800;padding:5px 9px;border-radius:9px;
  white-space:nowrap;opacity:0;pointer-events:none;transition:.15s;z-index:8;box-shadow:0 6px 16px rgba(0,0,0,.2)}
.vlt-tip::after{content:"";position:absolute;top:100%;left:50%;transform:translateX(-50%);border:5px solid transparent;border-top-color:var(--vlt-ink)}
.vlt-bcol:hover .vlt-tip{opacity:1;transform:translateX(-50%) translateY(0)}

/* lista */
.vlt-mv{display:flex;align-items:center;gap:11px;padding:9px 10px;margin:0 -10px;border-radius:12px;
  text-decoration:none;color:inherit;transition:background .15s}
.vlt-mv:hover{background:var(--vlt-surface-2)}
.vlt-ci{width:40px;height:40px;border-radius:12px;background:var(--vlt-primary-soft);color:var(--vlt-primary);display:flex;align-items:center;justify-content:center;flex:none}
.vlt-t{flex:1;min-width:0}
.vlt-t b{font-weight:800;font-size:13.5px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vlt-t small{color:var(--vlt-faint);font-weight:700;font-size:11.5px}
.vlt-m{font-weight:900;font-size:14px;white-space:nowrap}
.vlt-pager{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:14px}
.vlt-pg{min-width:30px;height:30px;border-radius:9px;border:none;cursor:pointer;font:inherit;background:var(--vlt-surface-2);display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:800;color:var(--vlt-muted);padding:0 7px;text-decoration:none;transition:.15s}
.vlt-pg:hover{background:#dde6f4;color:var(--vlt-ink)}
.vlt-pg.on{background:var(--vlt-primary);color:#fff}
.vlt-pg.off{opacity:.4;pointer-events:none}
.vlt-note{text-align:center;font-size:11px;color:var(--vlt-faint);font-weight:700}
.vlt-fab{position:fixed;z-index:70;right:20px;bottom:20px;width:56px;height:56px;border-radius:20px;
  background:linear-gradient(135deg,var(--vlt-g1),var(--vlt-g2));color:#fff;display:flex;align-items:center;justify-content:center;
  box-shadow:0 12px 26px rgba(47,107,255,.5);text-decoration:none;transition:transform .15s,box-shadow .15s}
.vlt-fab:hover{transform:translateY(-2px);box-shadow:0 16px 32px rgba(47,107,255,.6)}
.vlt-mnav{display:none}

/* ===== angosto: barra de filtros en 2 lineas ===== */
@media (max-width:620px){
  .vlt-hbar .vlt-hi{margin-right:0;width:100%}
  .vlt-controls{width:100%}
}

/* presupuesto + cuentas */
.vlt-budgrid{display:flex;align-items:center;gap:18px;margin-top:14px}
.vlt-ring{width:104px;height:104px;border-radius:50%;flex:none;position:relative}
.vlt-ring::after{content:"";position:absolute;inset:13px;border-radius:50%;background:var(--vlt-surface)}
.vlt-ringc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:1}
.vlt-ringc b{font-size:22px;font-weight:900;color:var(--vlt-ink)}
.vlt-ringc small{font-size:10px;font-weight:800;color:var(--vlt-muted)}
.vlt-budlines{flex:1;display:flex;flex-direction:column;gap:7px;min-width:0}
.vlt-budrow{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:13px;font-weight:800;color:var(--vlt-ink)}
.vlt-budrow .mut{color:var(--vlt-muted);font-weight:700}
.vlt-bignum{font-size:28px;font-weight:900;letter-spacing:-.01em;margin:6px 0 8px;color:var(--vlt-ink)}
.vlt-bcat{display:flex;align-items:center;gap:11px;padding:8px 0}
.vlt-bcat .vlt-ci{width:34px;height:34px;border-radius:10px}
.vlt-bcatb{flex:1;min-width:0}
.vlt-bcatl{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.vlt-bcatn{font-weight:800;font-size:13px;color:var(--vlt-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vlt-bcata{font-size:11.5px;color:var(--vlt-muted);font-weight:700;white-space:nowrap}
.vlt-bcata b{color:var(--vlt-ink)}
.vlt-track{height:7px;border-radius:5px;background:var(--vlt-surface-2);overflow:hidden;margin-top:6px}
.vlt-track>span{display:block;height:100%;border-radius:5px}
.vlt-bpct{width:42px;text-align:right;font-weight:900;font-size:13px}
.vlt-bcat.g .vlt-bpct{color:var(--vlt-good)}
.vlt-bcat.g .vlt-track>span{background:linear-gradient(90deg,#22c55e,#16a34a)}
.vlt-bcat.a .vlt-bpct{color:#b45309}
.vlt-bcat.a .vlt-track>span{background:linear-gradient(90deg,#f59e0b,#b45309)}
.vlt-bcat.r .vlt-bpct{color:var(--vlt-bad)}
.vlt-bcat.r .vlt-track>span{background:linear-gradient(90deg,#f87171,#dc2626)}

/* cards desplegables (details) */
.vlt-coll{padding:0;overflow:hidden}
.vlt-collsum{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 18px;cursor:pointer}
.vlt-collsum::-webkit-details-marker{display:none}
.vlt-collhead{display:flex;flex-direction:column;gap:2px;min-width:0}
.vlt-collt{font-size:15px;font-weight:900;color:var(--vlt-ink)}
.vlt-collmeta{font-size:12.5px;font-weight:700;color:var(--vlt-muted)}
.vlt-collchev{color:var(--vlt-muted);transition:transform .18s;flex:none}
.vlt-coll[open] .vlt-collchev{transform:rotate(180deg)}
.vlt-collbody{padding:2px 18px 16px}

/* ver más + modal */
.vlt-vermas{display:inline-block;margin-top:10px;font-size:12.5px;font-weight:800;color:var(--vlt-primary);cursor:pointer}
.vlt-vermas:hover{opacity:.72}
.vlt-mtoggle{position:absolute;width:0;height:0;opacity:0;pointer-events:none}
.vlt-modal{display:none;position:fixed;inset:0;z-index:200;align-items:center;justify-content:center;padding:20px}
.vlt-mtoggle:checked + .vlt-modal{display:flex}
.vlt-modal-bg{position:absolute;inset:0;background:rgba(16,28,60,.45);cursor:pointer}
.vlt-modal-card{position:relative;z-index:1;background:var(--vlt-surface);border-radius:22px;width:min(460px,100%);max-height:84vh;overflow-y:auto;overflow-x:hidden;box-shadow:0 30px 70px rgba(16,28,60,.4);padding:20px}
.vlt-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:6px}
.vlt-modal-t{font-size:16px;font-weight:900;color:var(--vlt-ink)}
.vlt-modal-x{width:34px;height:34px;border-radius:50%;background:var(--vlt-surface-2);display:flex;align-items:center;justify-content:center;color:var(--vlt-muted);cursor:pointer;flex:none}
.vlt-modal-x:hover{background:var(--vlt-ctl-hover);color:var(--vlt-ink)}
.vlt-modal-body{margin-top:8px}
.vlt-category-modal .vlt-modal-card{width:min(760px,100%)}
.vlt-exp{display:grid;grid-template-columns:232px 1fr;gap:20px;margin-top:6px}
@media (max-width:640px){.vlt-exp{grid-template-columns:1fr}}
.vlt-exp-filters{display:flex;flex-direction:column;gap:14px}
.vlt-fgroup{display:flex;flex-direction:column;gap:6px}
.vlt-flabel{font-size:10px;font-weight:900;color:var(--vlt-faint);text-transform:uppercase;letter-spacing:.04em}
.vlt-dates{display:flex;flex-direction:column;gap:6px}
.vlt-dates input{appearance:none;-webkit-appearance:none;background:var(--vlt-surface-2);border:0;border-radius:10px;padding:9px 11px;font-family:inherit;font-size:12.5px;font-weight:700;color:var(--vlt-ink);width:100%}
.vlt-search-input{appearance:none;-webkit-appearance:none;background:var(--vlt-surface-2);border:0;border-radius:10px;padding:9px 11px;font-family:inherit;font-size:12.5px;font-weight:700;color:var(--vlt-ink);width:100%}
.vlt-search-input::placeholder{color:var(--vlt-faint);font-weight:600}
.vlt-list-search{margin:2px 0 10px}
.vlt-search-wrap{position:relative;display:flex;align-items:center}
.vlt-search-ic{position:absolute;left:11px;color:var(--vlt-faint);pointer-events:none}
.vlt-search-pl{padding-left:33px}
.vlt-check{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:var(--vlt-ink);cursor:pointer;padding:3px 0}
.vlt-check input{width:16px;height:16px;accent-color:var(--vlt-primary);cursor:pointer;flex:none}
.vlt-checklist{display:flex;flex-direction:column;gap:2px;max-height:150px;overflow-y:auto;padding-right:4px}
.vlt-clearf{align-self:flex-start;border:0;background:var(--vlt-surface-2);border-radius:10px;padding:8px 12px;font-family:inherit;font-size:12px;font-weight:800;color:var(--vlt-primary);cursor:pointer}
.vlt-clearf:hover{background:var(--vlt-ctl-hover)}
.vlt-exp-chart{min-width:0}
.vlt-exp-total{font-size:24px;font-weight:900;letter-spacing:-.01em;margin-bottom:8px;color:var(--vlt-ink)}
.vlt-ms{position:relative}
.vlt-ms-trigger{list-style:none;display:flex;align-items:center;gap:8px;background:var(--vlt-surface-2);border-radius:12px;padding:10px 13px;font-size:13px;font-weight:800;color:var(--vlt-ink);cursor:pointer}
.vlt-ms-txt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vlt-ms-preview{color:var(--vlt-primary);font-weight:800}
.vlt-ms-trigger::-webkit-details-marker{display:none}
.vlt-ms[open] .vlt-ms-trigger{border-radius:12px 12px 0 0}
.vlt-ms-count{color:var(--vlt-primary)}
.vlt-ms-chev{color:var(--vlt-muted);transition:transform .15s;flex:none}
.vlt-ms[open] .vlt-ms-chev{transform:rotate(180deg)}
.vlt-ms-list{background:var(--vlt-surface-2);border-radius:0 0 12px 12px;padding:2px 13px 10px;max-height:168px;overflow-y:auto;display:flex;flex-direction:column;gap:1px}
.vlt-seg2{display:flex;gap:4px;background:var(--vlt-surface-2);border-radius:999px;padding:4px}
.vlt-seg2 button{flex:1;border:0;background:transparent;font-family:inherit;padding:8px;border-radius:999px;font-size:12.5px;font-weight:800;color:var(--vlt-muted);cursor:pointer;transition:background .15s,color .15s}
.vlt-seg2 button.on{background:var(--vlt-primary);color:#fff}
.vlt-chips2{display:flex;flex-wrap:wrap;gap:6px}
.vlt-chips2 button{border:0;padding:7px 12px;border-radius:999px;background:var(--vlt-surface-2);font-family:inherit;font-size:12px;font-weight:800;color:var(--vlt-ink);cursor:pointer;transition:background .15s,color .15s}
.vlt-chips2 button:hover{background:var(--vlt-ctl-hover)}
.vlt-chips2 button.on{background:var(--vlt-primary-soft);color:var(--vlt-primary)}

/* ===== desktop ===== */
@media (min-width:900px){
  .vlt-nav{left:18px;right:auto;top:50%;bottom:auto;transform:translateY(-50%);flex-direction:column;justify-content:flex-start;
    border-radius:26px;padding:14px 10px;gap:6px}
  .vlt-nav .logo{display:flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:14px;color:#fff;margin-bottom:10px;background:linear-gradient(135deg,var(--vlt-g1),var(--vlt-g2))}
  .vlt-nav .brandname{display:block;font-size:9.5px;font-weight:900;color:var(--vlt-ink);text-align:center;line-height:1.1;margin:-4px 0 10px;letter-spacing:.01em}
  .vlt-nav a{width:66px;height:62px;font-size:10px}
  .vlt-nav a .lblx{display:block}
  .vlt-nav .me{display:flex;margin-top:8px}
  .vlt-main{padding:26px 28px 26px 124px}
  .vlt{max-width:1080px;display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start;
    grid-template-areas:
      "hero hero"
      "dona side"
      "list bars"
      "list pay"
      "note note"}
  .vlt-herobox{grid-area:hero}
  .vlt-herorow{overflow:visible}
  .vlt-hero{flex:1 1 0}
  .vlt-hero.add{flex:0 0 160px}
  .vlt-dots{display:none}
  .vlt-dona-card{grid-area:dona}
  .vlt-bars-card{grid-area:bars}
  .vlt-cuentas-card{grid-area:side}
  .vlt-presup-card{grid-area:side}
  .vlt-list-card{grid-area:list}
  .vlt-pay-card{grid-area:pay}
  .vlt-note{grid-area:note}
  .vlt-rec-card{grid-area:note}
  .vlt-big{font-size:40px}
  .vlt-fab{right:28px;bottom:28px;width:60px;height:60px}
}

/* pestañas Resumen / Movimientos (solo móvil) */
.vlt-tabr{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
.vlt-tabs{display:none}
@media (max-width:899px){
  .vlt-tabs{display:flex;gap:4px;background:var(--vlt-surface);border-radius:999px;padding:4px;box-shadow:var(--vlt-shadow-sm)}
  .vlt-tabs label{flex:1;text-align:center;padding:10px;border-radius:999px;font-weight:800;font-size:13px;color:var(--vlt-muted);cursor:pointer;transition:background .15s,color .15s}
  .vlt:has(#vlt-res:checked) .vlt-tabs label[for="vlt-res"],
  .vlt:has(#vlt-mov:checked) .vlt-tabs label[for="vlt-mov"]{background:var(--vlt-primary);color:#fff}
  .vlt:has(#vlt-mov:checked) .vlt-resumen{display:none}
  .vlt:has(#vlt-res:checked) .vlt-list-card{display:none}

  /* nav compacto mobile */
  .vlt-nav{display:none}
  .vlt-fab{display:none}
  .vlt-mnav{position:fixed;z-index:60;left:50%;bottom:16px;transform:translateX(-50%);
    display:flex;align-items:center;gap:10px;background:var(--vlt-surface);
    border-radius:999px;padding:8px 12px;box-shadow:var(--vlt-nav-shadow)}
  .vlt-mnav-item{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
    width:78px;height:50px;border-radius:999px;color:var(--vlt-faint);text-decoration:none;
    font-size:11px;font-weight:800;cursor:pointer;list-style:none;background:transparent;border:none}
  .vlt-mnav-item::-webkit-details-marker{display:none}
  .vlt-mnav-item.active{color:var(--vlt-primary);background:var(--vlt-primary-soft)}
  .vlt-mnav-fab{display:flex;align-items:center;justify-content:center;width:54px;height:54px;border-radius:18px;flex:none;
    background:linear-gradient(135deg,var(--vlt-g1),var(--vlt-g2));color:#fff;text-decoration:none;
    box-shadow:0 10px 22px rgba(47,107,255,.45);transition:transform .15s}
  .vlt-mnav-fab:active{transform:scale(.94)}
  .vlt-mnav-more{position:relative}
  .vlt-mnav-more[open] > .vlt-mnav-item{color:var(--vlt-primary);background:var(--vlt-primary-soft)}
  .vlt-mnav-pop{position:absolute;bottom:62px;right:-4px;min-width:196px;
    background:var(--vlt-surface);border-radius:18px;padding:8px;box-shadow:0 22px 46px rgba(16,28,60,.26);
    display:flex;flex-direction:column;gap:2px;animation:vltpop .14s ease}
  .vlt-mnav-pop a{display:flex;align-items:center;gap:12px;padding:11px 13px;border-radius:12px;
    color:var(--vlt-ink);text-decoration:none;font-size:14px;font-weight:800}
  .vlt-mnav-pop a:hover{background:var(--vlt-surface-2)}
  @keyframes vltpop{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
}

/* exploradores: mes y cuentas */
.vlt-month-modal .vlt-modal-card,.vlt-accounts-modal .vlt-modal-card{width:min(760px,100%)}
.vlt-exp-metrics{display:flex;gap:10px;margin-bottom:16px}
.vlt-expm{flex:1;background:var(--vlt-surface-2);border-radius:12px;padding:10px 13px;display:flex;flex-direction:column;gap:2px}
.vlt-expm small{font-size:11px;color:var(--vlt-muted);font-weight:700}
.vlt-expm b{font-size:16px;color:var(--vlt-ink)}
.vlt-mbars{display:flex;align-items:flex-end;gap:10px;height:210px;padding-top:6px}
.vlt-mbar{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;height:100%}
.vlt-mbar-track{flex:1;width:100%;max-width:40px;display:flex;align-items:flex-end;background:var(--vlt-track);border-radius:8px;overflow:hidden}
.vlt-mbar-fill{width:100%;background:linear-gradient(180deg,var(--vlt-g1),var(--vlt-g2));border-radius:8px 8px 0 0;min-height:3px;transition:height .2s}
.vlt-mbar-v{font-size:10px;font-weight:800;color:var(--vlt-ink)}
.vlt-mbar-l{font-size:11px;font-weight:700;color:var(--vlt-muted)}
.vlt-acc-list{display:flex;flex-direction:column;gap:6px}
.vlt-acc-row{display:flex;align-items:center;gap:11px;padding:9px 11px;background:var(--vlt-surface-2);border-radius:12px}
.vlt-acc-av{width:32px;height:32px;border-radius:50%;background:var(--vlt-primary);color:#fff;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center;flex:0 0 auto}
.vlt-acc-nm{flex:1;min-width:0;display:flex;flex-direction:column;font-weight:800;font-size:13px;color:var(--vlt-ink)}
.vlt-acc-nm small{font-weight:700;font-size:11px;color:var(--vlt-muted)}
.vlt-acc-am{font-weight:800;font-size:13px;color:var(--vlt-ink);white-space:nowrap}
.vlt-acc-am small{font-weight:700;color:var(--vlt-muted)}

.vlt-consumos-modal .vlt-modal-card{width:min(760px,100%)}
.vlt-exp-list{display:flex;flex-direction:column;gap:5px;max-height:440px;overflow-y:auto;overflow-x:hidden;padding-right:4px}

/* scrolls del explorador: filas sin desborde + barra fina */
.vlt-exp-list .vlt-mv{margin:0;padding:9px 11px}
.vlt-exp-list,.vlt-ms-list,.vlt-modal-card{scrollbar-width:thin;scrollbar-color:rgba(47,107,255,.32) transparent}
.vlt-exp-list::-webkit-scrollbar,.vlt-ms-list::-webkit-scrollbar,.vlt-modal-card::-webkit-scrollbar{width:9px;height:9px}
.vlt-exp-list::-webkit-scrollbar-track,.vlt-ms-list::-webkit-scrollbar-track,.vlt-modal-card::-webkit-scrollbar-track{background:transparent}
.vlt-exp-list::-webkit-scrollbar-thumb,.vlt-ms-list::-webkit-scrollbar-thumb,.vlt-modal-card::-webkit-scrollbar-thumb{background:rgba(47,107,255,.3);border-radius:999px;border:2px solid transparent;background-clip:padding-box}
.vlt-exp-list::-webkit-scrollbar-thumb:hover,.vlt-ms-list::-webkit-scrollbar-thumb:hover,.vlt-modal-card::-webkit-scrollbar-thumb:hover{background:rgba(47,107,255,.55);background-clip:padding-box}

/* ===== formularios (alta/edición) ===== */
.vlt-form{display:flex;flex-direction:column;gap:15px}
.vlt-frow{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media (max-width:460px){.vlt-frow{grid-template-columns:1fr}}
.vlt-fld{display:flex;flex-direction:column;gap:7px;min-width:0}
.vlt-input{width:100%;background:var(--vlt-surface-2);border:1.5px solid transparent;border-radius:12px;padding:11px 13px;font:inherit;font-size:14px;font-weight:700;color:var(--vlt-ink);outline:none;transition:border-color .15s,background .15s}
.vlt-input:focus{border-color:var(--vlt-primary);background:var(--vlt-surface)}
.vlt-input::placeholder{color:var(--vlt-faint);font-weight:600}
select.vlt-input{appearance:none;-webkit-appearance:none;cursor:pointer;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%237c89a8' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;padding-right:36px}
.vlt-amount{display:flex;align-items:center;gap:9px;background:var(--vlt-surface-2);border:1.5px solid transparent;border-radius:14px;padding:8px 14px;transition:border-color .15s,background .15s}
.vlt-amount:focus-within{border-color:var(--vlt-primary);background:var(--vlt-surface)}
.vlt-amount .cur{font-size:17px;font-weight:800;color:var(--vlt-muted)}
.vlt-amount input{flex:1;min-width:0;border:none;background:transparent;outline:none;font:inherit;font-size:25px;font-weight:900;color:var(--vlt-ink);letter-spacing:-.01em}
.vlt-chips{display:flex;flex-wrap:wrap;gap:7px}
.vlt-chip{display:inline-flex;align-items:center;gap:6px;border:1.5px solid transparent;background:var(--vlt-surface-2);color:var(--vlt-muted);border-radius:999px;padding:7px 12px;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;transition:background .15s,color .15s,border-color .15s}
.vlt-chip:hover{color:var(--vlt-ink)}
.vlt-chip.on{background:var(--vlt-primary-soft);border-color:var(--vlt-primary);color:var(--vlt-primary)}
.vlt-chip .ic{display:flex;align-items:center}
.vlt-addrow{display:flex;gap:8px}
.vlt-addbtn{border:1.5px solid transparent;background:var(--vlt-surface-2);color:var(--vlt-primary);border-radius:12px;padding:0 15px;font:inherit;font-weight:800;font-size:12.5px;cursor:pointer;white-space:nowrap;transition:background .15s}
.vlt-addbtn:hover:not(:disabled){background:var(--vlt-primary-soft)}
.vlt-addbtn:disabled{opacity:.4;cursor:default}
.vlt-checkrow{display:flex;align-items:center;gap:11px;background:var(--vlt-surface-2);border-radius:12px;padding:12px 14px;font-size:14px;font-weight:800;color:var(--vlt-ink);cursor:pointer}
.vlt-checkrow input{width:18px;height:18px;accent-color:var(--vlt-primary);cursor:pointer}
.vlt-submit{width:100%;border:none;border-radius:14px;padding:14px;margin-top:4px;background:linear-gradient(135deg,var(--vlt-g1),var(--vlt-g2));color:#fff;font:inherit;font-size:15px;font-weight:900;cursor:pointer;transition:transform .15s,box-shadow .15s;box-shadow:0 10px 24px rgba(47,107,255,.35)}
.vlt-submit:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 14px 28px rgba(47,107,255,.45)}
.vlt-submit:disabled{opacity:.5;cursor:default}
.vlt-ferr{font-size:13px;font-weight:700;color:var(--vlt-bad)}

/* ===== página consumos ===== */
.vlt-page-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:2px}
.vlt-page-t{font-size:22px;font-weight:900;color:var(--vlt-ink)}
.vlt-page-sub{font-size:13px;font-weight:700;color:var(--vlt-muted);margin-top:2px}
.vlt-hact{display:flex;gap:8px;flex-wrap:wrap}
.vlt-btn{display:inline-flex;align-items:center;gap:6px;border:none;border-radius:12px;padding:10px 15px;font:inherit;font-size:13px;font-weight:800;cursor:pointer;transition:transform .12s,box-shadow .12s,background .15s}
.vlt-btn-pri{background:linear-gradient(135deg,var(--vlt-g1),var(--vlt-g2));color:#fff;box-shadow:0 8px 20px rgba(47,107,255,.32)}
.vlt-btn-pri:hover{transform:translateY(-1px)}
.vlt-btn-ghost{background:var(--vlt-surface-2);color:var(--vlt-primary)}
.vlt-btn-ghost:hover{background:var(--vlt-primary-soft)}
.vlt-sumrow{display:flex;flex-wrap:wrap;gap:14px 26px}
.vlt-sumi{display:flex;flex-direction:column;gap:2px}
.vlt-sumi small{font-size:10.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--vlt-muted)}
.vlt-sumi b{font-size:18px;font-weight:900;color:var(--vlt-ink)}
.vlt-sumi.bad b{color:var(--vlt-bad)}
.vlt-sumi.good b{color:var(--vlt-good)}


.vlt-seg{display:flex;gap:3px;background:var(--vlt-surface-2);border-radius:999px;padding:3px}
.vlt-seg button{border:none;background:transparent;border-radius:999px;padding:7px 13px;font:inherit;font-size:12.5px;font-weight:800;color:var(--vlt-muted);cursor:pointer;transition:background .15s,color .15s}
.vlt-seg button.on{background:var(--vlt-surface);color:var(--vlt-primary);box-shadow:var(--vlt-shadow-sm)}
.vlt-fsel{width:auto;min-width:0;padding-top:9px;padding-bottom:9px;font-size:12.5px}

















.vlt-pager2{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;padding-top:14px;border-top:1px solid var(--vlt-surface-2);font-size:12.5px;font-weight:700;color:var(--vlt-muted)}
.vlt-pager2 .btns{display:flex;gap:8px}
.vlt-pager2 button{border:1.5px solid transparent;background:var(--vlt-surface-2);border-radius:10px;padding:7px 13px;font:inherit;font-size:12.5px;font-weight:800;color:var(--vlt-ink);cursor:pointer}
.vlt-pager2 button:disabled{opacity:.4;cursor:default}
.vlt-confirm-actions{display:flex;gap:10px;margin-top:16px}
.vlt-confirm-actions button{flex:1;border-radius:12px;padding:12px;font:inherit;font-weight:800;font-size:14px;cursor:pointer;border:none}
.vlt-cancel{background:var(--vlt-surface-2);color:var(--vlt-muted)}
.vlt-danger{background:linear-gradient(135deg,#f87171,#dc2626);color:#fff}
.vlt-preview{background:var(--vlt-surface-2);border-radius:12px;padding:11px 13px;margin-top:12px}
.vlt-preview .pv-top{display:flex;justify-content:space-between;gap:10px;align-items:baseline}
.vlt-preview b{font-size:14px;font-weight:800;color:var(--vlt-ink)}
.vlt-preview small{font-size:11.5px;color:var(--vlt-muted);font-weight:700}
.vlt-overlay{position:relative}
.vlt-overlay.pending > .wrap{opacity:.5;pointer-events:none;transition:opacity .15s}
.vlt-spin{position:absolute;inset:0;display:flex;align-items:flex-start;justify-content:center;padding-top:70px;z-index:5}
.vlt-spin i{width:34px;height:34px;border-radius:50%;border:3px solid var(--vlt-surface-2);border-top-color:var(--vlt-primary);animation:vltsp .7s linear infinite}
@keyframes vltsp{to{transform:rotate(360deg)}}

/* ===== página presupuestos ===== */
.vlt-monthnav{display:flex;align-items:center;gap:8px}
.vlt-monthnav a{display:flex;width:36px;height:36px;align-items:center;justify-content:center;border-radius:12px;background:var(--vlt-surface-2);color:var(--vlt-muted);text-decoration:none;transition:background .15s,color .15s}
.vlt-monthnav a:hover{background:var(--vlt-primary-soft);color:var(--vlt-primary)}
.vlt-monthnav .lbl{min-width:140px;text-align:center;font-size:14px;font-weight:800;color:var(--vlt-ink)}
.vlt-softpill{background:var(--vlt-primary-soft);color:var(--vlt-primary);border-radius:999px;padding:3px 9px;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.04em}
.vlt-btotal{display:inline-flex;align-items:center;gap:8px;background:var(--vlt-surface-2);border:1.5px solid transparent;border-radius:14px;padding:6px 14px;margin-top:6px;transition:border-color .15s,background .15s}
.vlt-btotal:focus-within{border-color:var(--vlt-primary);background:var(--vlt-surface)}
.vlt-btotal .cur{font-size:15px;font-weight:800;color:var(--vlt-muted)}
.vlt-btotal input{width:120px;border:none;background:transparent;outline:none;font:inherit;font-size:24px;font-weight:900;color:var(--vlt-ink);text-align:right;letter-spacing:-.01em}
.vlt-obar{height:12px;border-radius:999px;background:var(--vlt-track);overflow:hidden;margin-top:16px}
.vlt-obar>span{display:block;height:100%;border-radius:999px}
.vlt-proj{display:flex;align-items:center;gap:8px;margin-top:12px;font-size:13px;font-weight:700;color:var(--vlt-muted)}
.vlt-projpill{border-radius:999px;padding:4px 10px;font-size:11px;font-weight:800;white-space:nowrap}
.vlt-projpill.ok{background:var(--vlt-primary-soft);color:var(--vlt-primary)}
.vlt-projpill.bad{background:rgba(226,87,76,.14);color:var(--vlt-bad)}
.vlt-brow{display:flex;flex-wrap:wrap;align-items:center;gap:10px 12px;padding:12px 0;border-bottom:1px dashed var(--vlt-track)}
.vlt-brow:last-child{border-bottom:none}
.vlt-brow-body{flex:1 1 220px;min-width:0}
.vlt-brow-top{display:flex;align-items:center;gap:8px}
.vlt-brow-nm{font-weight:800;font-size:13.5px;color:var(--vlt-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vlt-tagmini{border:1.5px solid transparent;background:var(--vlt-surface-2);color:var(--vlt-muted);border-radius:999px;padding:2px 8px;font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap}
.vlt-brow-meta{font-size:11.5px;color:var(--vlt-muted);font-weight:700;margin-top:5px}
.vlt-brow-meta b{color:var(--vlt-ink)}
.vlt-brow-edit{display:flex;align-items:center;gap:10px}
.vlt-ineh{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:800;color:var(--vlt-muted)}
.vlt-pctin{width:60px;text-align:right;padding:8px 10px}
.vlt-amtin{width:104px;text-align:right;padding:8px 10px}
.vlt-bfoot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-top:16px;padding-top:16px;border-top:1px solid var(--vlt-surface-2);font-size:13px;font-weight:700;color:var(--vlt-muted)}
.vlt-bfoot b{color:var(--vlt-ink)}
.vlt-bfoot .over{color:var(--vlt-bad);font-weight:800}
.vlt-collbtn{display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;background:none;border:none;cursor:pointer;padding:12px 2px;font:inherit;font-size:13px;font-weight:800;color:var(--vlt-muted);transition:color .15s}
.vlt-collbtn:hover{color:var(--vlt-ink)}
.vlt-collbtn .chev{transition:transform .18s}
.vlt-collbtn.open .chev{transform:rotate(180deg)}
.vlt-btn-sm{padding:9px 13px;font-size:12.5px}

/* ===== etiquetas ===== */
.vlt-taggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}
.vlt-tagcard{display:flex;flex-direction:column;gap:3px;background:var(--vlt-surface);border-radius:16px;padding:15px 16px;text-decoration:none;box-shadow:var(--vlt-shadow-sm);transition:transform .12s,box-shadow .12s}
.vlt-tagcard:hover{transform:translateY(-2px);box-shadow:var(--vlt-shadow)}
.vlt-tagcard .nm{font-weight:800;font-size:13.5px;color:var(--vlt-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vlt-tagcard .am{font-size:19px;font-weight:900;color:var(--vlt-primary);letter-spacing:-.01em}
.vlt-tagcard .ct{font-size:11.5px;font-weight:700;color:var(--vlt-muted)}
.vlt-back{display:inline-block;font-size:12px;font-weight:800;color:var(--vlt-muted);text-decoration:none;text-transform:uppercase;letter-spacing:.06em;margin-bottom:2px}
.vlt-back:hover{color:var(--vlt-primary)}

/* ===== configuración ===== */
.vlt-tabs2{display:flex;gap:4px;border-bottom:2px solid var(--vlt-surface-2);margin-bottom:18px;flex-wrap:wrap}
.vlt-tabs2 button{border:none;background:none;border-bottom:2px solid transparent;margin-bottom:-2px;padding:10px 14px;font:inherit;font-size:13px;font-weight:800;color:var(--vlt-muted);cursor:pointer;transition:color .15s,border-color .15s}
.vlt-tabs2 button.on{color:var(--vlt-primary);border-bottom-color:var(--vlt-primary)}
.vlt-tabs2 button:hover{color:var(--vlt-ink)}
.vlt-mgr{display:flex;flex-direction:column;gap:14px}
.vlt-mgr-form{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.vlt-mlist{display:flex;flex-direction:column;list-style:none;margin:0;padding:0}
.vlt-mrow{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px dashed var(--vlt-track)}
.vlt-mrow:last-child{border-bottom:none}
.vlt-mname{flex:1;min-width:0;display:flex;align-items:center;gap:6px}
.vlt-mname .nm{font-weight:700;font-size:14px;color:var(--vlt-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vlt-mname .nm.off{color:var(--vlt-muted);text-decoration:line-through}
.vlt-mcol{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.vlt-mcol .sub{font-size:11px;color:var(--vlt-muted);font-weight:700}
.vlt-iconbtn{display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:10px;background:var(--vlt-surface-2);color:var(--vlt-primary);border:1.5px solid transparent;cursor:pointer;flex:0 0 auto;transition:border-color .15s}
.vlt-iconbtn:hover{border-color:var(--vlt-primary)}
.vlt-iconbtn:disabled{opacity:.5;cursor:default}
.vlt-iconwrap{position:relative;flex:0 0 auto}
.vlt-iconpop{position:absolute;left:0;top:calc(100% + 6px);z-index:50;display:grid;grid-template-columns:repeat(6,1fr);gap:3px;width:248px;background:var(--vlt-surface);border-radius:14px;padding:8px;box-shadow:0 20px 44px rgba(16,28,60,.26)}
.vlt-iconpop button{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:9px;border:none;background:none;color:var(--vlt-muted);cursor:pointer;transition:background .15s,color .15s}
.vlt-iconpop button:hover{background:var(--vlt-surface-2);color:var(--vlt-ink)}
.vlt-iconpop button.on{background:var(--vlt-primary-soft);color:var(--vlt-primary)}
.vlt-togglebtn{flex:0 0 auto;border-radius:10px;border:1.5px solid transparent;padding:6px 11px;font:inherit;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.03em;cursor:pointer;transition:all .15s}
.vlt-togglebtn:disabled{opacity:.5;cursor:default}
.vlt-togglebtn.active{background:var(--vlt-surface-2);color:var(--vlt-muted)}
.vlt-togglebtn.active:hover:not(:disabled){color:var(--vlt-bad)}
.vlt-togglebtn.inactive{border-color:var(--vlt-primary);color:var(--vlt-primary)}
.vlt-togglebtn.inactive:hover:not(:disabled){background:var(--vlt-primary-soft)}
.vlt-editrow{display:flex;align-items:center;gap:6px;flex:1;min-width:0}
.vlt-iconic{border:none;background:none;color:var(--vlt-faint);cursor:pointer;padding:3px;border-radius:7px;transition:color .15s,background .15s;flex:0 0 auto}
.vlt-iconic:hover{color:var(--vlt-primary);background:var(--vlt-surface-2)}
.vlt-iconic.ok{color:var(--vlt-good)}
.vlt-cfg-sub{font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--vlt-muted);margin-bottom:10px}

.vlt-fab,.vlt-mnav-fab{border:none;cursor:pointer;font:inherit}

.vlt-nav a.vlt-nav-dis{opacity:.45;pointer-events:none;color:var(--vlt-faint)}
.vlt-mnav-pop a.dis{opacity:.5;pointer-events:none}
.vlt-mnav-pop a.dis .pronto{margin-left:auto;font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;background:var(--vlt-surface-2);color:var(--vlt-muted);border-radius:999px;padding:2px 7px}

/* ===== cuentas ===== */
.vlt-persongrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.vlt-personcard{display:flex;align-items:center;gap:12px;background:var(--vlt-surface);border-radius:16px;padding:13px 16px;text-decoration:none;box-shadow:var(--vlt-shadow-sm);transition:transform .12s,box-shadow .12s}
.vlt-personcard:hover{transform:translateY(-2px);box-shadow:var(--vlt-shadow)}
.vlt-personcard .amt{margin-left:auto;text-align:right;display:flex;flex-direction:column;gap:1px;white-space:nowrap}
.vlt-personcard .amt b{font-size:17px;font-weight:900;color:var(--vlt-primary);letter-spacing:-.01em}
.vlt-personcard .amt b.paid{color:var(--vlt-good)}
.vlt-personcard .amt small{font-size:11px;font-weight:700;color:var(--vlt-muted)}

/* campana (placeholder) */
.vlt-belldd{position:relative}
.vlt-belldd summary{list-style:none;cursor:pointer}
.vlt-belldd summary::-webkit-details-marker{display:none}
.vlt-bellpop{position:absolute;right:0;top:calc(100% + 8px);z-index:40;width:224px;background:var(--vlt-surface);border-radius:14px;padding:14px;box-shadow:0 20px 44px rgba(16,28,60,.22)}
.vlt-bellpop .t{font-weight:900;font-size:13px;color:var(--vlt-ink);margin-bottom:4px}
.vlt-bellpop p{margin:0;font-size:12.5px;font-weight:700;color:var(--vlt-muted);line-height:1.5}
.vlt-bellpop p b{color:var(--vlt-primary)}

.vlt-seg a{border:none;background:transparent;border-radius:999px;padding:7px 13px;font:inherit;font-size:12.5px;font-weight:800;color:var(--vlt-muted);cursor:pointer;text-decoration:none;transition:background .15s,color .15s}
.vlt-seg a.on{background:var(--vlt-surface);color:var(--vlt-primary);box-shadow:var(--vlt-shadow-sm)}
.vlt-controls .vlt-tipo{background:var(--vlt-surface-2)}
.vlt-loading .vlt-card,.vlt-loading .vlt-herorow{opacity:.55;pointer-events:none;transition:opacity .15s}

/* cuentas archivadas */
.vlt-archsec{margin-top:2px}
.vlt-archsum{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;font-size:13px;font-weight:800;color:var(--vlt-muted);padding:10px 2px;transition:color .15s}
.vlt-archsum:hover{color:var(--vlt-ink)}
.vlt-archsum::-webkit-details-marker{display:none}
.vlt-archsum .chev{margin-left:0;transition:transform .18s}
.vlt-archsec[open] .vlt-archsum .chev{transform:rotate(180deg)}
.vlt-personcard.arch{opacity:.7;box-shadow:none;background:var(--vlt-surface-2)}
.vlt-personcard.arch:hover{opacity:1}

/* medios de pago (card) */
.vlt-paylist{display:flex;flex-direction:column;gap:13px;margin-top:10px}
.vlt-payrow{display:flex;align-items:center;gap:11px}
.vlt-payrow .vlt-ci{flex:0 0 auto}
.vlt-payb{flex:1;min-width:0}
.vlt-payhead{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.vlt-payname{font-weight:800;font-size:13px;color:var(--vlt-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vlt-payhead b{font-weight:800;font-size:13px;color:var(--vlt-ink);white-space:nowrap}
.vlt-payrow .vlt-track{margin-top:6px}

.vlt-legpct{color:var(--vlt-muted);font-weight:700;font-size:11px}
.vlt-estlist{display:flex;flex-direction:column;gap:14px;margin-top:12px}
.vlt-estrow .vlt-track{margin-top:6px}

.vlt-paysub{display:flex;flex-direction:column;gap:3px;margin-top:8px}
.vlt-paysubrow{display:flex;justify-content:space-between;gap:8px;font-size:11.5px;font-weight:700;color:var(--vlt-muted);padding-left:14px;position:relative}
.vlt-paysubrow::before{content:"";position:absolute;left:3px;top:50%;width:5px;height:5px;border-radius:50%;background:var(--vlt-faint);transform:translateY(-50%)}
.vlt-paysubrow span:last-child{color:var(--vlt-ink);white-space:nowrap}

/* ===== rediseño /expenses ===== */
.vlt-xsum{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.vlt-xtile{background:var(--vlt-surface);border-radius:16px;padding:16px 18px;box-shadow:var(--vlt-shadow-sm);display:flex;flex-direction:column;gap:5px}
.vlt-xtile small{font-size:10.5px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;color:var(--vlt-faint)}
.vlt-xtile b{font-size:21px;font-weight:900;color:var(--vlt-ink);letter-spacing:-.01em}
.vlt-xtile.primary{background:linear-gradient(135deg,#2f6bff,#1e55e6)}
.vlt-xtile.primary small{color:rgba(255,255,255,.8)}
.vlt-xtile.primary b{color:#fff}
.vlt-xtile.muted b{color:var(--vlt-faint)}
.vlt-xtile.bad b{color:#dc2626}
.vlt-xtile.good b{color:#16a34a}
.vlt-xrow{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.vlt-xsearch{position:relative;flex:1;min-width:190px}
.vlt-xsearch svg{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:var(--vlt-faint);pointer-events:none}
.vlt-xsearch input{width:100%;border:0;background:var(--vlt-surface-2);border-radius:12px;padding:12px 14px 12px 38px;font:inherit;font-size:13.5px;font-weight:600;color:var(--vlt-ink)}
.vlt-xsearch input::placeholder{color:var(--vlt-faint);font-weight:600}
.vlt-xctl{display:inline-flex;align-items:center;gap:7px;background:var(--vlt-surface-2);border:0;border-radius:12px;padding:11px 14px;font:inherit;font-size:13px;font-weight:800;color:var(--vlt-ink);cursor:pointer}
.vlt-xctl:hover{background:var(--vlt-ctl-hover)}
.vlt-xctl .lead{color:var(--vlt-muted);display:inline-flex}
.vlt-xctl .chev{color:var(--vlt-faint);display:inline-flex;margin-left:1px}
.vlt-xbadge{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:var(--vlt-primary);color:#fff;font-size:10.5px;font-weight:900}
.vlt-xpmenu{position:absolute;top:calc(100% + 8px);right:0;z-index:30;background:var(--vlt-surface);border-radius:16px;box-shadow:0 18px 40px rgba(28,52,120,.2);padding:10px;width:min(300px,86vw)}
.vlt-xchips{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:12px}
.vlt-xchip{display:inline-flex;align-items:center;gap:7px;background:var(--vlt-primary-soft);color:var(--vlt-primary);border-radius:999px;padding:6px 7px 6px 12px;font-size:12px;font-weight:800}
.vlt-xchip b{font-weight:900}
.vlt-xchip .x{display:inline-flex;align-items:center;justify-content:center;width:17px;height:17px;border-radius:999px;background:rgba(47,107,255,.18);cursor:pointer;border:0;color:inherit;font-size:12px;line-height:1;padding:0}
.vlt-xclear{background:none;border:0;font:inherit;font-size:12px;font-weight:800;color:var(--vlt-faint);cursor:pointer;text-decoration:underline;margin-left:2px}
.vlt-xpanel{margin-top:14px;padding-top:14px;border-top:1px solid var(--vlt-track);display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
.vlt-xfield{display:flex;flex-direction:column;gap:6px;min-width:0}
.vlt-xfield>label{font-size:10.5px;font-weight:900;letter-spacing:.04em;text-transform:uppercase;color:var(--vlt-faint)}
.vlt-xfield select{appearance:none;-webkit-appearance:none;border:0;background:var(--vlt-surface-2);border-radius:11px;padding:11px 32px 11px 13px;font:inherit;font-size:13px;font-weight:700;color:var(--vlt-ink);cursor:pointer}
.vlt-xday{display:flex;align-items:center;justify-content:space-between;padding:14px 12px 8px}
.vlt-xday .d{font-size:12.5px;font-weight:900;color:var(--vlt-muted)}
.vlt-xday .sub{font-size:12px;font-weight:800;color:var(--vlt-faint)}
.vlt-xitem{display:flex;align-items:center;gap:13px;padding:11px 12px;border-radius:14px;transition:background .12s}
.vlt-xitem:hover{background:var(--vlt-surface-2)}
.vlt-xmain{display:flex;align-items:center;gap:13px;flex:1;min-width:0;border:0;background:none;padding:0;font:inherit;text-align:left;cursor:pointer}
.vlt-xic{width:40px;height:40px;border-radius:12px;background:var(--vlt-surface-2);display:flex;align-items:center;justify-content:center;color:var(--vlt-primary);flex:0 0 auto}
.vlt-xitem.loan .vlt-xic{background:#eaf6ef;color:#16a34a}
.vlt-xbody{flex:1;min-width:0}
.vlt-xtitle{font-size:14px;font-weight:800;color:var(--vlt-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vlt-xmeta{font-size:11.5px;font-weight:700;color:var(--vlt-faint);margin-top:3px;display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.vlt-xtag{background:var(--vlt-surface-2);color:var(--vlt-muted);border-radius:6px;padding:2px 7px;font-size:10.5px;font-weight:800}
.vlt-xitem:hover .vlt-xtag{background:var(--vlt-surface)}
.vlt-xpill{display:inline-flex;align-items:center;gap:4px;border:0;border-radius:999px;padding:5px 11px;font:inherit;font-size:11px;font-weight:800;cursor:pointer;flex:0 0 auto}
.vlt-xpill.pend{background:#fde8e8;color:#dc2626}
.vlt-xpill.paid{background:#eaf6ef;color:#16a34a}
.vlt-xpill.skip{background:var(--vlt-surface-2);color:var(--vlt-muted)}
.vlt-xpill:disabled{opacity:.6;cursor:default}
.vlt-xamt{font-size:15px;font-weight:900;color:var(--vlt-ink);font-variant-numeric:tabular-nums;flex:0 0 auto}
.vlt-xright{display:flex;align-items:center;gap:10px;flex:0 0 auto}
.vlt-xitem.loan .vlt-xamt{color:var(--vlt-primary)}
.vlt-xmenuwrap{position:relative;flex:0 0 auto}
.vlt-xkebab{width:30px;height:30px;border-radius:9px;border:0;background:transparent;color:var(--vlt-faint);cursor:pointer;font-size:18px;line-height:1;display:flex;align-items:center;justify-content:center}
.vlt-xkebab:hover{background:var(--vlt-surface);color:var(--vlt-ink)}
.vlt-xmenu{position:absolute;right:0;top:calc(100% + 4px);z-index:45;background:var(--vlt-surface);border-radius:12px;box-shadow:0 18px 40px rgba(28,52,120,.2);padding:6px;min-width:150px;display:flex;flex-direction:column}
.vlt-xmenu button{border:0;background:none;text-align:left;padding:9px 12px;border-radius:9px;font:inherit;font-size:13px;font-weight:700;color:var(--vlt-ink);cursor:pointer}
.vlt-xmenu button:hover{background:var(--vlt-surface-2)}
.vlt-xmenu button.del{color:#dc2626}
.vlt-xbackdrop{position:fixed;inset:0;z-index:44}
@media(max-width:620px){
.vlt-xrow .vlt-seg{flex:1 1 auto}
.vlt-xsearch{flex:1 1 100%;order:-1}
.vlt-xctl{flex:1 1 auto;justify-content:center}
.vlt-xitem{gap:11px;padding:10px 8px}
.vlt-xic{width:36px;height:36px}
.vlt-xmeta{flex-wrap:nowrap}
.vlt-xmeta>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.vlt-xright{flex-direction:column;align-items:flex-end;gap:3px}
.vlt-xpill{padding:3px 9px;font-size:10px}
.vlt-xamt{font-size:14.5px}
.vlt-xkebab{width:26px;height:26px}
}


/* ===== rediseño forms gasto/cuenta ===== */
.vlt-xf-hero{background:var(--vlt-surface-2);border-radius:18px;padding:18px 16px 16px;text-align:center}
.vlt-xf-hl{font-size:10.5px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;color:var(--vlt-faint);display:block;margin-bottom:6px}
.vlt-xf-amt{display:flex;justify-content:center;align-items:baseline;gap:8px}
.vlt-xf-amt .cur{font-size:22px;font-weight:800;color:#9fb0cc}
.vlt-xf-amt input{border:0;background:transparent;font:inherit;font-weight:900;font-size:44px;line-height:1.05;color:var(--vlt-ink);width:min(230px,56vw);text-align:center;letter-spacing:-.02em;font-variant-numeric:tabular-nums;outline:none}
.vlt-xf-amt input::placeholder{color:#c3cfe3}
.vlt-xf-dateinput{appearance:none;-webkit-appearance:none;display:block;margin:12px auto 0;background:var(--vlt-surface);border:0;border-radius:999px;padding:9px 15px;font:inherit;font-size:12.5px;font-weight:800;color:var(--vlt-muted);box-shadow:var(--vlt-shadow-sm);cursor:pointer;text-align:center}
.vlt-xf-dateinput::-webkit-calendar-picker-indicator{margin-left:6px;opacity:.55;cursor:pointer}
.vlt-xf-select{position:relative}
.vlt-xf-select select{appearance:none;-webkit-appearance:none;width:100%;border:0;background:var(--vlt-surface-2);border-radius:12px;padding:13px 40px 13px 14px;font:inherit;font-size:13.5px;font-weight:700;color:var(--vlt-ink);cursor:pointer}
.vlt-xf-select .chev{position:absolute;right:14px;top:50%;transform:translateY(-50%);color:var(--vlt-faint);pointer-events:none}
.vlt-xf-select+.vlt-xf-select{margin-top:8px}
.vlt-xf-switch{display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--vlt-surface-2);border-radius:14px;padding:13px 15px;cursor:pointer;position:relative}
.vlt-xf-switch .lab{display:flex;flex-direction:column;gap:2px;text-align:left}
.vlt-xf-switch .lab b{font-size:13.5px;font-weight:800;color:var(--vlt-ink)}
.vlt-xf-switch .lab small{font-size:11.5px;font-weight:600;color:var(--vlt-faint)}
.vlt-xf-check{position:absolute;opacity:0;width:0;height:0;pointer-events:none}
.vlt-xf-toggle{width:46px;height:27px;border-radius:999px;background:#cfd8ea;position:relative;transition:background .15s;flex:0 0 auto}
.vlt-xf-toggle::after{content:"";position:absolute;top:3px;left:3px;width:21px;height:21px;border-radius:50%;background:#fff;box-shadow:0 2px 5px rgba(0,0,0,.2);transition:transform .15s}
.vlt-xf-check:checked~.vlt-xf-toggle{background:var(--vlt-primary)}
.vlt-xf-check:checked~.vlt-xf-toggle::after{transform:translateX(19px)}
.vlt-xf-footer{position:sticky;bottom:0;margin:12px -20px -20px;padding:14px 20px calc(14px + env(safe-area-inset-bottom));background:var(--vlt-surface);border-top:1px solid var(--vlt-track)}
.vlt-xf-footer .vlt-submit{margin:0}


/* ===== date-picker claro + menú usuario + logout ===== */
.vlt-xf-datechip{display:inline-flex;align-items:center;gap:8px;background:var(--vlt-surface);border-radius:999px;padding:9px 15px;font-size:12.5px;font-weight:800;color:var(--vlt-muted);box-shadow:var(--vlt-shadow-sm);cursor:pointer;list-style:none;white-space:nowrap}
.vlt-xf-datechip svg{color:var(--vlt-faint)}
.vlt-datedd{position:relative;display:inline-block;margin-top:12px}
.vlt-datedd>summary{list-style:none;outline:none}
.vlt-datedd>summary::-webkit-details-marker{display:none}
.vlt-datepop{position:absolute;top:calc(100% + 8px);left:50%;transform:translateX(-50%);z-index:40;background:var(--vlt-surface);border-radius:16px;box-shadow:0 18px 40px rgba(28,52,120,.2);padding:10px 12px;width:min(290px,78vw);border:1px solid var(--vlt-line);text-align:left}
.vlt-caldow{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin:2px 0 4px}
.vlt-caldow span{text-align:center;font-size:10px;font-weight:900;color:var(--vlt-faint)}
.vlt-usermenu{position:relative;display:none;margin-top:8px}
@media(min-width:900px){.vlt-usermenu{display:block}}
.vlt-usermenu>summary{list-style:none;outline:none;cursor:pointer}
.vlt-usermenu>summary::-webkit-details-marker{display:none}
.vlt-usermenu>summary.me{display:flex;margin-top:0}
.vlt-usermenu-pop{position:absolute;left:calc(100% + 14px);bottom:0;min-width:190px;z-index:70;background:var(--vlt-surface);border-radius:16px;padding:8px;box-shadow:0 22px 46px rgba(16,28,60,.26);border:1px solid var(--vlt-line);animation:vltpop .14s ease}
.vlt-usermenu-head{font-size:10px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;color:var(--vlt-faint);padding:6px 10px 4px}
.vlt-usermenu-pop form{margin:0}
.vlt-usermenu-btn{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;padding:10px 12px;border-radius:10px;font:inherit;font-size:13.5px;font-weight:800;color:#dc2626;cursor:pointer;text-align:left}
.vlt-usermenu-btn:hover{background:#fdecec}
.vlt-mnav-pop form{display:contents}
.vlt-mnav-pop button{display:flex;align-items:center;gap:12px;padding:11px 13px;border-radius:12px;color:#dc2626;background:none;border:0;font:inherit;font-size:14px;font-weight:800;cursor:pointer;width:100%;text-align:left;border-top:1px solid var(--vlt-line);margin-top:2px}
.vlt-mnav-pop button:hover{background:#fdecec}


/* ===== barra de marca (solo móvil) ===== */
.vlt-topbar{display:none}
.vlt-topbar .brand{display:flex;align-items:center;gap:9px}
.vlt-topbar .logo{width:31px;height:31px;border-radius:10px;background:linear-gradient(135deg,var(--vlt-g1),var(--vlt-g2));color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 14px -4px rgba(47,107,255,.6)}
.vlt-topbar .name{font-size:16.5px;font-weight:900;color:var(--vlt-ink);letter-spacing:-.02em}
.vlt-topbar .name b{color:var(--vlt-primary)}
.vlt-usermenu-top{display:block;margin-top:0}
.vlt-usermenu-top>summary.av{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#dbe7ff,#bcd1ff);color:var(--vlt-primary);font-weight:900;font-size:14px;box-shadow:var(--vlt-shadow-sm);cursor:pointer;list-style:none}
.vlt-usermenu-top>summary::-webkit-details-marker{display:none}
.vlt-usermenu-top .vlt-usermenu-pop{left:auto;right:0;bottom:auto;top:calc(100% + 10px)}
@media(max-width:899px){
.vlt-topbar{display:flex;align-items:center;justify-content:space-between;padding:11px 16px;position:sticky;top:0;z-index:50;background:rgba(238,243,252,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
}
@media(min-width:900px){
.vlt-usermenu-top{display:none}
}


/* ===== navegador de mes del presupuesto ===== */
.vlt-budnav{display:flex;align-items:center;justify-content:center;gap:14px;margin-bottom:4px}
.vlt-budnav button{width:32px;height:32px;border-radius:10px;border:0;background:var(--vlt-surface-2);color:var(--vlt-ink);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .12s}
.vlt-budnav button:hover:not(:disabled){background:var(--vlt-ctl-hover)}
.vlt-budnav button:disabled{opacity:.4;cursor:default}
.vlt-budnav span{font-size:14.5px;font-weight:900;color:var(--vlt-ink);min-width:150px;text-align:center;text-transform:capitalize}
.vlt-budsub{text-align:center;font-size:12.5px;font-weight:700;color:var(--vlt-muted);margin:0 0 14px}


/* ===== pagos fijos (recurrentes) ===== */
.vlt-rec-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
.vlt-rec-add{display:inline-flex;align-items:center;gap:7px;border:0;border-radius:12px;padding:11px 16px;background:var(--vlt-primary);color:#fff;font:inherit;font-size:13.5px;font-weight:800;cursor:pointer;box-shadow:0 8px 20px -8px rgba(47,107,255,.6)}
.vlt-rec-group{font-size:13px;font-weight:900;color:var(--vlt-ink);margin:18px 2px 8px;display:flex;align-items:center;gap:8px}
.vlt-rec-group small{color:var(--vlt-faint);font-weight:800}
.vlt-rec-due{font-weight:800}
.vlt-rec-due.over{color:#dc2626}
.vlt-rec-pay{border:0;border-radius:11px;padding:9px 15px;background:linear-gradient(135deg,var(--vlt-g1),var(--vlt-g2));color:#fff;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;white-space:nowrap;flex:0 0 auto}
.vlt-rec-pay:disabled{opacity:.6;cursor:default}
.vlt-rec-undo{border:0;background:none;color:var(--vlt-faint);font:inherit;font-size:11px;font-weight:800;cursor:pointer;text-decoration:underline;white-space:nowrap}


.vlt-xcur{width:fit-content;margin:0 auto 12px;background:var(--vlt-surface)}
.vlt-xcur button{padding:6px 12px;font-size:12px}
.vlt-xcur button.on{background:var(--vlt-primary-soft);box-shadow:none}
.vlt-xrate{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:8px;font-size:12.5px;font-weight:800;color:var(--vlt-muted)}
.vlt-xrate label{display:inline-flex;align-items:center;gap:6px}
.vlt-xrate input{width:78px;border:1.5px solid var(--vlt-line);border-radius:10px;background:var(--vlt-surface);padding:6px 8px;font:inherit;font-size:13px;font-weight:800;color:var(--vlt-ink);text-align:center;outline:none}
.vlt-xrate input:focus{border-color:var(--vlt-primary)}
.vlt-xusd{display:inline-flex;flex-direction:column;align-items:flex-end;line-height:1.2}
.vlt-xusd small{font-size:11px;font-weight:700;color:var(--vlt-muted)}

.vlt-xbellbadge{position:absolute;top:-4px;right:-4px}
.vlt-bell{position:relative}
.vlt-xbellgo{margin-top:10px;text-decoration:none;justify-content:center;width:100%}
.vlt-xnavbadge{position:absolute;top:4px;right:8px}
.vlt-mnav-item{position:relative}
.vlt-mnav-pop .vlt-xbadge{margin-left:auto}
.vlt-xlast4{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}
.vlt-xlast4 .nm{font-size:inherit}
.vlt-xinbox{max-width:508px;margin:0 auto;padding:0 14px;display:flex;flex-direction:column;gap:16px;overflow-x:clip}
.vlt-xcard{position:relative;z-index:2;background:var(--vlt-surface);border:2px solid transparent;border-radius:24px;padding:18px;box-shadow:var(--vlt-shadow);display:flex;flex-direction:column;gap:14px;touch-action:pan-y;animation:vltxcard .18s ease-out}
.vlt-xcard.rest{transition:transform .18s ease-out,border-color .15s}
.vlt-xcard.ok{border-color:var(--vlt-primary)}
.vlt-xcard.no{border-color:var(--vlt-bad)}
@keyframes vltxcard{from{transform:translateY(8px) scale(.98);opacity:.6}}
@media (max-width:899px){.vlt-xinbox{margin:0 -14px}}
@media (min-width:480px) and (max-width:899px){.vlt-xinbox{margin:0 auto}}
@media (prefers-reduced-motion:reduce){.vlt-xcard{animation:none}.vlt-xcard.rest{transition:none}}
.vlt-xcard-top{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12.5px;font-weight:800;color:var(--vlt-muted)}
.vlt-xcard-top span,.vlt-xcard-top button{display:inline-flex;align-items:center;gap:6px}
.vlt-xcard-top button{border:0;background:var(--vlt-surface-2);color:var(--vlt-primary);border-radius:999px;padding:8px 12px;font:inherit;cursor:pointer}
.vlt-xcard-title{width:100%;border:0;border-radius:10px;background:transparent;font:inherit;font-size:18px;font-weight:900;color:var(--vlt-ink);text-align:center;padding:4px;outline:none;text-overflow:ellipsis}
.vlt-xcard-title:hover,.vlt-xcard-title:focus{background:var(--vlt-surface-2)}
.vlt-xcard-amt{margin-top:-8px}
.vlt-xcard-amt input{width:min(210px,52vw);font-size:40px;-moz-appearance:textfield}
.vlt-xcard .vlt-xrate{margin-top:-8px}
.vlt-xwarn{display:flex;align-items:center;gap:8px;margin:0;background:#fff4dc;color:#7a5200;border-radius:12px;padding:10px 12px;font-size:12.5px;font-weight:800}
.vlt-xwarn svg{flex:none}
.vlt-xhint{font-size:12px;font-weight:700;color:var(--vlt-muted)}
.vlt-xfixed{align-self:flex-start}
.vlt-xcard-err{margin:0}
.vlt-xcard-err:empty{display:none}
.vlt-xcard-actions{display:grid;grid-template-columns:1fr 1.7fr;gap:10px}
@media (max-width:899px){.vlt-xcard-actions{position:sticky;bottom:94px;z-index:3;background:var(--vlt-surface);border-radius:16px;box-shadow:0 0 0 8px var(--vlt-surface)}}
.vlt-xcard-actions .vlt-cancel{border:0;border-radius:14px;font:inherit;font-size:14px;font-weight:800;cursor:pointer}
.vlt-xcard-actions .vlt-submit{margin:0}
.vlt-xdeck-1,.vlt-xdeck-2{height:11px;background:var(--vlt-surface);border-radius:0 0 20px 20px;box-shadow:var(--vlt-shadow-sm);position:relative;z-index:1}
.vlt-xdeck-1{margin:0 16px}
.vlt-xdeck-2{margin:0 32px;opacity:.7;z-index:0}
.vlt-xundo{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:-10px 0 -8px;font-size:13px;font-weight:700;color:var(--vlt-muted)}
.vlt-xundo>div{display:flex;margin-left:auto;white-space:nowrap}
.vlt-xundo .later{color:var(--vlt-muted)}
.vlt-xundo button{border:0;background:none;color:var(--vlt-primary);font:inherit;font-weight:900;padding:10px;cursor:pointer}
.vlt-xinbox-empty{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:36px 20px}
.vlt-xinbox-empty .ic{display:flex;align-items:center;justify-content:center;width:54px;height:54px;border-radius:50%;background:var(--vlt-primary-soft);color:var(--vlt-primary)}
.vlt-xinbox-empty b{font-size:18px;font-weight:900}
.vlt-xinbox-empty p{margin:0 0 10px;font-size:13.5px;color:var(--vlt-muted)}
.vlt-xinbox-empty a{text-decoration:none}

@media (min-width:900px) and (max-height:860px){
  .vlt-nav{gap:2px;padding:10px 8px}
  .vlt-nav .logo{width:38px;height:38px;margin-bottom:6px}
  .vlt-nav a{height:50px}
  .vlt-nav .me{width:38px;height:38px}
}

`;
