#!/usr/bin/env node
// Generates the landing site's copy of these skills: the exact SKILL.md bytes, digests,
// signatures and public key, as one TypeScript module that the skipcalls.com routes serve.
//   node scripts/export-landing.mjs <landing checkout> [--check]
// writes <landing>/app/.well-known/agent-skills/_generated/skills.ts. Never edit that file
// by hand: edit skills/, run sign.mjs, commit, export, then ship the landing PR.
// --check writes nothing and exits 1 when the file differs from what this repo generates.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { LANDING_MODULE, ROOT, listSkills, renderLandingModule } from './lib.mjs'

const [landing, mode] = process.argv.slice(2)
if (!landing) {
  console.error('usage: node scripts/export-landing.mjs <landing checkout> [--check]')
  process.exit(1)
}
const out = join(landing, LANDING_MODULE)

if (mode === '--check') {
  const current = existsSync(out) ? readFileSync(out, 'utf8') : ''
  // The recorded commit may be older than HEAD when no skill changed since.
  const commit = /^  commit: "([0-9a-f]{40})",$/m.exec(current)?.[1]
  if (!commit || current !== renderLandingModule(commit)) {
    console.error(`${out} differs from this repo: run node scripts/export-landing.mjs ${landing}`)
    process.exit(1)
  }
  console.log(`${out} matches (source ${commit.slice(0, 12)})`)
  process.exit(0)
}

const status = execFileSync('git', ['status', '--porcelain'], { cwd: ROOT }).toString().trim()
if (status) {
  console.error('commit the skills repo first; the landing module records the source commit')
  process.exit(1)
}
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT }).toString().trim()
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, renderLandingModule(commit))
console.log(`wrote ${out} (${listSkills().length} skills, source ${commit.slice(0, 12)})`)
