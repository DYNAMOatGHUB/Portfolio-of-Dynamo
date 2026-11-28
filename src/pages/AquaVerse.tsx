import { ReactNode, useMemo, useState } from 'react';
import ProductShell, { SectionHead } from '../components/ProductShell';
import { flagshipBySlug } from '../content';
import { Split } from '../lib/motion';

// ---- Port of app/advisory/number_validator.py ------------------------------------------
const NUMERAL_RE = /-?\d+(?:\.\d+)?/g;
const TOLERANCE = 1e-6;

type Allowed = { numeral: string; path: string };

/** _collect_numerals: walks values (not keys). Numbers add str() and a 6dp-stripped form; strings add any numerals inside. */
function collect(obj: unknown, path: string, out: Allowed[]) {
  if (typeof obj === 'number') {
    out.push({ numeral: String(obj), path });
    const fixed = obj.toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
    if (fixed !== String(obj)) out.push({ numeral: fixed, path });
  } else if (typeof obj === 'string') {
    for (const m of obj.match(new RegExp(NUMERAL_RE.source, 'g')) ?? []) out.push({ numeral: m, path });
  } else if (Array.isArray(obj)) {
    obj.forEach((v, i) => collect(v, `${path}[${i}]`, out));
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) collect(v, path ? `${path}.${k}` : k, out);
  }
}

/** _is_allowed: exact string match, or within relative tolerance of an allowed value. */
function match(numeral: string, allowed: Allowed[]): Allowed | undefined {
  const exact = allowed.find((a) => a.numeral === numeral);
  if (exact) return exact;
  const n = parseFloat(numeral);
  return allowed.find((a) => {
    const av = parseFloat(a.numeral);
    return Math.abs(n - av) <= TOLERANCE * Math.max(Math.abs(av), 1e-9);
  });
}

// ---- Demo payload ---------------------------------------------------------------------
// The shape of ToolCallPayload in app/advisory/schemas.py. Raw measurements reuse the static
// pond snapshot in POST /v1/ask; the scores and forecast are made up for the demo.
const PAYLOAD = {
  risk_score: 0.81,
  risk_level: 'high',
  components: { chemistry: 0.86, health: 0.31, production: 0.44 },
  shap_contributions: [
    { feature: 'do_mg_l', value: 0.29 },
    { feature: 'stress_hours_lt3_24h', value: 0.17 },
    { feature: 'water_temp_c', value: 0.06 },
  ],
  forecast_p10: 2.1,
  forecast_p50: 2.6,
  forecast_p90: 3.2,
  raw_measurements: { do_mg_l: 2.74, tan_mg_l: 0.15, ph: 7.9, water_temp_c: 29.5 },
};

const DRAFTS = [
  { id: 'ok', label: 'Faithful', text: 'The pond risk score is 0.81 (high risk). Chemistry component: 0.86. Dissolved oxygen is 2.74 mg/L and tonight\'s forecast is 2.6 mg/L, between 2.1 and 3.2. This is consistent with an overnight oxygen crash; confirm with a dawn DO reading and run the aerators.' },
  { id: 'round', label: 'Rounded', text: 'The pond risk score is 0.81 (high risk). Dissolved oxygen is about 2.7 mg/L and may fall to 2.6 mg/L tonight.' },
  { id: 'pct', label: 'As a percent', text: 'There is an 81% chance of oxygen stress tonight. Dissolved oxygen is 2.74 mg/L.' },
  { id: 'invent', label: 'Invented advice', text: 'Dissolved oxygen is 2.74 mg/L. Run 2 aerators for 45 minutes and cut tomorrow\'s feed by 20%.' },
];

const pyList = (xs: string[]) => `[${xs.slice(0, 10).map((x) => `'${x}'`).join(', ')}]`;

/** Pretty-printed payload; numeric values the draft used light up. */
function PayloadView({ used }: { used: Set<string> }) {
  const lines: ReactNode[] = [];
  const walk = (v: unknown, path: string, indent: number, key: string | null, last: boolean) => {
    const pad = '  '.repeat(indent);
    const k = key !== null ? <><span className="av-key">"{key}"</span>: </> : null;
    const comma = last ? '' : ',';
    if (v && typeof v === 'object') {
      const arr = Array.isArray(v);
      const entries = arr ? (v as unknown[]).map((x, i) => [String(i), x] as const) : Object.entries(v as object);
      lines.push(<div key={`${path}<`}>{pad}{k}{arr ? '[' : '{'}</div>);
      entries.forEach(([ek, ev], i) => walk(ev, arr ? `${path}[${ek}]` : path ? `${path}.${ek}` : ek, indent + 1, arr ? null : ek, i === entries.length - 1));
      lines.push(<div key={`${path}>`}>{pad}{arr ? ']' : '}'}{comma}</div>);
      return;
    }
    const isNum = typeof v === 'number';
    const lit = isNum ? String(v) : `"${v}"`;
    const cls = used.has(path) ? 'av-val used' : isNum || /\d/.test(String(v)) ? 'av-val' : 'av-str';
    lines.push(<div key={path}>{pad}{k}<span className={cls}>{lit}</span>{comma}</div>);
  };
  walk(PAYLOAD, '', 0, null, true);
  return <pre className="av-json">{lines}</pre>;
}

function GuardrailLab() {
  const [draft, setDraft] = useState('round');
  const [text, setText] = useState(DRAFTS[1].text);
  const allowed = useMemo(() => { const a: Allowed[] = []; collect(PAYLOAD, '', a); return a; }, []);
  const hits = useMemo(() => {
    const out: { start: number; end: number; raw: string; src?: Allowed }[] = [];
    const re = new RegExp(NUMERAL_RE.source, 'g');
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) out.push({ start: m.index, end: m.index + m[0].length, raw: m[0], src: match(m[0], allowed) });
    return out;
  }, [text, allowed]);
  const bad = hits.filter((h) => !h.src).map((h) => h.raw);
  const used = new Set<string>(hits.filter((h) => h.src).map((h) => h.src!.path));
  const pick = (id: string) => { setDraft(id); setText(DRAFTS.find((d) => d.id === id)!.text); };

  const parts: ReactNode[] = [];
  let at = 0;
  hits.forEach((h, i) => {
    parts.push(text.slice(at, h.start));
    parts.push(<mark key={i} className={h.src ? 'ok' : 'bad'} title={h.src ? h.src.path : 'not in payload'}>{h.raw}</mark>);
    at = h.end;
  });
  parts.push(text.slice(at));

  return (
    <div className="av-grid">
      <div>
        <span className="mono muted" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.7rem' }}>
          <span>tool_call_payload</span><span>{new Set(allowed.map((a) => a.numeral)).size} allowed numerals</span>
        </span>
        <PayloadView used={used} />
      </div>

      <div>
        <span className="mono muted">Reasoning-layer draft</span>
        <div className="tabs" style={{ marginTop: '0.7rem' }} role="group" aria-label="Draft">
          {DRAFTS.map((d) => <button key={d.id} className="chip" aria-pressed={draft === d.id} onClick={() => pick(d.id)}>{d.label}</button>)}
        </div>
        <label className="sr-only" htmlFor="av-text">LLM output</label>
        <textarea id="av-text" className="av-text" rows={4} value={text} onChange={(e) => { setDraft(''); setText(e.target.value); }} spellCheck={false} />
        <p className="av-render">{parts}</p>
        <div className={`av-verdict ${bad.length ? 'blocked' : ''}`} role="status">
          <span className="mono">{bad.length ? 'NumberMismatchError · rejected_attempts += 1' : 'validate_llm_output() passed · reply can be sent'}</span>
          <p className="av-msg">
            {bad.length
              ? `LLM output contains ${bad.length} numeral(s) not present in the quantitative payload: ${pyList(bad)}. Response rejected. Regenerating.`
              : `${hits.length} numeral${hits.length === 1 ? '' : 's'} extracted, every one found in the payload.`}
          </p>
        </div>
      </div>
    </div>
  );
}

const M2_STEPS = [
  { name: '0 · Data', items: ['5,000 synthetic crop cycles', '120 days, hourly', '~20% fault-injected'] },
  { name: '1.1 · Temporal', items: ['night DO min', 'DO amplitude', 'hours < 3 mg/L', 'TAN slope', 'EBM / PatchTST / TFT'] },
  { name: '1.2 · Image', items: ['7 symptom concepts', 'modality dropout', 'then frozen'] },
  { name: '1.3 · Fusion', items: ['Gated Multimodal Unit', 'learned null embedding', 'Time2Vec staleness'] },
  { name: '1.4 · Fine-tune', items: ['end to end', '1/10th learning rate'] },
  { name: '1.5 · Calibrate', items: ['isotonic / Platt', 'reliability diagram'] },
];

const EVAL = [
  { value: '0.80', label: 'AUC-PR, M2 health fusion', note: 'target > 0.70' },
  { value: '0.050', label: 'Brier, calibrated M3', note: 'target < 0.10' },
  { value: '0', label: 'row-shuffled splits', note: 'pond-wise and time-wise only' },
];

const FEATURES = [
  ['Two layers, non-negotiable', 'The quantitative core produces every number: risk scores, forecasts and SHAP contributions. The reasoning layer explains them and is forbidden from adding a numeral of its own.'],
  ['Trust the photo less as it ages', 'In the M2 fusion model, a Time2Vec-style staleness embedding feeds the gate, so a three-day-old gill photo counts for less than one from this morning. A missing photo gets a learned null embedding, not zeros.'],
  ['Rare events, honest loss', 'Disease outbreaks are rare, so the branches train with focal or class-balanced BCE, and the scores are judged on AUC-PR and Brier rather than accuracy.'],
  ['QLoRA on one GPU', 'The M1 chemistry adapter is QLoRA on 4-bit Qwen3-8B with Unsloth (r=16, alpha=32, all attention and MLP projections), sized to fit a 12 GB RTX 5070 with an effective batch of 16.'],
  ['Grounded training data', '~5,000 SFT pairs built from simulated pond chemistry, with cited constants like 4.18 g O2 per g TAN, hedged “consistent with X, confirm by Y” phrasing, and bullet points instead of numbered lists, so no stray numerals.'],
  ['Watching for drift', 'Live Population Stability Index over the raw chemistry inputs the M2 model reads, comparing the current window of pond logs with the one before it, served from the model operations API.'],
];

export default function AquaVerse() {
  const f = flagshipBySlug('aquaverse');
  return (
    <ProductShell f={f} links={[{ label: 'View on GitHub', href: f.repo! }, { label: 'Ask me for a walkthrough', href: '/#contact' }]}>
      <section className="section wrap">
        <SectionHead n="01" label="Guardrail lab" right="number_validator.py, ported" />
        <div className="split2" style={{ marginBottom: 'clamp(2rem, 5vw, 4rem)', alignItems: 'end' }}>
          <Split text="Catch the number the model made up." className="display h-md" />
          <p className="body" data-reveal>
            This is the validator from the repo, running in your browser: the same regex, the same walk over the payload, the same 1e-6 tolerance. My evaluation harness uses the same check to count numeral hallucinations in M1&rsquo;s output. It is deliberately strict, so a rounded 2.7 or a friendly 81% fails too. The payload has the real schema; the scores in it are made up.
          </p>
        </div>
        <div data-reveal><GuardrailLab /></div>
      </section>

      <section className="section wrap" style={{ paddingTop: 0 }}>
        <SectionHead n="02" label="M2 health model" right="ml/training/m2_health" />
        <div className="split2">
          <div>
            <Split text="Water data and a gill photo, trained in order." className="display h-md" />
            <p className="body" data-reveal style={{ marginTop: '1.5rem' }}>
              M2 estimates disease and mortality risk from two kinds of evidence: hourly water chemistry and photos of the stock. The branches are trained in a fixed order rather than all at once: temporal first, then the image branch, which is then frozen, then a gated fusion head, a gentle end-to-end pass at a tenth of the learning rate, and calibration last.
            </p>
          </div>
          <div className="layers" data-reveal>
            {M2_STEPS.map((l) => (
              <div key={l.name} className="layer">
                <span className="mono">{l.name}</span>
                <span className="chips">{l.items.map((i) => <span key={i}>{i}</span>)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section wrap" style={{ paddingTop: 0 }}>
        <SectionHead n="03" label="Evaluation" right="ml/training/evaluate_all_models.py" />
        <div className="split2" style={{ alignItems: 'end' }}>
          <Split text="One harness for all three models." className="display h-md" />
          <p className="body" data-reveal>
            A single evaluation script scores M1, M2 and M3 and writes one report. The holdout is the last 20% of pond IDs, never a random split of rows, because neighbouring hourly readings from the same pond would leak across it. It runs without a GPU, so it can sit in CI.
          </p>
        </div>
        <div className="sr-tiles av-tiles" data-reveal>
          {EVAL.map((m) => (
            <div key={m.label}>
              <b>{m.value}</b>
              <span className="mono">{m.label}</span>
              <span className="mono muted">{m.note}</span>
            </div>
          ))}
        </div>
        <p className="mono muted" style={{ textTransform: 'none', letterSpacing: 0, lineHeight: 1.6 }}>
          Measured on a pond-wise synthetic holdout. M3&rsquo;s Brier score is after isotonic calibration on its validation output.
        </p>
      </section>

      <section className="section wrap" style={{ paddingTop: 0 }}>
        <SectionHead n="04" label="Engineering details" right="2026, in development" />
        <div className="feature-grid">
          {FEATURES.map(([t, d], i) => (
            <div key={t} className="feature" data-reveal>
              <span className="num">0{i + 1}</span>
              <h3>{t}</h3>
              <p className="body">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </ProductShell>
  );
}
