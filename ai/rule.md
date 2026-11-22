# Project Workflow & Commit Rules (`ai/rule.md`)

Mandatory engineering and Git rules for every development session on **LoL Mid-Lane Mechanics Trainer**.

## 1. Phase-Completion Git Commit Rule
- **Commit immediately after finishing every Phase:** Once a Phase from [`ai/EXPANSION_ROADMAP.md`](./EXPANSION_ROADMAP.md) is implemented, verified, and marked `[x]`, automatically stage and commit all changes for that Phase.
- **Keep commits atomic:** Do not bundle multiple unrelated phases into one commit.
- **Push policy:** Only run `git push` when explicitly requested by the user (unless instructed otherwise in the current session).

## 2. Commit Message Convention (English Conventional Commits)
Always write commit messages in **concise English** using standard Conventional Commit prefixes:
- `feat:` — New gameplay feature, UI screen, champion/spell, or completed roadmap phase
- `fix:` — Bug fix, hitbox/collision fix, animation/smoothness fix, or balance patch
- `refactor:` — Internal module restructuring with no feature change
- `style:` — CSS, layout, visual polish, or asset alignment tweaks
- `docs:` — Updates to `README.md`, `ai/*.md`, roadmaps, or rules
- `chore:` — Repo config, `.gitignore`, tooling scripts, or maintenance

Format:
```text
<type>: <concise lowercase English summary>

<Optional 1-2 line English summary of key changes>
```

Examples:
- `feat: implement phase 11 gameplay rebalance and progressive difficulty`
- `feat: build two-screen lol client mode and champion select flow`
- `docs: add phase completion commit workflow rules`
- `chore: push source structure`

## 3. Mandatory Pre-Commit Verification Gate
Before creating any phase commit:
1. Every `.js` file under `src/` must be strictly `< 220` lines (`ai/CONVENTIONS.md`).
2. `node --check` must pass with `0` syntax errors across all `src/**/*.js`.
3. Relevant automated verification scripts / Node ESM tests must pass with `0` failures.
4. Update the completed Phase checklist (`[x]`) in [`ai/EXPANSION_ROADMAP.md`](./EXPANSION_ROADMAP.md).
