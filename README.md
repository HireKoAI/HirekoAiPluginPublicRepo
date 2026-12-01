# Hireko for Cursor

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![MCP](https://img.shields.io/badge/MCP-Remote%20HTTPS-blue.svg)](https://modelcontextprotocol.io)

**Hireko for Cursor** connects Cursor to your company's [Hireko](https://hireko.ai) recruiting workspace. Recruiters can create AI screening interview links, look up their jobs, and review candidate match scores by asking Cursor in plain English.

## What you can do

| Tool | What it does | Example prompt |
|---|---|---|
| `create_interview_link` | Creates a job and its AI screening interview link | *"Create a 30-minute screening interview link for a Senior Backend Engineer at Acme, remote, open for the next two weeks."* |
| `get_interview_link` | Fetches the interview link of a job created earlier | *"Is the interview link for that job ready yet?"* |
| `search_jobs` | Lists your company's jobs that match given skills | *"Show our open jobs that need Python and AWS."* |
| `get_search_score` | Returns candidate scores for a job | *"Give me the candidate scores for job job_123."* |
| `health` | Checks that the Hireko service is reachable | *"Is Hireko reachable?"* |

## Sign in

You need a Hireko recruiter account. Sign-in uses Cursor's MCP / connector sign-in (OAuth); you never type your password into the chat.

1. Install / enable this plugin in Cursor.
2. Authenticate **HirekoOpenPlugin** when prompted (or from MCP / plugin settings).
3. Enter your company name (`<company>` in `recruiter-<company>.hireko.ai`) and complete the usual Hireko login.

To sign out or switch company, disconnect Hireko and connect again.

## Data and privacy

This marketplace build declares one remote MCP server operated by Hireko over HTTPS. No Hireko plugin code runs locally beyond Cursor loading the manifest.

- **Sign-in:** company name → Hireko sign-in; password stays on your company's Hireko login.
- **Tool calls / results:** job and candidate data for the signed-in company only.
- **Privacy:** [hireko.ai/privacy](https://hireko.ai/privacy)

## Install / submit

- **Cursor Marketplace:** submit public branch **`cursor`** (prod) or **`beta_cursor`** (beta) at [cursor.com/marketplace/publish](https://cursor.com/marketplace/publish). These branches are Cursor-only; Claude stays on public `main`.
- **Local smoke test:** copy this folder to `~/.cursor/plugins/local/hireko-open-plugin`, enable third-party plugins, reload Cursor.

## Support

- Hireko: [hireko.ai](https://hireko.ai)
- Support: `developer_hireko@hireko.ai`
- License: [MIT](LICENSE)
