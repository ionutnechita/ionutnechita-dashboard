import { experience, type ExperienceItem } from "./experience";
import { projects, type Project } from "./projects";
import { published } from "./status";

export interface HomeSection {
  id: string;
  label: string;
  isContact?: boolean;
}

export function homeSectionsFor(
  projectItems: readonly Project[],
  experienceItems: readonly ExperienceItem[],
): HomeSection[] {
  const all: (HomeSection & { shown: boolean })[] = [
    { id: "about", label: "Despre", shown: true },
    { id: "experience", label: "Experiență", shown: published(experienceItems).length > 0 },
    { id: "skills", label: "Competențe", shown: true },
    { id: "projects", label: "Proiecte", shown: published(projectItems).length > 0 },
    { id: "contact", label: "Contact", isContact: true, shown: true },
  ];
  return all
    .filter((section) => section.shown)
    .map(({ shown: _shown, ...section }) => section);
}

// The sections of the home page that have something to show, in page order.
export const homeSections: HomeSection[] = homeSectionsFor(projects, experience);

export const showsSection = (id: string) =>
  homeSections.some((section) => section.id === id);
