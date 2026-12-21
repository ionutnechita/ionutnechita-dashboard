import type { ContentStatus } from "./status";

export type ProjectStatus = ContentStatus;

export interface Project {
  slug: string;
  title: string;
  description: string;
  technologies: string[];
  github?: string;
  link?: string;
  status: ProjectStatus;
  featured: boolean;
}

// The owner's projects. Only those with status 'published' appear on the
// site and in the API; with none, the section and its links are hidden.
// Links are added only when they are verified to exist.
// shared/content/samples.ts shows the shape of an entry.
export const projects: Project[] = [];
