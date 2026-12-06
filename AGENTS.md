<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## SpendWise architecture

- Keep finance and optional account state in FinanceProvider; isolate local-only storage from user-scoped cloud caches so signing out never exposes or imports account data.
- Sync validated snapshots through the owner-scoped version-check RPC with three-way merging, persisted pending edits and online/focus retries; this prevents stale devices from overwriting unrelated changes or resurrecting deletions.
- Keep all finance screens public for local-only use; authenticate cloud reads/writes with RLS, and require an explicit local-data import to avoid uploading device data or samples automatically.
- Keep financial calculations in browser-safe pure helpers and test them independently; the same totals must power all views.
- Use separate TanStack content routes inside AppShell; navigation and page metadata must remain route-specific.
- Resolve semantic chart color tokens inside the canvas effect and destroy Chart.js instances on cleanup; charts must respond to theme and transaction changes without SSR browser access.
