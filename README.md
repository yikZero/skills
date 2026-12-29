# yikzero skills

[![skills.sh](https://skills.sh/b/yikZero/skills)](https://skills.sh/yikZero/skills)

A personal Agent Skills catalog for Claude Code and Codex.

Agents are capable, but they come with no defaults of their own. Left alone they write migrations that lock a hot table, fill an interface with explanations nobody needs, ship prose that reads machine-written, and fix a bug without watching the recording that came with it. Each skill here encodes a reviewed workflow — exact values, hard rules, required output formats, and what *not* to do — so an agent inherits working defaults instead of improvising them.

Each one was written or substantially reworked here, in one portable format that installs into both agents. Sources are credited in each skill's `README.md` or `NOTICE.md`.

## Install

```bash
npx yskill
```

With no arguments this opens a menu:

```text
What do you want to install?
> Improve a codebase
  Writing bundle
  Pick individual skills
  Install all
```

In non-interactive shells, pass a selection explicitly so it cannot accidentally install everything:

```bash
npx yskill --preset default
npx yskill --preset writing
npx yskill --skill plan-handoff
npx yskill --all
```

`yskill` is a thin shortcut around `npx skills add yikZero/skills`. Add agent flags only to target a specific app (`-a claude-code`, `-a codex`, or both), and `-y` only for non-interactive installs. Full source formats, lock behavior, and update rules: [docs/SKILLS_CLI_NOTES.md](docs/SKILLS_CLI_NOTES.md).

## Skills

**Writing**

- **[ui-copy](skills/ui-copy/)** — write, trim, and review Chinese and English interface copy: buttons, errors, dialogs, empty states, i18n strings, and crypto wallet screens.
- **[humanize-zh](skills/humanize-zh/)** — 给中文稿件去 AI 味: six-layer pattern table, honesty rules against fabricated specificity, tests that find filler, pre-delivery checklist.
- **[humanize-en](skills/humanize-en/)** — strip AI flavor from English prose with a 27-pattern table and the same honesty rules.

**Engineering**

- **[video-frames](skills/video-frames/)** — turn a screen recording into a few timestamped screenshots, so an agent that reads images but not video can watch a bug report.
- **[plan-handoff](skills/plan-handoff/)** — audit a codebase in one focus area, then write prioritized, self-contained plans into `plans/` that any executor agent, including cheaper models, can apply with zero extra context.
- **[postgres-best-practices](skills/postgres-best-practices/)** — production-proven PostgreSQL rules: schema and data types, indexing, query tuning, lock-safe migrations, scaling.

**Meta**

- **[skill-authoring](skills/skill-authoring/)** — create, update, and validate portable Agent Skills; carries the standards and design patterns this catalog follows.

### Skills from others

This catalog used to carry adapted copies of some of these. Their authors keep them current, so install them from the source.

| For | Install |
| --- | --- |
| Interface design and critique | `npx impeccable install` ([pbakaus/impeccable](https://github.com/pbakaus/impeccable)) |
| Motion, gestures, prototypes, worst-case UI data | `npx skills add emilkowalski/skills` |
| Web interface audit | `npx skills add vercel-labs/agent-skills --skill web-design-guidelines` |
| React and Next.js performance | `npx skills add vercel-labs/agent-skills --skill vercel-react-best-practices` |
| React component APIs | `npx skills add vercel-labs/agent-skills --skill vercel-composition-patterns` |
| shadcn/ui | `npx skills add shadcn-ui/ui --skill shadcn` |
| Tailwind design systems | `npx skills add wshobson/agents --skill tailwind-design-system` |
| SwiftUI | `npx skills add AvdLee/SwiftUI-Agent-Skill --skill swiftui-expert-skill` |
| Swift concurrency | `npx skills add AvdLee/Swift-Concurrency-Agent-Skill --skill swift-concurrency` |

### Plan handoff

Inspired by [shadcn/improve](https://github.com/shadcn/improve) and [emilkowalski/skills](https://github.com/emilkowalski/skills): use your most capable model where judgment compounds — auditing, prioritizing, writing the spec — and hand execution to any agent. `plan-handoff` surveys one focus area, presents a leverage-ordered findings table (plus what it considered and rejected), and writes commit-stamped, self-contained plans that a model with zero context can execute. It never touches source code outside `execute`.

```text
> audit the error handling in this codebase and write plans
> plan-handoff quick performance
> plan-handoff plan add request timeouts to every fetch call
> plan-handoff execute plans/001-add-request-timeouts.md
> plan-handoff reconcile
```

## Installed Paths

| Agent | Project install | Global install |
| --- | --- | --- |
| Claude Code | `.claude/skills/<skill-name>/` | `~/.claude/skills/<skill-name>/` |
| Codex | `.agents/skills/<skill-name>/` | `~/.codex/skills/<skill-name>/` |

The default install mode uses a canonical copy plus symlinks where supported. In project installs, `.agents/skills/` is the canonical location; Claude Code gets a `.claude/skills/<skill-name>` symlink when the project already has a `.claude/` directory. Use `--copy` only when symlinks are not appropriate.

## Development

```text
skills/            installable catalog (the only one)
docs/              process and skills CLI notes
templates/skill/   non-installable starter files
scripts/           validate-skills.mjs
```

```bash
npm run validate
npm run test:cli
npx skills@latest add . --list
npx skills add /path/to/skills --skill ui-copy   # local install test from a consuming project
```

`npx skills add yikZero/skills --list` temporarily clones the repository to inspect skills; it should not write `.agents/`, `.claude/`, or `skills-lock.json` into this source repository.

To add or migrate a skill, follow [docs/ADDING_SKILLS.md](docs/ADDING_SKILLS.md) — it includes copy-paste prompts for asking an AI agent to do it safely. `AGENTS.md` stays the source of truth for agent behavior in this repository; authoring standards live in [skills/skill-authoring](skills/skill-authoring/).
