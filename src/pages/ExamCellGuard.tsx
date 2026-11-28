import { useEffect, useRef, useState } from 'react';
import ProductShell, { SectionHead } from '../components/ProductShell';
import { flagshipBySlug } from '../content';
import { Split } from '../lib/motion';
import { prefersReducedMotion } from '../lib/smooth';

type KP = [number, number, number]; // x, y, confidence; normalised like the worker's kp_norm
type State = 'NORMAL' | 'WARNING' | 'SUSPICIOUS';

const dist = (a: KP, b: KP) => (a[2] < 0.3 || b[2] < 0.3 ? -1 : Math.hypot(a[0] - b[0], a[1] - b[1]));

/** Port of ml/models/behavior_analyzer.py for a single track: same rules, same persistence counters. */
class Analyzer {
  fps = 10;
  requiredFrames = Math.floor(10 * 5.0);
  requiredEpisodes = 5;
  consecutive = 0; episodes = 0; inEpisode = false; suspicious = false; state: State = 'NORMAL'; confidence = 0;
  lastRatio = 1; lastRule: '' | 'head' | 'hand' = '';

  anomalous(kp: KP[]) {
    const [nose, , , lEar, rEar, lSh, rSh, , , lWr, rWr] = kp;
    let bad = false;
    this.lastRule = '';
    // Rule 1: extreme head turn, nose much closer to one ear than the other.
    if (nose[2] > 0.4 && lEar[2] > 0.4 && rEar[2] > 0.4) {
      const dl = dist(nose, lEar), dr = dist(nose, rEar);
      if (dl > 0 && dr > 0) {
        const ratio = dl / dr;
        this.lastRatio = ratio;
        if (ratio > 3.0 || ratio < 0.33) { bad = true; this.lastRule = 'head'; }
      }
    }
    // Rule 2: a wrist raised above its shoulder.
    if (lSh[2] > 0.5 && lWr[2] > 0.4 && lWr[1] < lSh[1] - 0.05) { bad = true; this.lastRule ||= 'hand'; }
    if (rSh[2] > 0.5 && rWr[2] > 0.4 && rWr[1] < rSh[1] - 0.05) { bad = true; this.lastRule ||= 'hand'; }
    return bad;
  }

  update(kp: KP[]): [State, number] {
    if (this.suspicious) return ['SUSPICIOUS', 1.0];
    if (this.anomalous(kp)) {
      this.consecutive++;
      if (!this.inEpisode) this.inEpisode = true;
      this.state = 'WARNING';
      if (this.consecutive >= this.requiredFrames) { this.suspicious = true; this.state = 'SUSPICIOUS'; }
    } else {
      if (this.inEpisode) { this.episodes++; this.inEpisode = false; }
      this.consecutive = 0;
      this.state = 'NORMAL';
      if (this.episodes >= this.requiredEpisodes) { this.suspicious = true; this.state = 'SUSPICIOUS'; }
    }
    const dur = Math.min(1, this.consecutive / Math.max(1, this.requiredFrames));
    const freq = Math.min(1, this.episodes / Math.max(1, this.requiredEpisodes));
    this.confidence = this.suspicious ? 1.0 : Math.round(Math.max(dur, freq) * 100) / 100;
    return [this.state, this.confidence];
  }
}

/** Front-view COCO-17 skeleton at a desk. turn in [-1, 1] slides the nose between the ears. */
function pose(turn: number, hand: boolean): KP[] {
  const hx = 0.5, r = 0.05;
  const nose: KP = [hx + turn * 0.045, 0.29, 0.9];
  const kp: KP[] = [
    nose,
    [hx + 0.02 + turn * 0.035, 0.27, 0.9], [hx - 0.02 + turn * 0.035, 0.27, 0.9],
    [hx + r, 0.28, 0.9], [hx - r, 0.28, 0.9],
    [0.6, 0.42, 0.9], [0.4, 0.42, 0.9],
    hand ? [0.66, 0.33, 0.9] : [0.64, 0.55, 0.9], [0.36, 0.55, 0.9],
    hand ? [0.65, 0.2, 0.9] : [0.55, 0.63, 0.9], [0.45, 0.63, 0.9],
    [0.57, 0.7, 0.6], [0.43, 0.7, 0.6],
    [0.58, 0.85, 0.1], [0.42, 0.85, 0.1], [0.58, 0.97, 0.1], [0.42, 0.97, 0.1],
  ];
  return kp;
}

const MODES = [
  { id: 'paper', label: 'Eyes on paper', note: 'Small natural sway, never trips a rule' },
  { id: 'glance', label: 'Quick glances', note: 'Under a second each, every 2.5s: five episodes' },
  { id: 'stare', label: 'Long stare', note: 'Holds the turn: 50 frames is 5 seconds' },
  { id: 'hand', label: 'Hand raised', note: 'Rule 2: wrist above shoulder' },
] as const;
type Mode = (typeof MODES)[number]['id'];

type Event = { t: number; tier: string; detail: string };

const STATE_COLOR: Record<State, string> = { NORMAL: '#5BD08A', WARNING: '#F2C14E', SUSPICIOUS: 'var(--page-accent)' };
const SKELETON: [number, number][] = [[5, 6], [5, 7], [7, 9], [6, 8], [8, 10], [5, 11], [6, 12], [11, 12]];

function GuardLab() {
  const [mode, setMode] = useState<Mode | 'manual'>(prefersReducedMotion ? 'manual' : 'glance');
  const [turn, setTurn] = useState(0);
  const [hand, setHand] = useState(false);
  const [view, setView] = useState({ kp: pose(0, false), state: 'NORMAL' as State, conf: 0, consecutive: 0, episodes: 0, ratio: 1, rule: '' as string, frame: 0 });
  const [strip, setStrip] = useState<State[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const an = useRef(new Analyzer());
  const frame = useRef(0);
  const input = useRef({ mode, turn, hand });
  input.current = { mode, turn, hand };
  const stage = useRef<HTMLDivElement>(null);

  const reset = () => { an.current = new Analyzer(); frame.current = 0; setStrip([]); setEvents([]); };

  useEffect(() => {
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    if (stage.current) io.observe(stage.current);
    // The worker samples RTSP at ~10 fps; the analyzer's counters assume fps=10, so this ticks at 100 ms.
    const id = window.setInterval(() => {
      if (!visible) return;
      const f = frame.current++;
      const t = f / 10;
      const { mode, turn, hand } = input.current;
      let tt = turn, hh = hand;
      if (mode === 'paper') { tt = Math.sin(t * 1.3) * 0.18; hh = false; }
      if (mode === 'glance') { const ph = t % 2.5; tt = ph > 1.6 ? 0.8 * Math.sin(((ph - 1.6) / 0.9) * Math.PI) : Math.sin(t * 1.3) * 0.12; hh = false; }
      if (mode === 'stare') { tt = Math.min(0.78, t * 0.6); hh = false; }
      if (mode === 'hand') { tt = Math.sin(t) * 0.1; hh = t > 0.5; }
      const kp = pose(tt, hh);
      const a = an.current;
      const was = a.suspicious;
      const [state, conf] = a.update(kp);
      if (!was && a.suspicious) {
        const why = a.consecutive >= a.requiredFrames ? `sustained ${a.consecutive} frames` : `${a.episodes} episodes`;
        setEvents((ev) => [{ t, tier: 'AUTO_ALERTED', detail: `track 7 · BEHAVIOR_ANOMALY · ${why}` }, ...ev].slice(0, 4));
      }
      setView({ kp, state, conf, consecutive: a.consecutive, episodes: a.episodes, ratio: a.lastRatio, rule: a.lastRule, frame: f });
      setStrip((s) => [...s, state].slice(-100));
    }, 100);
    return () => { clearInterval(id); io.disconnect(); };
  }, []);

  const pick = (m: Mode) => { reset(); setMode(m); };
  const v = view;
  const P = (i: number) => ({ x: 40 + v.kp[i][0] * 320, y: 20 + v.kp[i][1] * 320 });
  const col = STATE_COLOR[v.state];
  const head = P(0);
  const ears = [P(3), P(4)];

  return (
    <div className="lab-grid">
      <div ref={stage} className="panel lab-stage">
        <div className="lab-hud mono">
          <div><span className="muted">Track 7</span><b style={{ color: col }}>{v.state}</b></div>
          <div><span className="muted">Confidence</span><b className="lab-big">{v.conf.toFixed(2)}</b></div>
          <div><span className="muted">Frame</span><b>{String(v.frame).padStart(4, '0')}</b></div>
        </div>
        <svg viewBox="30 40 340 300" className="lab-svg" role="img" aria-label={`Candidate is ${v.state}, confidence ${v.conf.toFixed(2)}`}>
          {Array.from({ length: 6 }, (_, i) => <line key={i} x1="30" x2="370" y1={60 + i * 50} y2={60 + i * 50} stroke="var(--page-fg)" strokeOpacity="0.05" />)}
          <rect x="70" y={20 + 0.66 * 320} width="260" height="70" rx="6" fill="var(--page-fg)" fillOpacity="0.07" stroke="var(--page-fg)" strokeOpacity="0.2" />
          <rect x="160" y={20 + 0.68 * 320} width="80" height="40" rx="2" fill="var(--page-fg)" fillOpacity="0.14" />
          {SKELETON.map(([a, b]) => { const p = P(a), q = P(b); return <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="var(--page-fg)" strokeWidth="6" strokeLinecap="round" />; })}
          <circle cx={(ears[0].x + ears[1].x) / 2} cy={ears[0].y} r="27" fill="none" stroke="var(--page-fg)" strokeWidth="5" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => { const p = P(i); return <circle key={i} cx={p.x} cy={p.y} r={i === 0 ? 5 : 4} fill={i === 0 || (v.rule === 'hand' && (i === 9 || i === 10)) ? col : 'var(--page-fg)'} stroke="var(--page-bg)" strokeWidth="1.5" />; })}
          <line x1={head.x} y1={head.y} x2={ears[0].x} y2={ears[0].y} stroke={col} strokeOpacity="0.8" strokeDasharray="2 3" />
          <line x1={head.x} y1={head.y} x2={ears[1].x} y2={ears[1].y} stroke={col} strokeOpacity="0.8" strokeDasharray="2 3" />
          <rect x="90" y="62" width="220" height="250" fill="none" stroke={col} strokeWidth="2" rx="4" />
          <text x="94" y="56" fontFamily="Geist Mono, monospace" fontSize="11" fill={col}>ID: 7 {v.state}</text>
        </svg>
        <div className="eg-strip" aria-hidden="true">
          {strip.map((s, i) => <i key={i} style={{ background: STATE_COLOR[s] }} />)}
        </div>
        <div className="lab-foot mono">
          <span className="muted">last 10 s at 10 fps</span>
          <span className="muted">ear ratio {v.ratio.toFixed(2)}</span>
        </div>
      </div>

      <div className="lab-side">
        <div>
          <span className="mono muted">Candidate behaviour</span>
          <div className="filters" style={{ margin: '0.8rem 0 0' }} role="group" aria-label="Behaviour">
            {MODES.map((m) => (
              <button key={m.id} className="chip" aria-pressed={mode === m.id} onClick={() => pick(m.id)} title={m.note}>{m.label}</button>
            ))}
          </div>
          <label style={{ display: 'block', marginTop: '1.4rem' }}>
            <span className="mono" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Head turn, drive it yourself</span><span>{mode === 'manual' ? turn.toFixed(2) : 'auto'}</span>
            </span>
            <input className="range" type="range" min={-1} max={1} step={0.01} value={mode === 'manual' ? turn : 0}
              onChange={(e) => { setMode('manual'); setTurn(parseFloat(e.target.value)); }} aria-label="Head turn" />
          </label>
          <label className="lab-toggle mono">
            <input type="checkbox" checked={mode === 'manual' && hand} onChange={(e) => { setMode('manual'); setHand(e.target.checked); }} />
            <span className={`check ${mode === 'manual' && hand ? 'on' : ''}`} /> Raise left hand
          </label>
        </div>

        <div>
          <span className="mono muted">Persistence rule, live</span>
          <div className="lab-states">
            {([
              ['NORMAL', v.state === 'NORMAL', 'no rule tripped this frame'],
              ['WARNING', v.state === 'WARNING', `a rule tripped: ${v.rule === 'hand' ? 'wrist above shoulder' : 'ear ratio > 3 or < 0.33'}`],
              ['SUSPICIOUS', v.state === 'SUSPICIOUS', 'latched for this track until reset'],
            ] as const).map(([n, on, d]) => (
              <div key={n} className={`lab-state ${on ? 'on' : ''}`} style={on ? { borderColor: STATE_COLOR[n], background: `color-mix(in srgb, ${STATE_COLOR[n]} 12%, transparent)` } : undefined}>
                <span>{n}</span><span className="mono muted">{d}</span>
              </div>
            ))}
          </div>
          <div className="lab-depth mono" aria-label={`${v.consecutive} of 50 consecutive frames`}>
            <span>sustain</span><span className="bar"><i style={{ transform: `scaleX(${Math.min(1, v.consecutive / 50)})` }} /></span><span>{v.consecutive}/50</span>
          </div>
          <div className="lab-depth mono" aria-label={`${v.episodes} of 5 episodes`} style={{ marginTop: '0.6rem' }}>
            <span>episodes</span><span className="bar"><i style={{ transform: `scaleX(${Math.min(1, v.episodes / 5)})` }} /></span><span>{v.episodes}/5</span>
          </div>
        </div>

        <div>
          <span className="mono muted" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Routed events</span>
            <button className="ulink mono" onClick={reset}>New candidate</button>
          </span>
          <div className="eg-events">
            {events.map((e, i) => (
              <div key={i} className="eg-event mono"><b>{e.tier}</b><span className="muted">t={e.t.toFixed(1)}s · {e.detail}</span></div>
            ))}
            {!events.length && <span className="mono muted">Nothing routed yet. A single glance never gets this far.</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

const HIGH = 0.85, LOW = 0.4;

function Triage() {
  const [c, setC] = useState(0.62);
  const tier = c < LOW ? 'DISCARDED' : c >= HIGH ? 'AUTO_ALERTED' : 'REVIEW_PENDING';
  const rows = [
    ['AUTO_ALERTED', `≥ ${HIGH.toFixed(2)}`, 'Evidence frame to MinIO with a presigned URL, email to the invigilator mapped to that camera, alert logged.'],
    ['REVIEW_PENDING', `${LOW.toFixed(2)} – ${HIGH.toFixed(2)}`, 'Event saved to PostgreSQL and pushed to the HEC review queue to confirm or dismiss.'],
    ['DISCARDED', `< ${LOW.toFixed(2)}`, 'Returned without touching the database. No row, no email.'],
  ] as const;
  return (
    <div className="panel" style={{ display: 'grid', gap: '1.4rem' }}>
      <label>
        <span className="mono" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>confidence_score</span><span>{c.toFixed(2)}</span>
        </span>
        <input className="range" type="range" min={0} max={1} step={0.01} value={c} onChange={(e) => setC(parseFloat(e.target.value))} aria-label="Confidence score" />
      </label>
      <div className="lab-states" style={{ marginTop: 0 }}>
        {rows.map(([n, range, d]) => (
          <div key={n} className={`lab-state eg-tier ${tier === n ? 'on' : ''}`}>
            <span>{n}<span className="mono muted" style={{ display: 'block', marginTop: 4 }}>{range}</span></span>
            <span className="body" style={{ fontSize: 14 }}>{d}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const PIPE = [
  { name: 'Capture', items: ['CCTV RTSP', 'OpenCV', 'frame sampling'] },
  { name: 'Queue', items: ['Redis', 'Celery GPU workers'] },
  { name: 'Detect', items: ['YOLOv11', 'YOLOv11-Pose', 'track IDs'] },
  { name: 'Classify', items: ['persistence rules', 'LSTM / GRU', 'TensorRT export'] },
  { name: 'Triage', items: ['0.85 / 0.40 thresholds', 'review queue'] },
  { name: 'Act', items: ['MinIO evidence', 'SMTP alert', 'PostgreSQL log', 'Django + HTMX'] },
];

const FEATURES = [
  ['Persistence over instinct', 'One frame of a turned head means nothing. A candidate only becomes suspicious after 5 seconds of continuous anomaly, or after 5 separate episodes.'],
  ['Two plain rules', 'Head turn is the ratio of nose-to-ear distances; past 3:1 either way, it counts. A wrist above its shoulder counts too. Both read COCO keypoints the pose model already produces.'],
  ['Per-person state', 'Every tracked ID keeps its own counters, and once suspicious it stays latched, so one candidate cannot flood the queue with repeat alerts.'],
  ['Three tiers, one human', 'High confidence goes straight to the invigilator; the middle band waits for an exam cell reviewer; the rest is dropped before it reaches the database.'],
  ['Evidence, not a ping', 'High-tier alerts package the annotated frame into MinIO and email the invigilator a presigned link with the lecture hall, class and time.'],
  ['Hall mapping', 'Each camera maps to a lecture hall and an invigilator. If a camera has no active mapping, the event is still logged but nobody is emailed by mistake.'],
];

export default function ExamCellGuard() {
  const f = flagshipBySlug('examcell-guard');
  return (
    <ProductShell f={f} links={[{ label: 'View on GitHub', href: f.repo! }]}>
      <section className="section wrap">
        <SectionHead n="01" label="Invigilator lab" right="behavior_analyzer.py, ported" />
        <div className="split2" style={{ marginBottom: 'clamp(2rem, 5vw, 4rem)', alignItems: 'end' }}>
          <Split text="Glance, stare, or raise a hand." className="display h-md" />
          <p className="body" data-reveal>
            This runs the analyzer from the repo frame by frame at 10 fps: the same two rules, the same 50-frame and 5-episode limits, the same confidence. The only stand-in is the skeleton, which comes from these controls instead of YOLOv11-Pose on a camera feed.
          </p>
        </div>
        <div data-reveal><GuardLab /></div>
      </section>

      <section className="section wrap" style={{ paddingTop: 0 }}>
        <SectionHead n="02" label="Triage" right="route_detection_event()" />
        <div className="split2">
          <div>
            <Split text="Not every flag deserves an email." className="display h-md" />
            <p className="body" data-reveal style={{ marginTop: '1.5rem' }}>
              A Celery task sorts every detection by confidence before anything leaves the server. Drag the score to see which path an event would take, using the thresholds from the service config.
            </p>
          </div>
          <div data-reveal><Triage /></div>
        </div>
      </section>

      <section className="section wrap" style={{ paddingTop: 0 }}>
        <SectionHead n="03" label="Pipeline" right="Camera to inbox" />
        <div className="split2">
          <div>
            <Split text="Self-hosted, end to end." className="display h-md" />
            <p className="body" data-reveal style={{ marginTop: '1.5rem' }}>
              Frames never leave the building. A FastAPI service starts and stops camera streams, GPU workers pull frames off Redis, and a Django dashboard with HTMX gives the exam cell a live monitor, the review queue and an alert log.
            </p>
          </div>
          <div className="layers" data-reveal>
            {PIPE.map((l) => (
              <div key={l.name} className="layer">
                <span className="mono">{l.name}</span>
                <span className="chips">{l.items.map((i) => <span key={i}>{i}</span>)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section wrap" style={{ paddingTop: 0 }}>
        <SectionHead n="04" label="Engineering details" right="Why it stays quiet" />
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

      <section className="section wrap" style={{ paddingTop: 0 }}>
        <SectionHead n="05" label="The rule" right="ml/models/behavior_analyzer.py" />
        <div className="split2">
          <Split text="Short-window rules, long-window patience." className="display h-md" />
          <pre className="code" data-reveal>
            <span className="c"># Rule 1: extreme head turn</span>{'\n'}ratio = dist(nose, l_ear) / dist(nose, r_ear){'\n'}<span className="k">if</span> ratio &gt; <span className="s">3.0</span> <span className="k">or</span> ratio &lt; <span className="s">0.33</span>:{'\n'}    is_anomalous = <span className="k">True</span>{'\n\n'}<span className="c"># Rule 2: hand raised above the shoulder</span>{'\n'}<span className="k">if</span> l_wrist[<span className="s">1</span>] &lt; l_shoulder[<span className="s">1</span>] - <span className="s">0.05</span>:{'\n'}    is_anomalous = <span className="k">True</span>{'\n\n'}<span className="c"># Persistence: 5 s at 10 fps, or 5 episodes</span>{'\n'}<span className="k">if</span> consecutive &gt;= <span className="s">50</span> <span className="k">or</span> episodes &gt;= <span className="s">5</span>:{'\n'}    state = SUSPICIOUS
          </pre>
        </div>
      </section>
    </ProductShell>
  );
}
