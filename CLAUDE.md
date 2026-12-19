# tochat-landing

ToChat's landing pages, served by Vercel from this folder (`vercel.json` maps the clean addresses). On this computer the folder is called `awesome-design-md`, after the design library it started from. `design-md/`, the `landing_*.html` samples and every `*.md` file are kept out of the site by `.vercelignore`.

## Checks

- Done means `bash scripts/check.sh` passes: every page's local links and images exist and vercel.json is valid. CI runs it on every PR and push to main.
- To see a change working, follow `.claude/skills/verify/SKILL.md`.
- `.claude/settings.json` blocks what can't be undone: reading .env files, git commands that throw away work, merging PRs, deploying any way other than the documented one. If a block stops you, say what you needed instead of working around it.
