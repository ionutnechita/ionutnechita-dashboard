import type { Profile, Project } from '#shared/content'

// Fields are listed one by one, so a field added to the content stays private
// until someone decides to publish it.

export interface PublicProfile {
  name: string
  links: { label: string, url: string }[]
}

export interface PublicProject {
  slug: string
  title: string
  description: string
  technologies: string[]
  github?: string
  link?: string
}

export function toPublicProfile(profile: Pick<Profile, 'name' | 'links'>): PublicProfile {
  return { name: profile.name, links: profile.links.map(({ label, url }) => ({ label, url })) }
}

export function toPublicProject(project: Project): PublicProject {
  const { slug, title, description, technologies, github, link } = project
  return {
    slug,
    title,
    description,
    technologies: [...technologies],
    ...(github ? { github } : {}),
    ...(link ? { link } : {}),
  }
}
