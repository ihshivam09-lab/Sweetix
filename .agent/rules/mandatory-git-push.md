# MANDATORY GIT PUSH RULE — USER PANEL (`SWEETIX`)

Workspace: `C:\Users\SHIVAM KUMAR\Desktop\SWEETIX`
Target GitHub Repo: User Panel (`SWEETIX`) remote `origin` (NEVER push to `https://github.com/ihshivam09-lab/Sweetix-Admin.git` or mix remotes).

## NON-NEGOTIABLE RULE
Whenever you create, edit, delete, or modify ANY file in `SWEETIX`, you MUST finish the task by committing and pushing to GitHub before replying "done":
1. Verify `git remote -v` points to the `SWEETIX` user-panel repo (NOT `Sweetix-Admin`).
2. Run a secret/safety check: ensure `.env`, `.env.local`, `*.local`, API keys, tokens, `service_role` keys, passwords, and build/session artifacts are NOT staged or tracked.
3. Run `npm run build` (must exit with code `0`) if source/config files changed.
4. Stage changes (`git add .`), commit with a clear message, and push (`git push origin HEAD` / `main`).
5. If push fails (auth, conflict, behind remote), STOP and report the exact blocker—do NOT silently skip pushing.
6. In your final response, ALWAYS include the commit hash, branch, remote URL, and `git status --short` (clean).
