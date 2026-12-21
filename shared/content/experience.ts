import type { ContentStatus } from "./status";

export interface ExperienceItem {
  id: number;
  role: string;
  company: string;
  period: string;
  description: string[];
  technologies: string[];
  status: ContentStatus;
}

// The owner's roles, newest first. Only those with status 'published' appear
// on the site; with none, the section and its links are hidden.
// shared/content/samples.ts shows the shape of an entry.
export const experience: ExperienceItem[] = [];
