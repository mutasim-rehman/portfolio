export type AppId =
  | 'browser'
  | 'projects'
  | 'opensource'
  | 'research'
  | 'resume'
  | 'recycle'
  | 'games'
  | 'minesweeper'
  | 'solitaire'
  | 'pinball'
  | 'cakes';

export type BistroPage = 'home' | 'about' | 'specials';

export type WallpaperId = 'bliss' | 'autumn' | 'azul';

export type ProjectCategory = 'flagship' | 'classic' | 'research';

export type LibraryCategory = 'ai' | 'web' | 'hardware' | 'simulations';

export interface WindowState {
  id: AppId;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  open: boolean;
}

export interface FlagshipProject {
  id: string;
  title: string;
  blurb: string;
  year: string;
  tags: string[];
  image: string;
  live?: string;
  github: string;
}

export interface ClassicProject {
  id: string;
  title: string;
  description: string;
  role: string;
  year: string;
  image: string;
  tags: string[];
  link: string;
  github?: string;
}

export interface CatalogProject {
  id: string;
  title: string;
  blurb: string;
  year: string;
  role?: string;
  tags: string[];
  image: string;
  category: ProjectCategory;
  live?: string;
  github?: string;
  library: LibraryCategory;
  version: string;
  status: string;
  docs?: string;
}

export interface ResearchPaper {
  id: string;
  title: string;
  kicker: string;
  summary: string;
  question: string;
  notes: string[];
  image: string;
  live?: string;
  github: string;
}

export interface TimelineItem {
  id: string;
  title: string;
  org: string;
  href?: string;
  dates: string;
  detail: string;
}

export type PullRequestStatus = 'merged' | 'open' | 'closed';

export interface UpstreamPullRequest {
  repo: string;
  owner: string;
  number: number;
  title: string;
  status: PullRequestStatus;
  href: string;
}

export interface UpstreamRepo {
  name: string;
  owner: string;
  blurb: string;
  href: string;
}

export interface OwnRepoFallback {
  name: string;
  description: string;
  language: string | null;
  html_url: string;
  homepage: string | null;
}

export interface BrowserTab {
  id: string;
  title: string;
  url: string;
  history: string[];
  index: number;
}
