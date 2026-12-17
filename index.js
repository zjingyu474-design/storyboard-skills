/** Bundled storyboard skills: asset locker, lens/lighting director, anti-faceswap compiler, continuity checker. */

import { readFile } from 'node:fs/promises'
import { isAbsolute, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const BUNDLED_SKILL_RANK = 600

const SKILL_NAMES = [
  'three-view-asset-locker',
  'anti-faceswap-compiler',
  'fast-lens-lighting-director',
  'axis-lighting-continuity-check',
]

export const name = 'storyboard-skills'
export const inject = ['skills']

function parseSkill(raw, path) {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(raw)
  if (!frontmatter?.[1]) throw new Error(`storyboard-skills: ${path} has no YAML frontmatter`)
  const descMatch = /^description:\s*(.+?)\s*$/m.exec(frontmatter[1])
  let description = descMatch?.[1]
  if (!description) throw new Error(`storyboard-skills: ${path} has no description`)
  description = description.trim()
  if (description.length >= 2 && description[0] === '"' && description[description.length - 1] === '"') {
    description = description.slice(1, -1)
  }
  if (description.length === 0) throw new Error(`storyboard-skills: ${path} has an empty description`)
  return { description, content: raw.slice(frontmatter[0].length).trim() }
}

export function apply(ctx, config) {
  const assetRoot = config?.assetRoot ?? fileURLToPath(new URL('./assets/', import.meta.url))
  if (!isAbsolute(assetRoot)) throw new Error('storyboard-skills: assetRoot must be an absolute directory')

  const reported = new Map()

  async function readSkill(skillName, signal) {
    const path = join(assetRoot, skillName, 'SKILL.md')
    let raw
    try {
      raw = await readFile(path, { encoding: 'utf8', signal })
    } catch (error) {
      if (signal?.aborted === true) throw error
      const persistent = error?.code === 'ENOENT' || error?.code === 'ENOTDIR'
      const failure = String(error)
      if (reported.get(skillName) !== failure) {
        reported.set(skillName, failure)
        ctx.logger.warn(`storyboard-skills: skill "${skillName}" is unavailable: ${failure}`)
      }
      return { kind: 'failed', error, persistent }
    }
    try {
      return { kind: 'loaded', ...parseSkill(raw, path) }
    } catch (error) {
      const failure = String(error)
      if (reported.get(skillName) !== failure) {
        reported.set(skillName, failure)
        ctx.logger.warn(`storyboard-skills: skill "${skillName}" is unavailable: ${failure}`)
      }
      return { kind: 'failed', error, persistent: true }
    }
  }

  ctx.skills.registerProvider(control => ({
    name: 'storyboard-skills',
    async list(options) {
      const reads = await Promise.all(
        SKILL_NAMES.map(async skillName => ({ skillName, read: await readSkill(skillName, options.signal) })),
      )
      const candidates = []
      for (const { skillName, read } of reads) {
        if (read.kind === 'failed') continue
        const directory = join(assetRoot, skillName)
        candidates.push({
          name: skillName,
          description: read.description,
          invocation: { modelInvocable: true, userInvocable: true },
          provider: 'storyboard-skills',
          source: 'bundled',
          rank: BUNDLED_SKILL_RANK,
          resourceBase: { kind: 'directory', path: directory.split(sep).join('/') },
          locator: join(directory, 'SKILL.md'),
        })
      }
      return { candidates, complete: reads.every(({ read }) => read.kind === 'loaded' || read.persistent) }
    },
    async get(candidate, options) {
      const { rank: _rank, locator: _locator, ...summary } = candidate
      const read = await readSkill(candidate.name, options.signal)
      if (read.kind === 'failed') {
        if (!read.persistent) throw read.error
        control.invalidate()
        return undefined
      }
      return { ...summary, content: read.content }
    },
  }))
}
