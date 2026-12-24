import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import pkg from '../package.json'
import lock from '../package-lock.json'

const changelog = readFileSync(join(__dirname, '..', 'CHANGELOG.md'), 'utf8')
const versions = [...changelog.matchAll(/^## (\d+\.\d+\.\d+)\b/gm)].map(match => match[1]!)

describe('the changelog', () => {
  it('describes the version in package.json, first', () => {
    expect(versions[0]).toBe(pkg.version)
  })

  it('lists each version once, the newest first', () => {
    const order = (version: string) => version.split('.').map(Number).reduce((sum, part) => sum * 1000 + part, 0)
    expect(new Set(versions).size).toBe(versions.length)
    expect(versions.map(order)).toEqual([...versions.map(order)].sort((a, b) => b - a))
  })

  it('agrees with the lock file on the version', () => {
    expect(lock.version).toBe(pkg.version)
  })
})
