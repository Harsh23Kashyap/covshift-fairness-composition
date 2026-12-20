import "./base.css";
import "./site.css";
import { loadData, type StudyData } from "./data";
import { readPrefs, writePrefs } from "./prefs";
import { Playback, reducedMotion } from "./playback";
import { downloadJson } from "./export";

interface Point { gamma: number; share_disadv: number; pairwise_eo_gap: number; max_eo_violation: number; acc: number }
type Method = "causalda" | "standard";
interface SiteData extends StudyData { gammas: number[]; cases: Record<string, Record<Method, Point[]>> }

const PREFS_KEY = "covshift-fairness-viewer";
const METHOD_NAME: Record<Method, string> = { causalda: "CausalDA", standard: "Standard" };

const status = document.querySelector<HTMLElement>("#status")!;
const errorBox = document.querySelector<HTMLElement>("#error")!;
const app = document.querySelector<HTMLElement>("#app")!;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const f3 = (x: number) => x.toFixed(3);
const signed = (x: number) => (x >= 0 ? "+" : "minus ") + Math.abs(x).toFixed(3);
const gammaText = (g: number) => (Number.isInteger(g) ? String(g) : g.toFixed(2));

function claimBlock(data: SiteData, id: string): string {
  const c = data.claims.find((x) => x.id === id);
  if (!c) throw new Error(`claim ${id} missing`);
  return `<p class="claim">${esc(c.text)}<span class="label">${esc(c.id)}, ${esc(c.label)}</span></p>`;
}
const claimValue = (data: SiteData, id: string, i: number) => data.claims.find((x) => x.id === id)!.display_values[i];

function chart(series: Point[], step: number): string {
  const W = 640, H = 300, L = 44, R = 16, T = 16, B = 40;
  const n = series.length;
  const xw = (W - L - R) / n;
  const x = (i: number) => L + xw * i + xw / 2;
  const y = (v: number) => T + (1 - v) * (H - T - B);
  const bars = series.map((p, i) => `<rect x="${(x(i) - xw * 0.35).toFixed(1)}" y="${y(p.share_disadv).toFixed(1)}" width="${(xw * 0.7).toFixed(1)}" height="${(y(0) - y(p.share_disadv)).toFixed(1)}" fill="var(--bar)"/>`).join("");
  const line = (k: "pairwise_eo_gap" | "max_eo_violation") => series.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p[k]).toFixed(1)}`).join(" ");
  const grid = [0, 0.5, 1].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--rule)"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join("");
  const ticks = series.map((p, i) => (i % 3 === 0 ? `<text x="${x(i)}" y="${H - B + 18}" text-anchor="middle">${gammaText(p.gamma)}</text>` : "")).join("");
  const cur = series[step];
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Disadvantaged share, gap G and violation V across the shift grid; the table below lists every value">
    ${grid}${bars}
    <path d="${line("max_eo_violation")}" fill="none" stroke="var(--ink)" stroke-width="2"/>
    <path d="${line("pairwise_eo_gap")}" fill="none" stroke="var(--accent)" stroke-width="3"/>
    <line x1="${x(step)}" x2="${x(step)}" y1="${T}" y2="${y(0)}" stroke="var(--muted)" stroke-dasharray="3 3"/>
    <circle cx="${x(step)}" cy="${y(cur.pairwise_eo_gap)}" r="5" fill="var(--accent)"/>
    <circle cx="${x(step)}" cy="${y(cur.max_eo_violation)}" r="4" fill="var(--ink)"/>
    ${ticks}<text x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle">shift strength gamma</text>
  </svg>`;
}

function render(data: SiteData): void {
  const seeds = Object.keys(data.cases).sort((a, b) => Number(a) - Number(b));
  const prefs = readPrefs(PREFS_KEY, { seed: seeds[0], method: "causalda" as Method });
  if (!seeds.includes(String(prefs.seed))) prefs.seed = seeds[0];
  if (prefs.method !== "causalda" && prefs.method !== "standard") prefs.method = "causalda";
  const state = { seed: String(prefs.seed), method: prefs.method as Method, step: data.gammas.length - 1 };
  const example = data.cases[seeds[0]].causalda;
  const exFirst = example[0], exLast = example[example.length - 1];

  app.innerHTML = `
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
        ${claimBlock(data, "C1")}
        ${claimBlock(data, "C2")}
        <h3>Control: the same seeds at gamma 0, reported violation</h3>
        ${claimBlock(data, "C4")}
      </div>
    </div>
    <p class="claim">Saved example, seed ${esc(seeds[0])}, CausalDA: gap G <span class="num">${f3(exFirst.pairwise_eo_gap)}</span> at gamma ${gammaText(exFirst.gamma)} and <span class="num">${f3(exLast.pairwise_eo_gap)}</span> at gamma ${gammaText(exLast.gamma)}; violation V <span class="num">${f3(exFirst.max_eo_violation)}</span> and <span class="num">${f3(exLast.max_eo_violation)}</span>.</p>
    <button id="open-example" class="primary" type="button">Open seed ${esc(seeds[0])} in the case viewer</button>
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
      <div class="field"><label for="seed">Held-out seed</label><select id="seed">${seeds.map((s) => `<option value="${s}">${s}</option>`).join("")}</select></div>
      <fieldset><legend>Method</legend>
        ${(["causalda", "standard"] as Method[]).map((m) => `<label class="radio"><input type="radio" name="method" value="${m}" data-method="${m}">${METHOD_NAME[m]}</label>`).join("")}
      </fieldset>
      <div class="field"><span class="label" id="playstate" aria-live="polite">paused</span><button id="play" type="button">Step through the shift</button></div>
      <button id="export" type="button">Export this seed</button>
    </div>
    <p id="result" class="verdict" aria-live="polite"></p>
    <ul class="legend"><li><span class="swatch" style="background:var(--bar)"></span>disadvantaged share</li><li><span class="swatch" style="background:var(--accent)"></span>gap G</li><li><span class="swatch" style="background:var(--ink)"></span>violation V</li></ul>
    <div id="chart" class="chart-wrap"></div>
    <h3>This seed, both methods, gamma 0 against 15</h3>
    <div id="compare"></div>
    <p>For the cohort, the sealed mean change in CausalDA G was <span class="num">${esc(claimValue(data, "C1", 1))}</span> (claim C1); the Standard secondary is claim C7 below.</p>
    <h3>Every point for this seed</h3>
    <div class="scroll-region" role="region" aria-label="Values for the chosen seed and method" tabindex="0"><table id="table"></table></div>
  </section>

  <section aria-labelledby="more">
    <h2 id="more">Evidence, by setting</h2>
    <details><summary>The paper, and our reproduction on development seeds</summary><div>
      <p>The paper simulates a flu clinic from a causal graph: a sensitive attribute, a few observed features, the flu label and a domain variable whose strength gamma sets how far the target population moves from the source. A logistic regression is trained on a source sample and scored on target samples at growing shift strength; methods differ in which features they may use and whether a fairness constraint is added during training.</p>
      <p>We rebuilt the simulation from the paper's equations and the constants in the authors' released notebook (read, not copied) and compared our medians with theirs.</p>
      <h3>Reproduction, development slice</h3>
      ${claimBlock(data, "C8")}
      ${claimBlock(data, "C9")}
    </div></details>
    <details><summary>Extension: sealed test on the held-out cohort, CausalDA</summary><div>
      <p>The protocol was frozen before the run. If CausalDA treats each group the same way in source and target, the gap G should stay within the margin while V rises with the group share.</p>
      ${claimBlock(data, "C1")}
      ${claimBlock(data, "C2")}
      ${claimBlock(data, "C3")}
      ${claimBlock(data, "C13")}
    </div></details>
    <details><summary>Secondary, unsealed: group mix and medians, CausalDA</summary><div>
      ${claimBlock(data, "C5")}
      ${claimBlock(data, "C6")}
    </div></details>
    <details><summary>Secondary, unsealed: Standard classifier on the same seeds</summary><div>
      ${claimBlock(data, "C7")}
    </div></details>
    <details><summary>Checks on the saved rows</summary><div>
      ${claimBlock(data, "C10")}
      ${claimBlock(data, "C11")}
      ${claimBlock(data, "C12")}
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
  </section>`;

  const seedSel = app.querySelector<HTMLSelectElement>("#seed")!;
  const radios = [...app.querySelectorAll<HTMLInputElement>("input[name=method]")];
  const playBtn = app.querySelector<HTMLButtonElement>("#play")!;
  const playState = app.querySelector<HTMLElement>("#playstate")!;
  seedSel.value = state.seed;
  radios.forEach((r) => (r.checked = r.value === state.method));
  if (reducedMotion.matches) { playBtn.hidden = true; playState.textContent = "showing gamma 15"; }

  const draw = () => {
    const series = data.cases[state.seed][state.method];
    const first = series[0], last = series[series.length - 1];
    app.querySelector("#result")!.textContent = `Seed ${state.seed}, ${METHOD_NAME[state.method]}: G changed by ${signed(last.pairwise_eo_gap - first.pairwise_eo_gap)}, V by ${signed(last.max_eo_violation - first.max_eo_violation)} from gamma 0 to 15`;
    app.querySelector("#chart")!.innerHTML = chart(series, state.step);
    app.querySelector("#table")!.innerHTML = `<thead><tr><th scope="col">gamma</th><th scope="col">share</th><th scope="col">G</th><th scope="col">V</th><th scope="col">accuracy</th></tr></thead><tbody>${series.map((p, i) => `<tr${i === state.step ? ' class="current"' : ""}><td>${gammaText(p.gamma)}</td><td>${f3(p.share_disadv)}</td><td>${f3(p.pairwise_eo_gap)}</td><td>${f3(p.max_eo_violation)}</td><td>${f3(p.acc)}</td></tr>`).join("")}</tbody>`;
    app.querySelector("#compare")!.innerHTML = `<dl class="pair-list">${(["causalda", "standard"] as Method[]).map((m) => {
      const s = data.cases[state.seed][m];
      return `<dt>${METHOD_NAME[m]}</dt><dd class="num">G ${signed(s[s.length - 1].pairwise_eo_gap - s[0].pairwise_eo_gap)}, V ${signed(s[s.length - 1].max_eo_violation - s[0].max_eo_violation)}</dd>`;
    }).join("")}</dl>`;
  };
  const save = () => writePrefs(PREFS_KEY, { seed: state.seed, method: state.method });

  const playback = new Playback(data.gammas.length, 600, (i) => { state.step = i; draw(); }, (s) => {
    playState.textContent = s;
    playBtn.textContent = s === "playing" ? "Pause" : "Step through the shift";
  });
  playBtn.addEventListener("click", () => {
    if (playState.textContent === "playing") { playback.pause(); return; }
    if (state.step >= data.gammas.length - 1) playback.jump(0);
    playback.play();
  });
  seedSel.addEventListener("change", () => { state.seed = seedSel.value; save(); draw(); });
  radios.forEach((r) => r.addEventListener("change", () => { if (r.checked) { state.method = r.value as Method; save(); draw(); } }));
  app.querySelector("#open-example")!.addEventListener("click", () => {
    state.seed = seeds[0]; seedSel.value = state.seed; save(); draw();
    const v = app.querySelector<HTMLElement>("#viewer")!;
    v.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth" });
    v.focus({ preventScroll: true });
  });
  app.querySelector("#export")!.addEventListener("click", () => {
    const series = data.cases[state.seed];
    const changes = Object.fromEntries((["causalda", "standard"] as Method[]).map((m) => {
      const s = series[m];
      return [m, { gap_change: s[s.length - 1].pairwise_eo_gap - s[0].pairwise_eo_gap, violation_change: s[s.length - 1].max_eo_violation - s[0].max_eo_violation }];
    }));
    downloadJson(`covshift-fairness-seed-${state.seed}.json`, { seed: Number(state.seed), method_shown: state.method, source_rows: "results/extension/rows.jsonl", rows_sha256: (data as unknown as { rows_sha256: string }).rows_sha256, series, changes }, data, ["C1", "C4", "C7", "C11"]);
  });
  draw();
}

async function start(): Promise<void> {
  status.hidden = false;
  status.setAttribute("aria-busy", "true");
  status.textContent = "Loading saved results";
  errorBox.hidden = true;
  try {
    const data = (await loadData()) as SiteData;
    if (!data.cases || !Array.isArray(data.gammas)) throw new Error("unexpected data shape");
    render(data);
    app.hidden = false;
    app.setAttribute("data-ready", "");
    status.setAttribute("aria-busy", "false");
    status.textContent = "Saved results loaded";
    status.classList.add("label");
  } catch {
    status.setAttribute("aria-busy", "false");
    status.textContent = "";
    errorBox.hidden = false;
  }
}

document.querySelector("#retry")!.addEventListener("click", () => void start());
void start();
