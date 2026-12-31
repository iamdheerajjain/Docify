# Project rules

The full specification is `instructions.md`. Read the sections for the current phase only.

- One phase at a time. Plan first, wait for approval.
- TypeScript strict. No any, no ts-ignore, no non-null assertions.
- Feature-based folders. Respect layer rules. Do not disable lint rules.
- shadcn/ui on Base UI (render prop, not asChild). Never edit components/ui.
- One blue accent, IBM Plex Sans, centered column, mobile first, t-shirt breakpoints.
- No emojis, no gradients, no login UI.
- No secrets in code. ENGINE_MODE stays mock unless the owner says otherwise.
- Do not invent APIs. Check official docs. No new dependencies without approval.
- Finish each phase with npm run check and npm run build.
