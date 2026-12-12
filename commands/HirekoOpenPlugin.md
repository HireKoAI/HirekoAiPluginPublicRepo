---
description: Hireko - sign in, check the connection, and show what you can do
argument-hint: "[company name]"
---

Help the user get started with Hireko. The tools come from the local `HirekoOpenPlugin` MCP server.

1. Call `status`.
   - Signed in: say which company the user is signed in to.
   - Not signed in: use the company name from the arguments if one was given, otherwise ask for it once (the `<company>` in `recruiter-<company>.<your Hireko domain>`). Call `login` with `{ "tenant": "<company>" }`. A browser window opens on the company's usual Hireko login page.
   - Hireko tools missing after sign-in: run **Developer: Reload Window**.
2. Call `health` once to confirm Hireko is reachable.
3. List what the user can ask for, with one example each:
   - Create an AI screening interview link for a job.
   - Look up the interview link of a job created earlier.
   - Search the company's jobs by skills.
   - Get candidate scores for a job ID.
4. Mention that `logout` signs out, `login` with another company name switches company, and `open_console` opens the local settings page.

Never ask for a password, token or API key in chat. Never pass `tenant` or `stage` to any tool other than `login`. Never invent URLs.
