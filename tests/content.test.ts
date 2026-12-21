import { describe, expect, it } from 'vitest'
import { openapi } from '../server/utils/openapi'
import { toPublicProfile, toPublicProject } from '../server/utils/publicContent'
import { profile, projects, published } from '../shared/content'
import type { ExperienceItem, Project } from '../shared/content'
import { sampleExperience, sampleProjects } from '../shared/content/samples'
import { homeSectionsFor } from '../shared/content/sections'

const sample = {
  slug: 'a',
  title: 'A',
  description: 'Text',
  technologies: ['Vue'],
  status: 'sample' as const,
  featured: true,
}

describe('content', () => {
  it('has unique, URL-safe slugs', () => {
    const slugs = [...projects, ...sampleProjects].map(project => project.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('publishes only items marked as published', () => {
    const items = [sample, { ...sample, slug: 'b', status: 'published' as const }]
    expect(published(items).map(item => item.slug)).toEqual(['b'])
  })

  it('keeps every sample entry marked as a sample', () => {
    expect(published([...sampleProjects, ...sampleExperience])).toEqual([])
  })

  it('shows a section only when it has a published entry', () => {
    const ids = (projectItems: Project[], experienceItems: ExperienceItem[]) =>
      homeSectionsFor(projectItems, experienceItems).map(section => section.id)
    expect(ids([], [])).toEqual(['about', 'skills', 'contact'])
    expect(ids(sampleProjects, sampleExperience)).toEqual(['about', 'skills', 'contact'])
    const [project] = sampleProjects, [role] = sampleExperience
    expect(ids([{ ...project!, status: 'published' }], [{ ...role!, status: 'published' }]))
      .toEqual(['about', 'experience', 'skills', 'projects', 'contact'])
  })

  it('publishes no placeholder link', () => {
    for (const { github, link } of published(projects)) {
      for (const url of [github, link]) {
        if (url !== undefined) expect(url).toMatch(/^https:\/\/(?!([^/]+\.)?example\.(com|org|net)(\/|$))/)
      }
    }
  })

  it('gives the API no email, phone or internal field', () => {
    const body = JSON.stringify(toPublicProfile(profile))
    expect(Object.keys(JSON.parse(body))).toEqual(['name', 'links'])
    expect(body).not.toMatch(/@|tel:|mailto:/)
    expect(Object.keys(toPublicProject(sample))).toEqual(['slug', 'title', 'description', 'technologies'])
  })

  it('describes no private endpoint', () => {
    expect(JSON.stringify(openapi)).not.toContain('private')
  })
})
