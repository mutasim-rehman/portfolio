import type {
  AppId,
  CatalogProject,
  ClassicProject,
  FlagshipProject,
  OwnRepoFallback,
  ResearchPaper,
  TimelineItem,
  UpstreamRepo,
} from '../types';

export const PROFILE = {
  name: 'Mutasim ur Rehman',
  shortName: 'Mutasim',
  roleLine: 'CS student · builder · open-source contributor',
  school: 'FAST-NUCES Islamabad',
  degree: 'B.S. Computer Science, majoring in Data Science',
  years: '2024 – 2028',
  location: 'Islamabad, Pakistan',
  email: 'motasimurrehman565@gmail.com',
  github: 'https://github.com/mutasim-rehman',
  githubUser: 'mutasim-rehman',
  linkedin: 'https://www.linkedin.com/in/mutasim-ur-rehman/',
  instagram: 'https://www.instagram.com/mutasim_rehman/',
  discord: 'https://discord.gg/chocolatemuffin5289',
  fdc: 'https://fastdevelopers.club',
  site: 'https://mutasim-rehman.vercel.app',
  bio: 'I am a computer science student majoring in data science, currently exploring LLMs and generative AI through curiosity-driven, hands-on projects. I enjoy building things that start with a question and end with something tangible.',
  welcome:
    'Welcome to the Grand Bistro of Ideas, where every line of code is seasoned with creativity.',
} as const;

export const FLAGSHIP_PROJECTS: FlagshipProject[] = [
  {
    id: 'git-city',
    title: 'Git City',
    blurb:
      'A 3D multiplayer city where every building is a GitHub user. Explore, drive vehicles, and complete side quests built from developer activity.',
    year: '2026',
    tags: ['Three.js', 'Next.js', 'Multiplayer'],
    image: '/assets/projects/git-city.png',
    live: 'https://git-pakistan.vercel.app',
    github: 'https://github.com/mutasim-rehman/git-city',
  },
  {
    id: 'jarvis',
    title: 'Jarvis',
    blurb:
      'A cross-device AI assistant that understands commands, automates desktop tasks, and interacts across mobile, desktop, and web.',
    year: '2026',
    tags: ['Python', 'Voice', 'Agents'],
    image: '/assets/projects/jarvis.png',
    live: 'https://jarvis-labs.vercel.app',
    github: 'https://github.com/mutasim-rehman/jarvis',
  },
  {
    id: 'rubiks',
    title: "Rubik's Cube Solver",
    blurb:
      "A computer-vision Rubik's Cube solving robot with ML-assisted color classification and algorithmic solving.",
    year: '2026',
    tags: ['OpenCV', 'Python', 'Robotics'],
    image: '/assets/projects/rubiks.png',
    live: 'https://rubiks-cube-solver-phi.vercel.app',
    github: 'https://github.com/mutasim-rehman/rubiks-cube-solver',
  },
  {
    id: 'dayfold',
    title: 'Project Dayfold',
    blurb: 'A personalized English and Urdu daily newspaper MVP, built for a hackathon.',
    year: '2026',
    tags: ['TypeScript', 'Hackathon', 'Urdu'],
    image: '/assets/projects/dayfold.png',
    live: 'https://project-dayfold.vercel.app',
    github: 'https://github.com/mutasim-rehman/project-dayfold',
  },
  {
    id: 'wallet',
    title: 'Walle-T',
    blurb: 'A financial application with stock market prediction and a financial advisor chatbot.',
    year: '2026',
    tags: ['React', 'Finance', 'Chatbot'],
    image: '/assets/projects/wallet.png',
    live: 'https://walle-t.vercel.app',
    github: 'https://github.com/mutasim-rehman/walle-t',
  },
  {
    id: 'proposal-iq',
    title: 'Proposal IQ',
    blurb: 'An AI-powered bid and proposal response MVP built for the CUST Hackathon.',
    year: '2026',
    tags: ['FastAPI', 'RAG', 'Hackathon'],
    image: '/assets/projects/proposal-iq.png',
    github: 'https://github.com/mutasim-rehman/proposal-iq',
  },
  {
    id: 'framecraft',
    title: 'Framecraft Skill',
    blurb:
      'Complementary skills for tactile collage-style vertical reels, covering filmed footage and fully animated paper-collage stories.',
    year: '2026',
    tags: ['Python', 'Video', 'Skills'],
    image: '/assets/projects/framecraft.jpg',
    github: 'https://github.com/mutasim-rehman/framecraft-skill',
  },
];

export const CLASSIC_PROJECTS: ClassicProject[] = [
  {
    id: 'neo',
    title: 'Near Earth Objects',
    description:
      'Explore near-Earth objects and asteroids in this educational simulation, including trajectories, compositions, and potential risks.',
    role: 'Frontend & Simulation',
    year: '2024',
    image: '/assets/projects/neo.png',
    tags: ['Simulation', 'Space', 'Education'],
    link: 'https://mutasim-rehman.github.io/Near-Earth-Objects/',
    github: 'https://github.com/mutasim-rehman/Near-Earth-Objects',
  },
  {
    id: 'solar-3d',
    title: '3D Solar System simulation',
    description:
      'An immersive 3D solar system with planets, moons, and asteroids, built to make orbital neighborhoods explorable.',
    role: 'Graphics Engineer',
    year: '2023',
    image: '/assets/projects/solar3d.png',
    tags: ['Three.js', 'WebGL', 'Physics'],
    link: 'https://mutasim-rehman.github.io/Solar-System/',
    github: 'https://github.com/mutasim-rehman/Solar-System',
  },
  {
    id: 'solar-2d',
    title: '2D Solar System simulation',
    description:
      'A 2D solar system explorer for navigating planets, moons, and asteroids while learning their characteristics.',
    role: 'Frontend Dev',
    year: '2023',
    image: '/assets/projects/solar2d.png',
    tags: ['JS', 'Educational', '2D'],
    link: 'https://mutasim-rehman.github.io/Universe/',
    github: 'https://github.com/mutasim-rehman/Universe',
  },
  {
    id: 'flood',
    title: 'Flood Prediction algorithm',
    description:
      'An end-to-end ML pipeline for flood risk prediction in Pakistan, with weather and terrain collection, feature engineering, and an XGBoost model.',
    role: 'Data Scientist',
    year: '2024',
    image: '/assets/projects/flood.png',
    tags: ['XGBoost', 'Python', 'Data Pipeline'],
    link: 'https://github.com/mutasim-rehman/flood-prediction-project',
    github: 'https://github.com/mutasim-rehman/flood-prediction-project',
  },
  {
    id: 'gesture',
    title: 'Gesture-Based Flappy Bird',
    description:
      'Flappy Bird controlled by live hand gestures instead of a keyboard, using computer vision.',
    role: 'Game Developer',
    year: '2023',
    image: '/assets/projects/flappy.png',
    tags: ['OpenCV', 'Python', 'CV'],
    link: 'https://github.com/mutasim-rehman/Gesture-Controlled-Flappy-Bird',
    github: 'https://github.com/mutasim-rehman/Gesture-Controlled-Flappy-Bird',
  },
  {
    id: 'chladni',
    title: 'Chladni Patterns',
    description:
      'An interactive simulation of Chladni patterns, visualizing sound vibrations as geometric figures.',
    role: 'Creative Coder',
    year: '2023',
    image: '/assets/projects/chladni.jpg',
    tags: ['Physics', 'Math', 'Visualization'],
    link: 'https://github.com/mutasim-rehman/Chladni-patterns',
    github: 'https://github.com/mutasim-rehman/Chladni-patterns',
  },
];

export const RESEARCH_PAPERS: ResearchPaper[] = [
  {
    id: 'agere',
    title: 'Project Agere',
    kicker: 'Local LLM deployment for regulated finance',
    summary:
      'Investigating whether a multi-agent system of small, full-precision models outperforms a single larger quantized model under strict peak RAM and thinking-token parity on regulated financial document workflows.',
    question:
      'Can a team of smaller full-precision models beat one larger quantized model when both share the same RAM cap and thinking-token budget?',
    notes: [
      'Application area: KYC, credit memos, and mortgage origination checks that cannot send customer files to cloud LLMs.',
      'Comparison: MAS-FP16 specialist teams versus a single quantized generalist, under matched host-adjusted process RSS and token budgets.',
      'Metrics emphasize grounding, invented amounts, and missed mismatches rather than generic leaderboard scores.',
    ],
    image: '/assets/projects/agere.png',
    live: 'https://project-agere.vercel.app',
    github: 'https://github.com/mutasim-rehman/project-agere',
  },
  {
    id: 'causalfade',
    title: 'Project CausalFade',
    kicker: 'Quantization, causal reasoning, and AI agents',
    summary: 'Advanced statistics research on model quantization, causal reasoning, and AI agents.',
    question:
      'Does aggressive post-training quantization increase an AI agent’s reliance on misleading associations when choosing interventions?',
    notes: [
      'The study measures behavioral causal competence: whether compressed models become more vulnerable to misleading associations.',
      'Causal claims are kept separate from prompt sensitivity, format compliance, arithmetic execution, and general task performance.',
      'Experiments compare matched tasks where an observational association either agrees or conflicts with the beneficial causal intervention.',
    ],
    image: '/assets/projects/causalfade.png',
    github: 'https://github.com/mutasim-rehman/project-causalfade',
  },
];

const LIBRARY_META: Record<
  string,
  { library: CatalogProject['library']; version: string; status: string; docs?: string }
> = {
  'git-city': {
    library: 'web',
    version: 'No tagged release',
    status: 'Public demo and source',
    docs: 'https://github.com/mutasim-rehman/git-city',
  },
  jarvis: {
    library: 'ai',
    version: 'No tagged release',
    status: 'Public demo and source',
    docs: 'https://github.com/mutasim-rehman/jarvis',
  },
  rubiks: {
    library: 'hardware',
    version: 'No tagged release',
    status: 'Public demo and source',
    docs: 'https://github.com/mutasim-rehman/rubiks-cube-solver',
  },
  dayfold: {
    library: 'web',
    version: 'No tagged release',
    status: 'Public demo and source',
    docs: 'https://github.com/mutasim-rehman/project-dayfold',
  },
  wallet: {
    library: 'web',
    version: 'No tagged release',
    status: 'Public demo and source',
    docs: 'https://github.com/mutasim-rehman/walle-t',
  },
  'proposal-iq': {
    library: 'ai',
    version: 'No tagged release',
    status: 'Source only',
    docs: 'https://github.com/mutasim-rehman/proposal-iq',
  },
  framecraft: {
    library: 'web',
    version: 'No tagged release',
    status: 'Source only',
    docs: 'https://github.com/mutasim-rehman/framecraft-skill',
  },
  neo: {
    library: 'simulations',
    version: 'No tagged release',
    status: 'Public demo and source',
    docs: 'https://github.com/mutasim-rehman/Near-Earth-Objects',
  },
  'solar-3d': {
    library: 'simulations',
    version: 'No tagged release',
    status: 'Public demo and source',
    docs: 'https://github.com/mutasim-rehman/Solar-System',
  },
  'solar-2d': {
    library: 'simulations',
    version: 'No tagged release',
    status: 'Public demo and source',
    docs: 'https://github.com/mutasim-rehman/Universe',
  },
  flood: {
    library: 'ai',
    version: 'No tagged release',
    status: 'Source only',
    docs: 'https://github.com/mutasim-rehman/flood-prediction-project',
  },
  gesture: {
    library: 'ai',
    version: 'No tagged release',
    status: 'Source only',
    docs: 'https://github.com/mutasim-rehman/Gesture-Controlled-Flappy-Bird',
  },
  chladni: {
    library: 'simulations',
    version: 'No tagged release',
    status: 'Source only',
    docs: 'https://github.com/mutasim-rehman/Chladni-patterns',
  },
};

export const CATALOG_PROJECTS: CatalogProject[] = [
  ...FLAGSHIP_PROJECTS.map((project) => ({
    id: project.id,
    title: project.title,
    blurb: project.blurb,
    year: project.year,
    tags: project.tags,
    image: project.image,
    category: 'flagship' as const,
    live: project.live,
    github: project.github,
    ...LIBRARY_META[project.id],
  })),
  ...CLASSIC_PROJECTS.map((project) => ({
    id: project.id,
    title: project.title,
    blurb: project.description,
    year: project.year,
    role: project.role,
    tags: project.tags,
    image: project.image,
    category: 'classic' as const,
    live: project.link.startsWith('https://github.com/') ? undefined : project.link,
    github: project.github ?? (project.link.includes('github.com') ? project.link : undefined),
    ...LIBRARY_META[project.id],
  })),
];

export const TIMELINE: TimelineItem[] = [
  {
    id: 'fdc',
    title: 'Founder & President',
    org: 'FAST Developers Club (FDC)',
    href: 'https://fastdevelopers.club',
    dates: 'July 2026 – Present',
    detail:
      'Founded and leads the university-wide developer community at FAST-NUCES Islamabad, and is spearheading FDC Launchpad, a national startup hackathon.',
  },
  {
    id: 'aangan-founding',
    title: 'Founding Engineer',
    org: 'Aangan',
    dates: 'September 2026 – Present',
    detail:
      'Engineering work on Aangan, a culturally sensitive AI-powered period tracking and wellness platform for South Asian women.',
  },
  {
    id: 'aangan-ai',
    title: 'Artificial Intelligence Engineer',
    org: 'Aangan',
    dates: 'June 2026 – Present',
    detail:
      'AI engineering on cycle predictions, personalized health insights, and related product intelligence.',
  },
  {
    id: 'gdg',
    title: 'Head Frontend',
    org: 'Google Developer Groups on Campus, FAST Islamabad',
    dates: 'October 2025 – March 2026',
    detail:
      'Led frontend work for the campus GDG chapter, supporting workshops and student developer programs.',
  },
  {
    id: 'aangan-content',
    title: 'Digital Content Creator',
    org: 'Aangan',
    dates: 'November 2025 – February 2026',
    detail: 'Created digital content for Aangan’s public presence before moving into engineering roles.',
  },
];

export const EDUCATION: TimelineItem = {
  id: 'fast',
  title: 'B.S. Computer Science, majoring in Data Science',
  org: 'FAST-NUCES (National University of Computer and Emerging Sciences), Islamabad',
  dates: '2024 – 2028',
  detail:
    'Undergraduate study spanning computer science, data science, machine learning, and hands-on systems projects.',
};

export const UPSTREAM_REPOS: UpstreamRepo[] = [
  {
    name: 'pytorch',
    owner: 'pytorch',
    blurb: 'Tensors and dynamic neural networks with GPU acceleration.',
    href: 'https://github.com/pytorch/pytorch',
  },
  {
    name: 'OpenXLA / XLA',
    owner: 'openxla',
    blurb: 'A machine learning compiler for GPUs, CPUs, and ML accelerators.',
    href: 'https://github.com/openxla/xla',
  },
  {
    name: 'PhysicsNeMo',
    owner: 'NVIDIA',
    blurb: 'An open-source framework for Physics-AI models.',
    href: 'https://github.com/NVIDIA/physicsnemo',
  },
  {
    name: 'CUTLASS',
    owner: 'NVIDIA',
    blurb: 'CUDA templates and Python DSLs for high-performance linear algebra.',
    href: 'https://github.com/NVIDIA/cutlass',
  },
  {
    name: 'pandas',
    owner: 'pandas-dev',
    blurb: 'Data analysis and manipulation library for Python.',
    href: 'https://github.com/pandas-dev/pandas',
  },
  {
    name: 'HoloViews',
    owner: 'holoviz',
    blurb: 'Declarative visualization where data describes itself.',
    href: 'https://github.com/holoviz/holoviews',
  },
  {
    name: 'hvPlot',
    owner: 'holoviz',
    blurb: 'A high-level plotting API built on HoloViews.',
    href: 'https://github.com/holoviz/hvplot',
  },
  {
    name: 'Plotly.py',
    owner: 'plotly',
    blurb: 'The interactive graphing library for Python.',
    href: 'https://github.com/plotly/plotly.py',
  },
];

export const OWN_REPO_FALLBACK: OwnRepoFallback[] = [
  {
    name: 'git-city',
    description:
      'A city where every building is a GitHub user — explore, drive vehicles, complete side quests, and roam a multiplayer world built from developer activity.',
    language: 'TypeScript',
    html_url: 'https://github.com/mutasim-rehman/git-city',
    homepage: 'https://git-pakistan.vercel.app',
  },
  {
    name: 'project-agere',
    description:
      'Research investigating whether a multi-agent system of small, full-precision models outperforms a single larger quantized model under strict peak RAM and thinking-token parity on regulated financial document workflows.',
    language: 'TeX',
    html_url: 'https://github.com/mutasim-rehman/project-agere',
    homepage: 'https://project-agere.vercel.app',
  },
  {
    name: 'framecraft-skill',
    description: 'Two complementary skills for tactile collage-style vertical reels.',
    language: 'Python',
    html_url: 'https://github.com/mutasim-rehman/framecraft-skill',
    homepage: null,
  },
  {
    name: 'project-causalfade',
    description: 'Advanced statistics research on model quantization, causal reasoning, and AI agents.',
    language: 'Python',
    html_url: 'https://github.com/mutasim-rehman/project-causalfade',
    homepage: null,
  },
  {
    name: 'project-dayfold',
    description: 'Hackathon MVP: a personalized English and Urdu daily newspaper.',
    language: 'TypeScript',
    html_url: 'https://github.com/mutasim-rehman/project-dayfold',
    homepage: 'https://project-dayfold.vercel.app',
  },
  {
    name: 'jarvis',
    description:
      'A cross-device AI assistant that understands commands, automates desktop tasks, and interacts via mobile, desktop, or web.',
    language: 'Python',
    html_url: 'https://github.com/mutasim-rehman/jarvis',
    homepage: 'https://jarvis-labs.vercel.app',
  },
  {
    name: 'rubiks-cube-solver',
    description:
      'A Rubik’s Cube solving robot using computer vision with machine learning–assisted color classification and algorithmic solving.',
    language: 'Python',
    html_url: 'https://github.com/mutasim-rehman/rubiks-cube-solver',
    homepage: 'https://rubiks-cube-solver-phi.vercel.app',
  },
  {
    name: 'walle-t',
    description: 'A financial application with stock market prediction and financial advisor chatbot.',
    language: 'JavaScript',
    html_url: 'https://github.com/mutasim-rehman/walle-t',
    homepage: 'https://walle-t.vercel.app',
  },
  {
    name: 'proposal-iq',
    description: 'MVP for the CUST hackathon AI-powered bid and proposal response challenge.',
    language: 'Python',
    html_url: 'https://github.com/mutasim-rehman/proposal-iq',
    homepage: null,
  },
  {
    name: 'flood-prediction-project',
    description: 'An end-to-end ML pipeline for flood risk prediction in Pakistan.',
    language: 'Python',
    html_url: 'https://github.com/mutasim-rehman/flood-prediction-project',
    homepage: null,
  },
  {
    name: 'discourse-intelligence-engine',
    description:
      'NLP powered modular discourse analysis engine for detecting logical fallacies, ideological framing, and character belief evolution.',
    language: 'Python',
    html_url: 'https://github.com/mutasim-rehman/discourse-intelligence-engine',
    homepage: 'https://discourse-intelligence-engine.vercel.app',
  },
  {
    name: 'project-221B',
    description: 'RAG index of the Sherlock Holmes canon with character chatbots using ChromaDB and llama3.2.',
    language: 'Python',
    html_url: 'https://github.com/mutasim-rehman/project-221B',
    homepage: 'https://project-221-b.vercel.app',
  },
];

export const SKILLS = {
  mains: [
    'Data Science & Analytics',
    'Machine Learning Pipelines',
    'Frontend (React / Three.js)',
    'Python & C++',
    'LLMs & generative AI',
  ],
  desserts: [
    'Astrophysics & cosmos simulations',
    'Content creation',
    'Adobe Premiere & Blender',
    'Visual storytelling',
  ],
};

export const APP_META: Record<
  AppId,
  { title: string; short: string; icon: string }
> = {
  browser: {
    title: 'Internet Navigator',
    short: 'Navigator',
    icon: 'browser',
  },
  projects: {
    title: 'Software Library',
    short: 'Projects',
    icon: 'projects',
  },
  opensource: {
    title: 'Developer Terminal',
    short: 'Open Source',
    icon: 'terminal',
  },
  research: {
    title: 'Research Workstation',
    short: 'Research',
    icon: 'research',
  },
  resume: {
    title: 'Document Viewer — Resume',
    short: 'Resume',
    icon: 'resume',
  },
  recycle: {
    title: 'Recycle Bin',
    short: 'Recycle Bin',
    icon: 'recycle',
  },
  games: {
    title: 'Games',
    short: 'Games',
    icon: 'games',
  },
  minesweeper: {
    title: 'Minesweeper',
    short: 'Minesweeper',
    icon: 'minesweeper',
  },
  solitaire: {
    title: 'Solitaire',
    short: 'Solitaire',
    icon: 'solitaire',
  },
  pinball: {
    title: 'Space Cadet Pinball',
    short: 'Pinball',
    icon: 'pinball',
  },
  cakes: {
    title: 'Purble Place — Comfy Cakes',
    short: 'Comfy Cakes',
    icon: 'cakes',
  },
};

export const BISTRO_HOME = 'grandbistro://mutasim-rehman/home';
export const PORTAL_HOME = 'portal://mutasim/home';

export const RESEARCH_LIBRARY = {
  agere: {
    paper: 'https://github.com/mutasim-rehman/project-agere/blob/main/output/pdf/RESEARCH_PAPER.pdf',
    dataset: 'https://github.com/mutasim-rehman/project-agere/tree/main/dashboard_handoff',
    figures: [
      {
        src: '/assets/research/agere-primary-effects.png',
        caption:
          'Repository figure: primary MAS-minus-SAS contrasts from Project Agere. Negative correct means fewer useful answers; negative wrong means fewer errors.',
      },
      {
        src: '/assets/research/agere-outcome-profiles.png',
        caption: 'Repository figure: outcome profiles from the Project Agere 16 GB study.',
      },
    ],
    documents: [
      { id: 'readme', label: 'README.md', href: 'https://github.com/mutasim-rehman/project-agere' },
      { id: 'method', label: 'METHODOLOGY.md', href: 'https://github.com/mutasim-rehman/project-agere/blob/main/METHODOLOGY.md' },
      { id: 'paper', label: 'RESEARCH_PAPER.pdf', href: 'https://github.com/mutasim-rehman/project-agere/blob/main/output/pdf/RESEARCH_PAPER.pdf' },
      { id: 'data', label: 'dashboard_handoff', href: 'https://github.com/mutasim-rehman/project-agere/tree/main/dashboard_handoff' },
    ],
    parameters: [
      ['Comparison', 'MAS-FP16 team vs SAS-Quant generalist'],
      ['RAM tiers', '8 GB, 16 GB primary, 32 GB'],
      ['Parity', 'Host-adjusted process RSS and thinking-token budget'],
      ['Workflows', 'KYC, credit memos, mortgage origination checks'],
      ['Metrics', 'Grounding, invented amounts, missed mismatches'],
    ],
    log: [
      'README: Ubuntu 16 GB replication completed 11 November 2026, with 960 outputs and 160 unique questions.',
      'README: Phase 3 submission dated 2 November 2026 points to the research paper PDF.',
      'README: the research paper had not been updated after the newer 16 GB replication note.',
    ],
  },
  causalfade: {
    paper: 'https://github.com/mutasim-rehman/project-causalfade/blob/main/manuscript/manuscript.pdf',
    dataset: 'https://github.com/mutasim-rehman/project-causalfade/tree/main/experiments/cohort_029',
    figures: [
      {
        src: '/assets/research/causalfade-primary-difference.svg',
        caption:
          'Repository figure: Cohort 029 causal-minus-arithmetic pair fidelity, −3.516 percentage points. The approximate interval crosses zero.',
      },
      {
        src: '/assets/research/causalfade-pair-fidelity.svg',
        caption: 'Repository figure: Cohort 029 primary pair fidelity.',
      },
    ],
    documents: [
      { id: 'readme', label: 'README.md', href: 'https://github.com/mutasim-rehman/project-causalfade' },
      { id: 'method', label: 'RESEARCH_METHODOLOGY.md', href: 'https://github.com/mutasim-rehman/project-causalfade/blob/main/docs/RESEARCH_METHODOLOGY.md' },
      { id: 'paper', label: 'manuscript.pdf', href: 'https://github.com/mutasim-rehman/project-causalfade/blob/main/manuscript/manuscript.pdf' },
      { id: 'data', label: 'cohort_029', href: 'https://github.com/mutasim-rehman/project-causalfade/tree/main/experiments/cohort_029' },
    ],
    parameters: [
      ['Question', 'Quantization and misleading associations'],
      ['Models named in README', 'Qwen2.5-Instruct 0.5B, 1.5B, 3B, 7B'],
      ['Formats named in README', 'F16, Q8_0, Q4_K_M, Q2_K, Q1_0'],
      ['Cohort 029', '4,096 scheduled model responses'],
      ['Status date', '26 November 2026'],
    ],
    log: [
      'README: Cohort 029 completed all 4,096 scheduled model responses.',
      'README: causal target-pair fidelity 128/512 and arithmetic target-pair fidelity 146/512.',
      'README: family-standardized difference −3.515625 percentage points, approximate 95% interval −7.77 to +0.74.',
      'README: this is described as a deployment-specific evaluation finding, not evidence that quantization selectively damaged causal reasoning.',
    ],
  },
} as const;
