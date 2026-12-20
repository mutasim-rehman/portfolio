import neoImg from '../components/media/neo.png';
import solar3dImg from '../components/media/3du.png';
import solar2dImg from '../components/media/2du.png';
import floodImg from '../components/media/flood.png';
import gestureImg from '../components/media/3.png';
import chladniImg from '../components/media/cp.jpg';
import chladniVideo from '../components/media/chladni_oogway-ascends.mp4';
import neoVideo from '../components/media/neo.mp4';
import solar3dVideo from '../components/media/3du.mp4';
import gestureVideo from '../components/media/gcf.mp4';
import type {
  CinemaFilm,
  ClassicProject,
  FlagshipProject,
  OwnRepoFallback,
  ResearchPaper,
  TimelineItem,
  UpstreamRepo,
} from '../types';

export const PROFILE = {
  name: 'Mutasim ur Rehman',
  shortName: 'Ari',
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
    live: 'https://rubiks-cube-solver-phi.vercel.app',
    github: 'https://github.com/mutasim-rehman/rubiks-cube-solver',
  },
  {
    id: 'dayfold',
    title: 'Project Dayfold',
    blurb:
      'A personalized English and Urdu daily newspaper MVP, built for a hackathon.',
    year: '2026',
    tags: ['TypeScript', 'Hackathon', 'Urdu'],
    live: 'https://project-dayfold.vercel.app',
    github: 'https://github.com/mutasim-rehman/project-dayfold',
  },
  {
    id: 'wallet',
    title: 'Walle-T',
    blurb:
      'A financial application with stock market prediction and a financial advisor chatbot.',
    year: '2026',
    tags: ['React', 'Finance', 'Chatbot'],
    live: 'https://walle-t.vercel.app',
    github: 'https://github.com/mutasim-rehman/walle-t',
  },
  {
    id: 'proposal-iq',
    title: 'Proposal IQ',
    blurb:
      'An AI-powered bid and proposal response MVP built for the CUST Hackathon.',
    year: '2026',
    tags: ['FastAPI', 'RAG', 'Hackathon'],
    github: 'https://github.com/mutasim-rehman/proposal-iq',
  },
  {
    id: 'framecraft',
    title: 'Framecraft Skill',
    blurb:
      'Complementary skills for tactile collage-style vertical reels, covering filmed footage and fully animated paper-collage stories.',
    year: '2026',
    tags: ['Python', 'Video', 'Skills'],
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
    image: neoImg,
    tags: ['Simulation', 'Space', 'Education'],
    link: 'https://mutasim-rehman.github.io/Near-Earth-Objects/',
  },
  {
    id: 'solar-3d',
    title: '3D Solar System simulation',
    description:
      'An immersive 3D solar system with planets, moons, and asteroids, built to make orbital neighborhoods explorable.',
    role: 'Graphics Engineer',
    year: '2023',
    image: solar3dImg,
    tags: ['Three.js', 'WebGL', 'Physics'],
    link: 'https://mutasim-rehman.github.io/Solar-System/',
  },
  {
    id: 'solar-2d',
    title: '2D Solar System simulation',
    description:
      'A 2D solar system explorer for navigating planets, moons, and asteroids while learning their characteristics.',
    role: 'Frontend Dev',
    year: '2023',
    image: solar2dImg,
    tags: ['JS', 'Educational', '2D'],
    link: 'https://mutasim-rehman.github.io/Universe/',
  },
  {
    id: 'flood',
    title: 'Flood Prediction algorithm',
    description:
      'An end-to-end ML pipeline for flood risk prediction in Pakistan, with weather and terrain collection, feature engineering, and an XGBoost model.',
    role: 'Data Scientist',
    year: '2024',
    image: floodImg,
    tags: ['XGBoost', 'Python', 'Data Pipeline'],
    link: 'https://github.com/mutasim-rehman/flood-prediction-project',
  },
  {
    id: 'gesture',
    title: 'Gesture-Based Flappy Bird',
    description:
      'Flappy Bird controlled by live hand gestures instead of a keyboard, using computer vision.',
    role: 'Game Developer',
    year: '2023',
    image: gestureImg,
    tags: ['OpenCV', 'Python', 'CV'],
    link: 'https://github.com/mutasim-rehman/Gesture-Controlled-Flappy-Bird',
  },
  {
    id: 'chladni',
    title: 'Chladni Patterns',
    description:
      'An interactive simulation of Chladni patterns, visualizing sound vibrations as geometric figures.',
    role: 'Creative Coder',
    year: '2023',
    image: chladniImg,
    tags: ['Physics', 'Math', 'Visualization'],
    link: 'https://github.com/mutasim-rehman/Chladni-patterns',
  },
];

export const CINEMA_PLAYLIST: CinemaFilm[] = [
  {
    id: 'chladni',
    title: 'The Chladni Resonance',
    description:
      'Watch as sound transforms into visuals through geometric vibrations in this physics simulation.',
    source: chladniVideo,
    poster: chladniImg,
  },
  {
    id: 'neo',
    title: 'Near Earth Objects',
    description:
      'A tracking simulation of hazardous asteroids and their celestial trajectories.',
    source: neoVideo,
    poster: neoImg,
  },
  {
    id: '3du',
    title: 'Solar System 3D',
    description:
      'An immersive three-dimensional voyage through our planetary neighborhood.',
    source: solar3dVideo,
    poster: solar3dImg,
  },
  {
    id: 'gcf',
    title: 'Gesture Flappy Bird',
    description:
      'Computer vision gameplay allowing hand movements to control the flight.',
    source: gestureVideo,
    poster: gestureImg,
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
    live: 'https://project-agere.vercel.app',
    github: 'https://github.com/mutasim-rehman/project-agere',
  },
  {
    id: 'causalfade',
    title: 'Project CausalFade',
    kicker: 'Quantization, causal reasoning, and AI agents',
    summary:
      'Advanced statistics research on model quantization, causal reasoning, and AI agents.',
    question:
      'Does aggressive post-training quantization increase an AI agent’s reliance on misleading associations when choosing interventions?',
    notes: [
      'The study measures behavioral causal competence: whether compressed models become more vulnerable to misleading associations.',
      'Causal claims are kept separate from prompt sensitivity, format compliance, arithmetic execution, and general task performance.',
      'Experiments compare matched tasks where an observational association either agrees or conflicts with the beneficial causal intervention.',
    ],
    github: 'https://github.com/mutasim-rehman/project-causalfade',
  },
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
    detail:
      'Created digital content for Aangan’s public presence before moving into engineering roles.',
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
    description:
      'Advanced statistics research on model quantization, causal reasoning, and AI agents.',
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
    description:
      'A financial application with stock market prediction and financial advisor chatbot.',
    language: 'JavaScript',
    html_url: 'https://github.com/mutasim-rehman/walle-t',
    homepage: 'https://walle-t.vercel.app',
  },
  {
    name: 'proposal-iq',
    description:
      'MVP for the CUST hackathon AI-powered bid and proposal response challenge.',
    language: 'Python',
    html_url: 'https://github.com/mutasim-rehman/proposal-iq',
    homepage: null,
  },
  {
    name: 'flood-prediction-project',
    description:
      'An end-to-end ML pipeline for flood risk prediction in Pakistan.',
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
    description:
      'RAG index of the Sherlock Holmes canon with character chatbots using ChromaDB and llama3.2.',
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
  'browser' | 'opensource' | 'research' | 'resume',
  { title: string; short: string; icon: string }
> = {
  browser: {
    title: 'Grand Bistro — mutasim-rehman',
    short: 'Grand Bistro',
    icon: 'browser',
  },
  opensource: {
    title: 'Open Source Explorer',
    short: 'Open Source',
    icon: 'terminal',
  },
  research: {
    title: 'Research Reader',
    short: 'Research',
    icon: 'research',
  },
  resume: {
    title: 'Resume / Dossier',
    short: 'Dossier',
    icon: 'resume',
  },
};
