const json = (schema: object) => ({ 'application/json': { schema } })
const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` })
const envelope = (data: object) => ({
  type: 'object',
  required: ['data', 'meta'],
  properties: { data, meta: ref('Meta') },
})
const ok = (description: string, schema: object) => ({ description, content: json(schema) })
const notModified = { description: 'Not changed since the ETag in If-None-Match' }
const problem = (description: string) => ({
  description,
  content: { 'application/problem+json': { schema: ref('Problem') } },
})
const text = { type: 'string' }
const uri = { type: 'string', format: 'uri' }

/** Describes the public endpoints only. */
export const openapi = {
  openapi: '3.1.0',
  info: {
    title: 'ionutnechita.ro API',
    version: '1',
    description: 'Public read-only content. Within v1, fields are only added.',
  },
  servers: [{ url: 'https://ionutnechita.ro' }],
  paths: {
    '/api/health': {
      get: { operationId: 'getHealth', responses: { 200: ok('The server answers', ref('Health')) } },
    },
    '/api/version': {
      get: { operationId: 'getVersion', responses: { 200: ok('The running build', ref('Version')) } },
    },
    '/api/v1': {
      get: {
        operationId: 'getIndex',
        responses: {
          200: ok('Links to the v1 endpoints', envelope({ type: 'object', additionalProperties: text })),
          304: notModified,
        },
      },
    },
    '/api/v1/profile': {
      get: {
        operationId: 'getProfile',
        responses: { 200: ok('The public profile', envelope(ref('Profile'))), 304: notModified },
      },
    },
    '/api/v1/projects': {
      get: {
        operationId: 'listProjects',
        responses: {
          200: ok('The published projects', envelope({ type: 'array', items: ref('Project') })),
          304: notModified,
        },
      },
    },
    '/api/v1/projects/{slug}': {
      get: {
        operationId: 'getProject',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: text }],
        responses: {
          200: ok('One published project', envelope(ref('Project'))),
          304: notModified,
          404: problem('No published project has this slug'),
        },
      },
    },
  },
  components: {
    schemas: {
      Health: { type: 'object', required: ['status'], properties: { status: { const: 'ok' } } },
      Version: {
        type: 'object',
        required: ['version', 'commit', 'builtAt'],
        properties: { version: text, commit: text, builtAt: text },
      },
      Meta: { type: 'object', required: ['apiVersion'], properties: { apiVersion: { const: '1' } } },
      Profile: {
        type: 'object',
        required: ['name', 'links'],
        properties: {
          name: text,
          links: {
            type: 'array',
            items: { type: 'object', required: ['label', 'url'], properties: { label: text, url: uri } },
          },
        },
      },
      Project: {
        type: 'object',
        required: ['slug', 'title', 'description', 'technologies'],
        properties: {
          slug: text,
          title: text,
          description: text,
          technologies: { type: 'array', items: text },
          github: uri,
          link: uri,
        },
      },
      Problem: {
        type: 'object',
        required: ['type', 'title', 'status', 'requestId'],
        properties: { type: text, title: text, status: { type: 'integer' }, detail: text, requestId: text },
      },
    },
  },
}
