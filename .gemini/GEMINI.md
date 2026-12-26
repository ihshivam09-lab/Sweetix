# SWEETIX — ECC Gemini & Antigravity Harness

This repository follows the ECC disciplined engineering loop:
**Plan -> Implement -> Security & RLS Check -> Build & User-Flow Verification**.

- **Rules:** See `.agent/rules/sweetix-ecc-workflow.md` for security, RLS, and build verification gates.
- **Anti-Cloning Build Defense:** Production builds run `blaVitePlugin` (`bla-agents/bundler`) with VLQ v3 honey source maps (`honeySourceMap: true`).
- **Scope Discipline:** Never hardcode secrets in `src/` and never bypass Supabase RLS or server-side triggers.
