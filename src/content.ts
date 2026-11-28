// Single source of truth for portfolio content. Sourced from the November 2026 resume,
// github.com/DYNAMOatGHUB, github.com/AquaverseAI/AquaVerse and github.com/LLM-project-Team.

export const PROFILE = {
  name: 'Dhyanesh Mahendiran',
  first: 'Dhyanesh',
  last: 'Mahendiran',
  role: 'AI Engineer',
  location: 'Coimbatore, India',
  college: 'Sri Shakthi Institute of Engineering & Technology',
  degree: 'B.Tech Artificial Intelligence & Data Science, 2024 - 2028',
  email: 'dhyanshm23@gmail.com',
  github: 'https://github.com/DYNAMOatGHUB',
  linkedin: 'https://www.linkedin.com/in/dhyaneshmahendiran272307/',
  linkedinHandle: '/in/dhyaneshmahendiran272307',
  leetcode: 'https://leetcode.com/u/Dhyanesh_M_07/',
  huggingface: 'https://huggingface.co/DYNAMOatHUGGINGFACE',
  resume: '/resume.pdf',
  statement:
    'I build AI that runs where the data already lives: a pond sensor, an 8B model on a local GPU, a CCTV feed in an exam hall. Most of my projects start with a model that is almost good enough and end with the unglamorous parts that make it trustworthy: whether every number in the advice is real, whether a tool call is safe to run, and whether an alert is worth waking someone for.',
};

export type Metric = { value: string; label: string };

export type Flagship = {
  slug: 'aquaverse' | 'slmrouter' | 'examcell-guard';
  path: string;
  index: string;
  name: string;
  kicker: string;
  tagline: string;
  summary: string;
  role: string;
  stack: string[];
  metrics: Metric[];
  repo?: string;
  live?: string;
  accent: string;
  bg: string;
  fg: string;
  /** Light-background theme: switches hairlines and muted text to dark variants. */
  light?: boolean;
  /** Muted text colour on a light theme. */
  muted?: string;
};

export const FLAGSHIPS: Flagship[] = [
  {
    slug: 'aquaverse',
    path: '/aquaverse',
    index: '01',
    name: 'AquaVerse AI',
    kicker: 'Predictive analytics for aquaculture',
    tagline: 'Models that see a pond in trouble early, and an LLM that may not invent a number.',
    summary:
      'AquaVerse AI warns fish and shrimp farmers and extension officers in Tamil Nadu before a pond goes wrong. A quantitative core produces every number: mortality and disease risk, overnight oxygen forecasts, growth. A Qwen3-8B reasoning layer with LoRA adapters explains those numbers, and a server-side validator rejects any reply that contains one the models did not produce. My part was the machine learning: the multimodal M2 health model, the M1 chemistry adapter, calibration, drift monitoring and the harness that evaluates all of it.',
    role: 'Machine Learning Engineer in a team of five: M2 health model, M1 chemistry QLoRA, calibration, evaluation, drift',
    stack: ['Python', 'PyTorch', 'LightGBM', 'EBM', 'PatchTST', 'scikit-learn', 'Qwen3-8B', 'QLoRA / Unsloth', 'vLLM', 'MLflow', 'FastAPI', 'TimescaleDB'],
    metrics: [
      { value: '0.80', label: 'AUC-PR, M2 health fusion' },
      { value: '0.050', label: 'Brier, calibrated M3' },
      { value: '5,000', label: 'synthetic crop cycles' },
    ],
    repo: 'https://github.com/AquaverseAI/AquaVerse',
    accent: '#3FD0C9',
    bg: '#06161A',
    fg: '#E4F2F1',
  },
  {
    slug: 'slmrouter',
    path: '/slmrouter',
    index: '02',
    name: 'SLMRouter',
    kicker: 'Reliable tool calling for small local LLMs',
    tagline: 'An 8B model that calls the right function, once.',
    summary:
      'SLMRouter is a zero-dependency Python library that lets a 7B or 8B model on Ollama or llama.cpp call your Python functions. Instead of asking a small model to write JSON and fix its own mistakes, it treats the model as a deterministic router: one short prompt, one line back, parsed and type-checked in code. A query makes at most 1 + max_repairs model calls, so a retry loop cannot run away.',
    role: 'Lead Developer in a team of four: orchestrator, simulator and evaluation, CLI and release',
    stack: ['Python 3.10+', 'stdlib only', 'Ollama', 'llama.cpp', 'Llama 3 8B', 'Mistral 7B', 'GitHub Actions', 'PyPI'],
    metrics: [
      { value: '50/50', label: 'tool + argument picks' },
      { value: '795', label: 'injected faults' },
      { value: '0.003', label: 'ms p99 parse time' },
    ],
    repo: 'https://github.com/DYNAMOatGHUB/SLM-Router',
    live: 'https://pypi.org/project/slmrouter/',
    accent: '#C2410C',
    bg: '#ECE8DF',
    fg: '#1B1814',
    light: true,
    muted: '#5E574D',
  },
  {
    slug: 'examcell-guard',
    path: '/examcell-guard',
    index: '03',
    name: 'ExamCell Guard',
    kicker: 'Real-time exam hall anomaly detection',
    tagline: 'It flags the stare that lasts, not the glance that does not.',
    summary:
      'A self-hosted system that watches live CCTV in an exam hall. OpenCV pulls the RTSP streams, Celery and Redis hand frames to GPU workers, and YOLOv11 with YOLOv11-Pose tracks every candidate. Behaviour has to persist before anything is flagged, and each detection is triaged by confidence: high goes straight to the invigilator by email with evidence, mid waits in a review queue, low is dropped.',
    role: 'Machine Learning & Backend Engineer: vision pipeline, inference service, triage and alerts',
    stack: ['Python', 'PyTorch', 'YOLOv11', 'YOLOv11-Pose', 'TensorRT', 'OpenCV', 'FastAPI', 'Django', 'HTMX', 'Celery', 'Redis', 'PostgreSQL', 'MinIO', 'Docker'],
    metrics: [
      { value: '17', label: 'keypoints per candidate' },
      { value: '3', label: 'confidence tiers' },
      { value: '0', label: 'cloud calls' },
    ],
    repo: 'https://github.com/DYNAMOatGHUB/Realtime-Exam-Malpractice-Detection',
    accent: '#FF5A4E',
    bg: '#100D0E',
    fg: '#F1ECEA',
  },
];

export const flagshipBySlug = (slug: Flagship['slug']) => FLAGSHIPS.find((f) => f.slug === slug)!;

export type WorkKind = 'LLM' | 'Vision' | 'ML' | 'Web';

export type Work = {
  name: string;
  kind: WorkKind;
  blurb: string;
  stack: string[];
  year: string;
  href: string;
  org?: string;
  route?: string;
};

const GH = 'https://github.com/DYNAMOatGHUB';

export const WORKS: Work[] = [
  { name: 'AquaVerse AI', kind: 'ML', route: '/aquaverse', org: 'AquaverseAI', year: '2026',
    blurb: 'Aquaculture risk platform. I built the ML: a gated multimodal health model over water chemistry and stock photos, a QLoRA chemistry adapter on Qwen3-8B, calibration and a pond-wise evaluation harness.',
    stack: ['PyTorch', 'LightGBM', 'QLoRA', 'MLflow'], href: 'https://github.com/AquaverseAI/AquaVerse' },
  { name: 'SLMRouter', kind: 'LLM', route: '/slmrouter', year: '2026',
    blurb: 'Zero-dependency Python library that lets a local 7B/8B model call your functions reliably. One bounded decision per query; 50/50 correct picks on Llama 3 8B and Mistral 7B.',
    stack: ['Python stdlib', 'Ollama', 'llama.cpp'], href: 'https://github.com/DYNAMOatGHUB/SLM-Router' },
  { name: 'ExamCell Guard', kind: 'Vision', route: '/examcell-guard', year: '2026',
    blurb: 'Watches exam-hall CCTV with YOLOv11 and pose tracking, flags behaviour that persists, and emails the invigilator evidence when confidence is high.',
    stack: ['YOLOv11', 'Celery', 'Django'], href: `${GH}/Realtime-Exam-Malpractice-Detection` },
  { name: 'POSE_FIT', kind: 'Vision', year: '2025',
    blurb: 'Face-identified, pose-scored squat tracker with angle-based rep counting. Smart India Hackathon 2025 finalist.',
    stack: ['OpenCV', 'MediaPipe', 'Firebase'], href: `${GH}/POSE_FIT` },
  { name: 'CLARA.AI', kind: 'LLM', org: 'LLM-project-Team', year: '2026',
    blurb: 'Academic admin platform: circulars drafted by a local Llama, mark-sheet PDFs parsed into PostgreSQL, and a chat bar that answers with a table, a chart or a paragraph.',
    stack: ['Django', 'PostgreSQL', 'Ollama'], href: 'https://github.com/LLM-project-Team/CLARA.AI' },
  { name: 'Business Entity Resolution', kind: 'ML', year: '2026',
    blurb: 'Amazon ML Challenge 2026 entry: five blockers, pair features, LightGBM plus a cross-encoder, tuned for macro F0.5.',
    stack: ['LightGBM', 'FAISS', 'MiniLM'], href: `${GH}/Business_Entity_Resolution` },
  { name: 'Civic Pulse', kind: 'Web', year: '2026',
    blurb: 'Citizens drop a pin, Gemini reads the text and the photo, and ward officers get a ranked, de-duplicated queue instead of 50 WhatsApp messages.',
    stack: ['JavaScript', 'Gemini', 'Maps'], href: 'https://civic-pulse-frontend-gamma.vercel.app' },
  { name: 'Medical Prescription Analyzer', kind: 'Vision', year: '2026',
    blurb: 'Reads handwritten prescriptions with a local Qwen2.5-VL and returns medicine, dosage, frequency and duration as JSON.',
    stack: ['Qwen2.5-VL', 'FastAPI', 'Streamlit'], href: `${GH}/Medical-Prescription-Analyzer` },
  { name: 'TraceFace-Web3', kind: 'Vision', year: '2026',
    blurb: 'Face crop, reverse image search, then a SHA-256 of what was found written to a local Ethereum chain. Built for HH Goa 2026.',
    stack: ['dlib', 'FastAPI', 'Hardhat'], href: `${GH}/TraceFace-Web3` },
  { name: 'Voice RAG (Tamil)', kind: 'LLM', year: '2026',
    blurb: 'Speak a question in Tamil, get a grounded JSON answer over MS MARCO passages, with relevance and groundedness gates and per-stage timings.',
    stack: ['LangGraph', 'Qdrant', 'Sarvam STT'], href: `${GH}/Voice_RAG` },
  { name: 'BoardSYNC', kind: 'Vision', year: '2026',
    blurb: 'Turns a lecture recording into a teaching report: SSIM-stable board frames read by a VLM, Whisper transcripts, and an Android capture app.',
    stack: ['Qwen2.5-VL', 'Whisper', 'Kotlin'], href: `${GH}/BoardSYNC` },
  { name: 'EduHelm', kind: 'Web', year: '2025',
    blurb: 'Django learning platform with courses, mentors, study tracking, groups and leaderboards.',
    stack: ['Django', 'MongoDB'], href: `${GH}/EduHelm.2025` },
];

export const STATS: Metric[] = [
  { value: String(WORKS.length), label: 'projects on this page' },
  { value: 'Top 8%', label: 'Amazon ML Challenge, 4,000+ teams' },
  { value: 'SIH', label: 'Smart India Hackathon finalist' },
  { value: '8.12', label: 'CGPA' },
];

export const CAPABILITIES: { title: string; items: string[] }[] = [
  { title: 'Generative AI', items: ['Llama 3 / Mistral on Ollama', 'Self-hosted vLLM', 'SLM tool calling', 'RAG pipelines', 'LangChain / LangGraph', 'LLM output guardrails'] },
  { title: 'ML & Computer Vision', items: ['PyTorch', 'Multimodal fusion (GMU)', 'LightGBM / EBM / PatchTST', 'QLoRA fine-tuning (Unsloth)', 'Calibration & drift (PSI)', 'YOLOv11 / TensorRT', 'MLflow'] },
  { title: 'Backend & Data', items: ['Python', 'SQL', 'FastAPI', 'Django + HTMX', 'PostgreSQL / TimescaleDB / PostGIS', 'Celery / Redis', 'MongoDB / MySQL / Firebase'] },
  { title: 'Tools & Platforms', items: ['Docker', 'Git / GitHub Actions', 'Flutter + Drift', 'MinIO', 'Vercel', 'Ollama / llama.cpp'] },
];

export const PATH: { year: string; title: string; detail: string }[] = [
  { year: '2026', title: 'ML engineer, AquaVerse AI', detail: 'In development. Built the multimodal M2 health model, the M1 chemistry QLoRA adapter on Qwen3-8B, model calibration, drift monitoring and a pond-wise evaluation harness for an aquaculture risk platform.' },
  { year: '2026', title: 'Lead developer, SLMRouter', detail: 'Led a team of four to publish a zero-dependency tool-calling library for local 7B/8B models: 50/50 correct tool and argument picks on Llama 3 8B and Mistral 7B, and zero false executions across 795 injected faults.' },
  { year: '2026', title: 'Amazon ML Challenge, top 8%', detail: 'Placed in the top 8% of more than 4,000 teams.' },
  { year: '2026', title: 'ML & backend engineer, ExamCell Guard', detail: 'Built a self-hosted exam hall monitor: RTSP capture, YOLOv11 and pose tracking on GPU workers, confidence-tiered review queues and email alerts to invigilators.' },
  { year: '2025', title: 'Smart India Hackathon finalist', detail: 'POSE_FIT made the finals: face ID, MediaPipe pose and angle-based rep scoring.' },
  { year: '2025', title: 'MobilityX 2.0 at the TN Global Startup Summit', detail: 'Showed an ML-based EV battery digital twin for health prediction and lifecycle decisions, software track, at Codissia, Coimbatore.' },
  { year: '2025', title: 'Tech Lead, Research & AI Innovation', detail: 'Department of AI & DS, Sri Shakthi Institute of Engineering and Technology, through 2028.' },
  { year: '2024', title: 'B.Tech AI & DS, Sri Shakthi', detail: 'CGPA 8.12. Before that, HSC at Kids Club Senior Secondary School, Tirupur, with 86%.' },
];
