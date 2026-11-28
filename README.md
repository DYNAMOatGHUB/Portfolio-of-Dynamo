# Dhyanesh Mahendiran | Portfolio

[![GitHub](https://img.shields.io/badge/GitHub-DYNAMOatGHUB-111?style=for-the-badge&logo=github)](https://github.com/DYNAMOatGHUB)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Dhyanesh_Mahendiran-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/dhyaneshmahendiran272307/)
[![Hugging Face](https://img.shields.io/badge/Hugging_Face-DYNAMOatHUGGINGFACE-FFD21E?style=for-the-badge&logo=huggingface&logoColor=black)](https://huggingface.co/DYNAMOatHUGGINGFACE)

An editorial, motion-led portfolio with a dedicated, interactive page for each flagship project.

## Routes

| Route | What it is |
| --- | --- |
| `/` | Hero shader, statement, pinned horizontal flagship reel, filterable index of all work, capabilities, path, contact |
| `/aquaverse` | AquaVerse AI: predictive analytics for aquaculture (ML engineer). A guardrail lab running a port of `number_validator.py`, plus the M2 multimodal training pipeline and evaluation results |
| `/slmrouter` | SLMRouter: reliable tool calling for small local LLMs. A router lab running the ported parser, coercion and bounded repair loop against the 16 fault classes |
| `/examcell-guard` | ExamCell Guard: real-time exam hall anomaly detection. An invigilator lab running a port of `behavior_analyzer.py` at 10 fps, plus the confidence triage from `alert_router.py` |

## Design system

- Type: Instrument Serif (display), Geist (text), Geist Mono (metadata)
- Motion: Lenis smooth scroll driven by the GSAP ticker, ScrollTrigger reveals, a pinned horizontal reel, and a clip-path curtain between routes
- WebGL: one fullscreen contour shader (three.js). Scroll velocity bends it, the cursor lenses it, and it pauses when off-screen or when the tab is hidden
- Accessibility: skip link, keyboard-operable demos, `prefers-reduced-motion` respected throughout

## Structure

```
src/content.ts            all copy, flagships, works, capabilities, path
src/lib/router.tsx        history router + curtain transitions
src/lib/smooth.ts         Lenis + GSAP wiring, scroll velocity
src/lib/motion.tsx        reveal / split-text hooks, page meta
src/lib/slmrouter.ts      parser, coercion, executor and agent loop port (SLMRouter lab)
src/components/           Field (shader), Chrome (nav, cursor, preloader, footer), ProductShell, FlagVisual
src/pages/                Home, AquaVerse, SlmRouter (+ SlmRouterParts, slmLive), ExamCellGuard
```

Edit `src/content.ts` to add or change work. `FLAGSHIPS` drives the reel and the nav; projects with a `route` link to their demo page.

## Contact form (SMTP)

`POST /api/contact` sends mail through Nodemailer. It's in `api/contact.ts`, which runs as a Vercel function and is also mounted on the Express dev server. Set these env vars (Vercel project settings, or `.env` locally):

| Var | Example |
| --- | --- |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `465` |
| `SMTP_USER` | your Gmail address |
| `SMTP_PASS` | a Gmail App Password (not your login password) |
| `CONTACT_TO` | inbox to deliver to (defaults to `SMTP_USER`) |

It validates input, strips newlines from headers, sets Reply-To to the sender, rate-limits each IP to 3 messages per 10 minutes, and drops bot submissions with a honeypot field.

## Resume

The PDF lives at `public/resume.pdf`. Every Resume button links to `/resume.pdf`.

## Run

```bash
npm install
npm run dev      # Express + Vite on http://localhost:4580 (override with PORT=...)
npm run build    # static bundle in dist/ + dist/server.cjs
npm run lint     # tsc --noEmit
```

Deploys on Vercel. `vercel.json` rewrites every non-asset path to the SPA.

---

## About me

I'm **Dhyanesh Mahendiran**, an AI engineer and third-year Artificial Intelligence & Data Science student at **Sri Shakthi Institute of Engineering & Technology**, Coimbatore (CGPA **8.12**).

- **Generative AI**: RAG pipelines with LangChain and FastAPI, self-hosted vLLM behind number-validation guardrails, reliable tool calling for local 7B/8B models with Ollama and llama.cpp.
- **Computer vision**: YOLOv11 and YOLOv11-Pose with TensorRT, OpenCV and MediaPipe pose estimation, vision-language models.
- Top 8% in the Amazon ML Challenge (4,000+ teams), Smart India Hackathon finalist, Tech Lead of Research & AI Innovation in the AI & DS department.

## Featured projects

| Project | Description | Stack |
|---|---|---|
| **[AquaVerse AI](https://github.com/AquaverseAI/AquaVerse)** | Aquaculture risk platform. ML engineer: gated multimodal M2 health model, M1 chemistry QLoRA on Qwen3-8B, calibration, drift and evaluation | PyTorch, LightGBM, QLoRA, MLflow |
| **[SLMRouter](https://github.com/DYNAMOatGHUB/SLM-Router)** | Zero-dependency tool calling for local 7B/8B models: 50/50 correct picks on Llama 3 8B and Mistral 7B, 0 false executions across 795 faults | Python stdlib, Ollama, llama.cpp |
| **[ExamCell Guard](https://github.com/DYNAMOatGHUB/Realtime-Exam-Malpractice-Detection)** | Self-hosted exam hall anomaly detection from live CCTV, with confidence-tiered review queues and email alerts | YOLOv11, TensorRT, Celery, Django |

## Contact

- **Email**: [dhyanshm23@gmail.com](mailto:dhyanshm23@gmail.com)
- **LinkedIn**: [linkedin.com/in/dhyaneshmahendiran272307](https://www.linkedin.com/in/dhyaneshmahendiran272307/)
- **GitHub**: [github.com/DYNAMOatGHUB](https://github.com/DYNAMOatGHUB)
- **LeetCode**: [leetcode.com/u/Dhyanesh_M_07](https://leetcode.com/u/Dhyanesh_M_07/)
- **Location**: Coimbatore, Tamil Nadu, India
