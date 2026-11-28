import { Flagship } from '../content';

const MONO = 'Geist Mono, monospace';

/** Lightweight, code-native hero visual for each flagship card (no image payload). */
export default function FlagVisual({ slug, accent }: { slug: Flagship['slug']; accent: string }) {
  if (slug === 'slmrouter') {
    // A small model's messy reply on the left of the arrow, what the router made of it on the right.
    const rows: [string, string, string][] = [
      ['model', '```', 'muted'],
      ['', "action: get_weather(city='Pune')", 'reply'],
      ['', '```', 'muted'],
      ['parse', 'fence, case, quotes: recovered', 'ok'],
      ['bind', 'city="Pune", unit="c" (default)', 'ok'],
      ['run', 'get_weather -> Pune: 31 c, clear', 'ok'],
    ];
    return (
      <svg viewBox="0 0 400 400" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="400" fill="#1B1814" />
        <circle cx="330" cy="70" r="170" fill={accent} fillOpacity="0.14" />
        <rect x="34" y="56" width="332" height="288" rx="10" fill="#ECE8DF" />
        <text x="52" y="84" fontFamily={MONO} fontSize="10" fill="#1B1814" fillOpacity="0.55">$ slmrouter "Weather in Pune?"</text>
        {rows.map(([k, v, tone], i) => (
          <g key={i} transform={`translate(52 ${112 + i * 24})`}>
            <text fontFamily={MONO} fontSize="10" fill="#1B1814" fillOpacity="0.45">{k}</text>
            {tone === 'ok' && <circle cx="50" cy="-3.5" r="3.5" fill={accent} />}
            <text x="60" fontFamily={MONO} fontSize="10" fill={tone === 'reply' ? accent : '#1B1814'} fillOpacity={tone === 'muted' ? 0.4 : 1}>{v}</text>
          </g>
        ))}
        <line x1="52" y1="268" x2="348" y2="268" stroke="#1B1814" strokeOpacity="0.15" />
        <text x="52" y="292" fontFamily={MONO} fontSize="10.5" fill="#1B1814">status: tool / provenance: tool</text>
        <text x="52" y="314" fontFamily={MONO} fontSize="10.5" fill={accent}>model_calls: 1 / ceiling 2</text>
      </svg>
    );
  }
  if (slug === 'aquaverse') {
    // A pond's oxygen trace dipping under the alert line, and an advisory with each number checked.
    const pts = [72, 70, 69, 71, 74, 78, 83, 90, 98, 108, 120, 134, 150, 168];
    const path = pts.map((y, i) => `${i ? 'L' : 'M'} ${40 + i * 24} ${y + 40}`).join(' ');
    return (
      <svg viewBox="0 0 400 400" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="400" fill="#06161A" />
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} d={`M 0 ${250 + i * 22} Q 100 ${240 + i * 22} 200 ${250 + i * 22} T 400 ${250 + i * 22}`} fill="none" stroke={accent} strokeOpacity={0.05 + i * 0.02} />
        ))}
        <text x="40" y="70" fontFamily={MONO} fontSize="10" fill="#E4F2F1" fillOpacity="0.55">DO mg/L · overnight</text>
        <line x1="40" y1="168" x2="360" y2="168" stroke="#FF6B5A" strokeDasharray="4 5" strokeOpacity="0.8" />
        <text x="300" y="160" fontFamily={MONO} fontSize="9" fill="#FF6B5A">alert 4.0</text>
        <path d={path} fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={40 + 13 * 24} cy={208} r="6" fill={accent} stroke="#06161A" strokeWidth="2" />
        <g transform="translate(40 252)">
          <rect width="320" height="104" rx="12" fill="#E4F2F1" />
          <text x="16" y="28" fontFamily={MONO} fontSize="9" fill="#06161A" fillOpacity="0.55">number_validator.py</text>
          <text x="16" y="52" fontFamily={MONO} fontSize="10.5" fill="#06161A">risk <tspan fontWeight="600">0.81</tspan>, DO <tspan fontWeight="600">2.74</tspan> → <tspan fontWeight="600">2.6</tspan> mg/L</text>
          <text x="16" y="74" fontFamily={MONO} fontSize="10.5" fill="#06161A" fillOpacity="0.5" textDecoration="line-through">run 2 aerators for 45 min</text>
          <text x="16" y="94" fontFamily={MONO} fontSize="10" fill="#C2412F">NumberMismatchError: ['2', '45']</text>
        </g>
      </svg>
    );
  }
  if (slug === 'examcell-guard') {
    // A CCTV frame of desks; one tracked candidate boxed in red.
    const seats = [[70, 120], [170, 120], [270, 120], [70, 230], [170, 230], [270, 230]];
    const ids = [3, 2, 8, 4, 7, 5];
    return (
      <svg viewBox="0 0 400 400" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="400" fill="#100D0E" />
        <text x="24" y="36" fontFamily={MONO} fontSize="10" fill="#F1ECEA" fillOpacity="0.6">CAM_01 · LH-204 · REC</text>
        <circle cx="370" cy="32" r="5" fill={accent} />
        {seats.map(([x, y], i) => {
          const hot = i === 4;
          const c = hot ? accent : i === 1 ? '#F2C14E' : '#5BD08A';
          return (
            <g key={i}>
              <circle cx={x + 30} cy={y - 18} r="13" fill="none" stroke="#F1ECEA" strokeOpacity="0.8" strokeWidth="3" />
              <path d={`M ${x + 8} ${y + 26} Q ${x + 30} ${y - 2} ${x + 52} ${y + 26}`} fill="none" stroke="#F1ECEA" strokeOpacity="0.8" strokeWidth="3" />
              {hot && <line x1={x + 52} y1={y + 20} x2={x + 66} y2={y - 26} stroke="#F1ECEA" strokeWidth="3" strokeLinecap="round" />}
              <rect x={x - 6} y={y + 28} width="72" height="18" rx="3" fill="#F1ECEA" fillOpacity="0.12" />
              <rect x={x - 2} y={y - 40} width="66" height="70" rx="3" fill="none" stroke={c} strokeWidth={hot ? 2 : 1} strokeOpacity={hot ? 1 : 0.6} />
              <text x={x - 2} y={y - 45} fontFamily={MONO} fontSize="8" fill={c}>{`ID ${ids[i]}`}{hot ? ' SUSPICIOUS' : i === 1 ? ' WARNING' : ''}</text>
            </g>
          );
        })}
        <g transform="translate(24 318)">
          <rect width="352" height="56" rx="10" fill={accent} fillOpacity="0.12" stroke={accent} />
          <text x="14" y="23" fontFamily={MONO} fontSize="10" fill={accent}>AUTO_ALERTED · conf 0.99</text>
          <text x="14" y="42" fontFamily={MONO} fontSize="10" fill="#F1ECEA" fillOpacity="0.75">evidence → MinIO · email → invigilator</text>
        </g>
      </svg>
    );
  }
  return null;
}
