export type AppId = 'browser' | 'opensource' | 'research' | 'resume';

export type BistroPage = 'reception' | 'menu' | 'screening' | 'reservations';

export type WallpaperId = 'hills' | 'night' | 'cream';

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
}

export interface CinemaFilm {
  id: string;
  title: string;
  description: string;
  source: string;
  poster: string;
}

export interface ResearchPaper {
  id: string;
  title: string;
  kicker: string;
  summary: string;
  question: string;
  notes: string[];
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
