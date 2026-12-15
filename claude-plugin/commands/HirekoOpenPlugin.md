---
description: Hireko - sign in, check the connection, and show what you can do
argument-hint: "[company name] | status | health"
disable-model-invocation: true
---

Help the user get started with Hireko. The tools come from the local `HirekoOpenPlugin` MCP server.

With no arguments or an explicit help request, greet the recruiter and offer “Draft a screening link for a Data Engineer” or “Find Python jobs.” Explain that they can review and edit a draft before approving creation. Answer and stop without login, status, health or business calls.

For a recruiting request, follow the `hireko-recruiting` skill. A greeting with a task goes straight to the task. Never create a job or link until the requester approves the latest complete preview.

For an explicit connection action:

- Use `status` for sign-in status and `health` for a requested reachability check.
- Use `logout` for sign-out and `open_console` for the local settings page.
- For sign-in or a company argument, use the following browser sign-in flow.

1. Call `status`.
   - Already signed in to the requested company: say which company is connected. To switch companies, call `logout` before signing in to the new one.
   - To sign in: if the arguments name a company, call `login` with `{ "tenant": "<company>" }`. Otherwise call `login` with no arguments (it uses the company chosen at install), and only if it answers "Which Hireko company?" ask for the company name once (the `<company>` in `recruiter-<company>...`). A browser window opens on the company's usual Hireko login page.
   - Hireko tools missing after sign-in: run `/mcp` and reconnect **HirekoOpenPlugin**, or restart Claude Code.

Never ask for a password, token or API key in chat. Never pass `tenant` or `stage` to business tools. Only `login` may receive `tenant`. Never invent URLs.
