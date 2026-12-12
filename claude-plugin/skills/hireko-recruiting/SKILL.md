---
name: hireko-recruiting
description: Use Hireko recruiting tools - sign in to Hireko, create AI screening interview links, look up an interview link, search a company's jobs by skills, and get candidate match scores for a job. Use when the user mentions Hireko, recruiter workflows, interview links, job search, candidate scores, or screening results.
---

# Hireko recruiting

Hireko tools come from the plugin's local MCP server (`HirekoOpenPlugin`). It runs on the user's machine, signs the recruiter in, and forwards each tool call to the recruiter's own Hireko company.

## Sign-in: `login`, `status`, `logout`

- Call `status` first when you are unsure whether the user is signed in. It reports the signed-in company, when the session expires, and how many Hireko tools are available.
- To sign in, first call `login` with no arguments: it uses the company chosen when the plugin was installed. Only if it answers "Which Hireko company?", ask for the **company name** once (the `<company>` in the recruiter site address `recruiter-<company>...`) and call `login` with `{ "tenant": "<company>" }`. A browser window opens on the company's usual Hireko login page. The tokens go straight from that page to the local plugin; they never pass through the chat.
- If `login` answers that sign-in is still pending, ask the user to finish signing in within the browser window, then call `status` to confirm.
- After the first sign-in the Hireko tools appear. If they don't, run `/mcp` and reconnect `HirekoOpenPlugin`, or restart Claude Code.
- Sign-in renews itself. When a tool reports that sign-in is required, call `login` again with the same company name.
- To sign out or switch company, call `logout`, then `login` with the new company name.
- `open_console` opens a local settings page in the browser (sign in, sign out, status).
- Never ask for a password, token, or API key in chat, and never add Authorization headers yourself.

## Never pass `tenant` or `stage`

The plugin fills in the signed-in company and its own Hireko environment on every call. Leave `tenant` and `stage` out of every Hireko tool call; the only tool that takes a company name is `login`.

## Tools

| Tool | Use it to | Required |
|---|---|---|
| `login` | Sign in to a Hireko company | `tenant` (the company name) |
| `status` | Show whether the user is signed in, and to which company | none |
| `logout` | Sign out | none |
| `open_console` | Open the local Hireko settings page | none |
| `health` | Check that the Hireko service is reachable | none |
| `search_jobs` | List the company's jobs matching skills | `skills` (at least one) |
| `get_search_score` | Get candidate scores, percentiles and statuses for a job | `job_id` |
| `create_interview_link` | Create a job and its AI screening interview link | `title`, `description`, `company_name`, `location`, `start_date`, `end_date`, `interview_length`, `recruiter_email` |
| `get_interview_link` | Fetch the link of a job created earlier | `external_job_group_id` |

## Workflows

### Create an interview link
1. Collect from the user: job title, description, company name, location, date range, interview length in minutes, and the recruiter's email. Ask only for what is missing.
2. Convert the dates to epoch **milliseconds** (`start_date`, `end_date`). Pass `interview_length` as a string such as `"30"`.
3. Call `create_interview_link`. Forward only what the user gave you: do not invent `skills`, `custom_questions`, `company_culture` or `external_job_group_id`. Hireko generates skills and questions from the description.
4. Show the interview link. If the result says the job is still being set up (in progress), keep the returned `external_job_group_id` and call `get_interview_link` a little later.

### Find jobs
Call `search_jobs` with the skills the user named (e.g. `["python", "aws"]`). Summarize title, job ID and status.

### Candidate scores for a job
1. Get the `job_id` (from the user or from `search_jobs`).
2. Call `get_search_score`.
3. Show a table: candidate, email, score, percentile, status. Include the dashboard link (`redirectUrl`) when present. Candidate details are personal data: show them only to the signed-in recruiter and don't repeat them elsewhere.

### When a call fails
- "Sign-in required" or "sign-in pending": follow the sign-in steps above.
- A stage mismatch ("this plugin is for Hireko beta/prod"): the plugin and the Hireko environment don't match. Explain it; retrying won't help.
- "Invalid arguments": fix the arguments the message names and call again once.
- "Hireko did not answer in time": wait a moment and try once more.
