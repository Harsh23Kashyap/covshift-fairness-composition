(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))a(n);new MutationObserver(n=>{for(const r of n)if(r.type==="childList")for(const u of r.addedNodes)u.tagName==="LINK"&&u.rel==="modulepreload"&&a(u)}).observe(document,{childList:!0,subtree:!0});function o(n){const r={};return n.integrity&&(r.integrity=n.integrity),n.referrerPolicy&&(r.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?r.credentials="include":n.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function a(n){if(n.ep)return;n.ep=!0;const r=o(n);fetch(n.href,r)}})();async function M(){const e=await fetch(new URL("data.json",document.baseURI),{cache:"no-store"});if(!e.ok)throw new Error(`HTTP ${e.status}`);const t=await e.json();if(t.schema!==1||!Array.isArray(t.claims))throw new Error("unexpected data shape");return t}function q(e,t){try{const o=localStorage.getItem(e);if(!o)return t;const a=JSON.parse(o);return typeof a=="object"&&a!==null?{...t,...a}:t}catch{return t}}function O(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch{}}const L=window.matchMedia("(prefers-reduced-motion: reduce)");class D{constructor(t,o,a,n){this.steps=t,this.intervalMs=o,this.onStep=a,this.onState=n,document.addEventListener("visibilitychange",()=>{document.hidden&&this.pause()})}steps;intervalMs;onStep;onState;timer;step=0;play(){if(L.matches){this.jump(this.steps-1);return}this.timer===void 0&&(this.onState("playing"),this.timer=window.setInterval(()=>{if(this.step>=this.steps-1){this.stop("done");return}this.jump(this.step+1)},this.intervalMs))}pause(){this.timer!==void 0&&this.stop("paused")}reset(){this.stop("paused"),this.jump(0)}jump(t){this.step=Math.max(0,Math.min(t,this.steps-1)),this.onStep(this.step)}stop(t){window.clearInterval(this.timer),this.timer=void 0,this.onState(t)}}function F(e,t,o,a){const n={schema:1,package_version:o.package_version,data_sha256:o.data_sha256,claim_ids:a,exported_at:new Date().toISOString(),...t},r=new Blob([JSON.stringify(n,null,1)],{type:"application/json"}),u=document.createElement("a");u.href=URL.createObjectURL(r),u.download=e,u.click(),URL.revokeObjectURL(u.href)}const A="covshift-fairness-viewer",k={causalda:"CausalDA",standard:"Standard"},v=document.querySelector("#status"),E=document.querySelector("#error"),h=document.querySelector("#app"),b=e=>e.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),y=e=>e.toFixed(3),_=e=>(e>=0?"+":"minus ")+Math.abs(e).toFixed(3),S=e=>Number.isInteger(e)?String(e):e.toFixed(2);function c(e,t){const o=e.claims.find(a=>a.id===t);if(!o)throw new Error(`claim ${t} missing`);return`<p class="claim">${b(o.text)}<span class="label">${b(o.id)}, ${b(o.label)}</span></p>`}const R=(e,t,o)=>e.claims.find(a=>a.id===t).display_values[o];function G(e,t){const m=580/e.length,p=i=>44+m*i+m/2,d=i=>16+(1-i)*244,x=e.map((i,l)=>`<rect x="${(p(l)-m*.35).toFixed(1)}" y="${d(i.share_disadv).toFixed(1)}" width="${(m*.7).toFixed(1)}" height="${(d(0)-d(i.share_disadv)).toFixed(1)}" fill="var(--bar)"/>`).join(""),w=i=>e.map((l,T)=>`${T?"L":"M"}${p(T).toFixed(1)},${d(l[i]).toFixed(1)}`).join(" "),s=[0,.5,1].map(i=>`<line x1="44" x2="624" y1="${d(i)}" y2="${d(i)}" stroke="var(--rule)"/><text x="36" y="${d(i)+4}" text-anchor="end">${i}</text>`).join(""),g=e.map((i,l)=>l%3===0?`<text x="${p(l)}" y="278" text-anchor="middle">${S(i.gamma)}</text>`:"").join(""),f=e[t];return`<svg viewBox="0 0 640 300" role="img" aria-label="Disadvantaged share, gap G and violation V across the shift grid; the table below lists every value">
    ${s}${x}
    <path d="${w("max_eo_violation")}" fill="none" stroke="var(--ink)" stroke-width="2"/>
    <path d="${w("pairwise_eo_gap")}" fill="none" stroke="var(--accent)" stroke-width="3"/>
    <line x1="${p(t)}" x2="${p(t)}" y1="16" y2="${d(0)}" stroke="var(--muted)" stroke-dasharray="3 3"/>
    <circle cx="${p(t)}" cy="${d(f.pairwise_eo_gap)}" r="5" fill="var(--accent)"/>
    <circle cx="${p(t)}" cy="${d(f.max_eo_violation)}" r="4" fill="var(--ink)"/>
    ${g}<text x="${668/2}" y="294" text-anchor="middle">shift strength gamma</text>
  </svg>`}function I(e){const t=Object.keys(e.cases).sort((s,g)=>Number(s)-Number(g)),o=q(A,{seed:t[0],method:"causalda"});t.includes(String(o.seed))||(o.seed=t[0]),o.method!=="causalda"&&o.method!=="standard"&&(o.method="causalda");const a={seed:String(o.seed),method:o.method,step:e.gammas.length-1},n=e.cases[t[0]].causalda,r=n[0],u=n[n.length-1];h.innerHTML=`
  <header class="hero">
    <h1>Patient mix in a simulated clinic</h1>
<details class="study-question"><summary>Read the full question</summary><p>When a simulated flu clinic's patient mix shifts, does CausalDA treat the two groups differently, or does only the mix change?</p></details>
    <div class="stack-grid">
      <div>
        <h2>What the paper showed</h2>
        <p>Singh, Singh, Mhasawade and Chunara (FAccT) ask how fairness of a clinical classifier holds up when the patient population shifts. In a simulated flu example they find that CausalDA, a classifier built only on features whose relation to the label does not change across sites, keeps its accuracy as the shift grows while its equalized-odds violation rises.</p>
        <p>The violation they report compares each group with the pooled rate, so it can rise when only the share of each group changes. The paper does not split the two apart.</p>
      </div>
      <div>
        <h2>Our sealed test: CausalDA on held-out seeds, gamma 0 against 15</h2>
        <p class="verdict">Inconclusive: the gap was not shown to stay flat.</p>
        ${c(e,"C1")}
        ${c(e,"C2")}
        <h3>Control: the same seeds at gamma 0, reported violation</h3>
        ${c(e,"C4")}
      </div>
    </div>
    <p class="claim">Saved example, seed ${b(t[0])}, CausalDA: gap G <span class="num">${y(r.pairwise_eo_gap)}</span> at gamma ${S(r.gamma)} and <span class="num">${y(u.pairwise_eo_gap)}</span> at gamma ${S(u.gamma)}; violation V <span class="num">${y(r.max_eo_violation)}</span> and <span class="num">${y(u.max_eo_violation)}</span>.</p>
    <button id="open-example" class="primary" type="button">Open seed ${b(t[0])} in the case viewer</button>
  </header>

  <section aria-labelledby="in-short">
    <h2 id="in-short">Three separate things on this page</h2>
    <dl class="pair-list">
      <dt>Replicated</dt><dd>The paper's simulated flu experiment on a development slice, compared with the medians the authors printed.</dd>
      <dt>Extended and measured</dt><dd>A sealed test of whether the CausalDA between-group gap G stays flat as the shift grows, on held-out seeds.</dd>
      <dt>The case viewer does</dt><dd>Opens any one held-out seed from the saved rows, draws its group share, G and V across the shift grid for either method, compares the two methods on that seed and exports a record that a bundled checker verifies.</dd>
    </dl>
  </section>

  <section id="viewer" aria-labelledby="viewer-h" class="panel" tabindex="-1">
    <h2 id="viewer-h">Case viewer: one held-out seed, CausalDA or Standard</h2>
    <p>Each seed is one simulated source sample and its target samples at ten shift strengths. Grey bars are the disadvantaged group's share of the target sample, the teal line is the between-group gap G, the dark line is the reported violation V.</p>
    <div class="controls">
      <div class="field"><label for="seed">Held-out seed</label><select id="seed">${t.map(s=>`<option value="${s}">${s}</option>`).join("")}</select></div>
      <fieldset><legend>Method</legend>
        ${["causalda","standard"].map(s=>`<label class="radio"><input type="radio" name="method" value="${s}" data-method="${s}">${k[s]}</label>`).join("")}
      </fieldset>
      <div class="field"><span class="label" id="playstate" aria-live="polite">paused</span><button id="play" type="button">Step through the shift</button></div>
      <button id="export" type="button">Export this seed</button>
    </div>
    <p id="result" class="verdict" aria-live="polite"></p>
    <ul class="legend"><li><span class="swatch" style="background:var(--bar)"></span>disadvantaged share</li><li><span class="swatch" style="background:var(--accent)"></span>gap G</li><li><span class="swatch" style="background:var(--ink)"></span>violation V</li></ul>
    <div id="chart" class="chart-wrap"></div>
    <h3>This seed, both methods, gamma 0 against 15</h3>
    <div id="compare"></div>
    <p>For the cohort, the sealed mean change in CausalDA G was <span class="num">${b(R(e,"C1",1))}</span> (claim C1); the Standard secondary is claim C7 below.</p>
    <h3>Every point for this seed</h3>
    <div class="scroll-region" role="region" aria-label="Values for the chosen seed and method" tabindex="0"><table id="table"></table></div>
  </section>

  <section aria-labelledby="more">
    <h2 id="more">Evidence, by setting</h2>
    <details><summary>The paper, and our reproduction on development seeds</summary><div>
      <p>The paper simulates a flu clinic from a causal graph: a sensitive attribute, a few observed features, the flu label and a domain variable whose strength gamma sets how far the target population moves from the source. A logistic regression is trained on a source sample and scored on target samples at growing shift strength; methods differ in which features they may use and whether a fairness constraint is added during training.</p>
      <p>We rebuilt the simulation from the paper's equations and the constants in the authors' released notebook (read, not copied) and compared our medians with theirs.</p>
      <h3>Reproduction, development slice</h3>
      ${c(e,"C8")}
      ${c(e,"C9")}
    </div></details>
    <details><summary>Extension: sealed test on the held-out cohort, CausalDA</summary><div>
      <p>The protocol was frozen before the run. If CausalDA treats each group the same way in source and target, the gap G should stay within the margin while V rises with the group share.</p>
      ${c(e,"C1")}
      ${c(e,"C2")}
      ${c(e,"C3")}
      ${c(e,"C13")}
    </div></details>
    <details><summary>Secondary, unsealed: group mix and medians, CausalDA</summary><div>
      ${c(e,"C5")}
      ${c(e,"C6")}
    </div></details>
    <details><summary>Secondary, unsealed: Standard classifier on the same seeds</summary><div>
      ${c(e,"C7")}
    </div></details>
    <details><summary>Checks on the saved rows</summary><div>
      ${c(e,"C10")}
      ${c(e,"C11")}
      ${c(e,"C12")}
    </div></details>
    <details><summary>Methods and limits</summary><div>
      <ul class="plain">
        <li>One simulated causal graph with one two-level sensitive attribute, logistic regression only.</li>
        <li>The paper's text parameterisation, the optimal-transport baseline, the fairness-constrained classifiers in the extension and the hospital case study were not run.</li>
        <li>The equivalence margin on G is our choice, set before the run.</li>
        <li>The validator checks per-row G and V through the two-group bound and the mechanism check; it does not regenerate predictions from the simulation.</li>
        <li>Related work on splitting a fairness change into group mix and gap was not searched.</li>
      </ul>
    </div></details>
    <details><summary>Sources and licenses</summary><div>
      <ul class="plain">
        <li>Singh, Singh, Mhasawade and Chunara, "Fairness Violations and Mitigation under Covariate Shift", FAccT: <a href="https://arxiv.org/abs/1911.00677v2">arXiv</a>, <a href="https://doi.org/10.1145/3442188.3445865">ACM DOI</a>.</li>
        <li>The authors' notebook, <a href="https://github.com/ChunaraLab/fair_domain_adaptation">ChunaraLab/fair_domain_adaptation</a>, has no license file; it was read to check constants and nothing from it is copied here.</li>
        <li>scikit-learn (BSD-3-Clause) and fairlearn (MIT) ran the experiments.</li>
        <li>Design review used the Unslop signs list by Damir Sokolovsky, CC BY 4.0.</li>
      </ul>
    </div></details>
  </section>`;const $=h.querySelector("#seed"),C=[...h.querySelectorAll("input[name=method]")],m=h.querySelector("#play"),p=h.querySelector("#playstate");$.value=a.seed,C.forEach(s=>s.checked=s.value===a.method),L.matches&&(m.hidden=!0,p.textContent="showing gamma 15");const d=()=>{const s=e.cases[a.seed][a.method],g=s[0],f=s[s.length-1];h.querySelector("#result").textContent=`Seed ${a.seed}, ${k[a.method]}: G changed by ${_(f.pairwise_eo_gap-g.pairwise_eo_gap)}, V by ${_(f.max_eo_violation-g.max_eo_violation)} from gamma 0 to 15`,h.querySelector("#chart").innerHTML=G(s,a.step),h.querySelector("#table").innerHTML=`<thead><tr><th scope="col">gamma</th><th scope="col">share</th><th scope="col">G</th><th scope="col">V</th><th scope="col">accuracy</th></tr></thead><tbody>${s.map((i,l)=>`<tr${l===a.step?' class="current"':""}><td>${S(i.gamma)}</td><td>${y(i.share_disadv)}</td><td>${y(i.pairwise_eo_gap)}</td><td>${y(i.max_eo_violation)}</td><td>${y(i.acc)}</td></tr>`).join("")}</tbody>`,h.querySelector("#compare").innerHTML=`<dl class="pair-list">${["causalda","standard"].map(i=>{const l=e.cases[a.seed][i];return`<dt>${k[i]}</dt><dd class="num">G ${_(l[l.length-1].pairwise_eo_gap-l[0].pairwise_eo_gap)}, V ${_(l[l.length-1].max_eo_violation-l[0].max_eo_violation)}</dd>`}).join("")}</dl>`},x=()=>O(A,{seed:a.seed,method:a.method}),w=new D(e.gammas.length,600,s=>{a.step=s,d()},s=>{p.textContent=s,m.textContent=s==="playing"?"Pause":"Step through the shift"});m.addEventListener("click",()=>{if(p.textContent==="playing"){w.pause();return}a.step>=e.gammas.length-1&&w.jump(0),w.play()}),$.addEventListener("change",()=>{a.seed=$.value,x(),d()}),C.forEach(s=>s.addEventListener("change",()=>{s.checked&&(a.method=s.value,x(),d())})),h.querySelector("#open-example").addEventListener("click",()=>{a.seed=t[0],$.value=a.seed,x(),d();const s=h.querySelector("#viewer");s.scrollIntoView({behavior:L.matches?"auto":"smooth"}),s.focus({preventScroll:!0})}),h.querySelector("#export").addEventListener("click",()=>{const s=e.cases[a.seed],g=Object.fromEntries(["causalda","standard"].map(f=>{const i=s[f];return[f,{gap_change:i[i.length-1].pairwise_eo_gap-i[0].pairwise_eo_gap,violation_change:i[i.length-1].max_eo_violation-i[0].max_eo_violation}]}));F(`covshift-fairness-seed-${a.seed}.json`,{seed:Number(a.seed),method_shown:a.method,source_rows:"results/extension/rows.jsonl",rows_sha256:e.rows_sha256,series:s,changes:g},e,["C1","C4","C7","C11"])}),d()}async function j(){v.hidden=!1,v.setAttribute("aria-busy","true"),v.textContent="Loading saved results",E.hidden=!0;try{const e=await M();if(!e.cases||!Array.isArray(e.gammas))throw new Error("unexpected data shape");I(e),h.hidden=!1,h.setAttribute("data-ready",""),v.setAttribute("aria-busy","false"),v.textContent="Saved results loaded",v.classList.add("label")}catch{v.setAttribute("aria-busy","false"),v.textContent="",E.hidden=!1}}document.querySelector("#retry").addEventListener("click",()=>{j()});j();
