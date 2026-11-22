---
trigger: always_on
---

# Workspace Execution & Git Rules

1. Follow all standards in `ai/INDEX.md`, `ai/CONVENTIONS.md`, and `ai/rule.md`.
2. Every `.js` file inside `src/` must stay strictly under 220 lines and pass `node --check`.
3. **Commit automatically after finishing every roadmap Phase:**
   - Once a Phase is implemented, verified with tests/checks, and checked `[x]` in `ai/EXPANSION_ROADMAP.md`, stage changes and create a Git commit automatically.
   - Always write commit messages in **English** using Conventional Commit prefixes (`feat:`, `fix:`, `refactor:`, `style:`, `docs:`, `chore:`) with a concise lowercase subject line and optional concise English body.
   - Only run `git push` when explicitly requested by the user.
