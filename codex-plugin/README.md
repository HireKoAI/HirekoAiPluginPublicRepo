# Hireko for Codex

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![MCP](https://img.shields.io/badge/MCP-local%20stdio-blue.svg)](https://modelcontextprotocol.io)

**Hireko for Codex** connects the Codex CLI and app to your company's [Hireko](https://hireko.ai) recruiting workspace. Recruiters can create AI screening interview links, look up their jobs, and review candidate match scores by asking in plain English.

## What you can do

| Tool | What it does | Example prompt |
|---|---|---|
| `login` | Signs you in to your Hireko company in the browser | *"Sign in to Hireko for acme."* |
| `status` | Shows whether you are signed in, and to which company | *"Am I signed in to Hireko?"* |
| `logout` | Signs you out | *"Sign out of Hireko."* |
| `open_console` | Opens the local Hireko settings page | *"Open the Hireko settings page."* |
| `create_interview_link` | Creates a job and its AI screening interview link (title, description, company, location, dates, interview length) | *"Create a 30-minute screening interview link for a Senior Backend Engineer at Acme, remote, open for the next two weeks."* |
| `get_interview_link` | Fetches the interview link of a job created earlier | *"Is the interview link for that job ready yet?"* |
| `search_jobs` | Lists your company's jobs that match given skills | *"Show our open jobs that need Python and AWS."* |
| `get_search_score` | Returns candidate scores, percentiles and assessment status for a job | *"Give me the candidate scores for job job_123."* |
| `health` | Checks that the Hireko service is reachable | *"Is Hireko reachable?"* |

## Sign in

You need a Hireko recruiter account and Node.js 20 or newer.

1. Ask the assistant to sign in to Hireko, or call `login` with your company name: the `<company>` in your Hireko address `recruiter-<company>.<your Hireko domain>`.
2. Your browser opens your company's usual Hireko login page. Sign in there; you never type your password into the chat.
3. The browser shows that sign-in finished, and the Hireko tools become available. If they don't show up, start a new Codex session: the plugin remembers the tools from the last sign-in.
4. Sign-in renews itself. To sign out, ask to sign out of Hireko (`logout`). To switch company, sign out and sign in with the other company name.

The plugin also adds the `hireko-recruiting` skill, which guides the assistant through these workflows.

## Data, storage and privacy

The plugin runs a small local helper on your machine. Its source is plain, readable JavaScript in `runtime/`, it uses only Node.js built-in modules, and it installs no dependencies. Here is everything it does:

- **Requirement:** Node.js 20 or newer on your `PATH`. The helper starts when Codex starts and talks to it over standard input and output.
- **Sign-in:** `login` reads your company's public sign-in settings (`/assets/Json/tenant_configuration.json` on `recruiter-<company>.<your Hireko domain>`), then opens your browser on your company's usual Hireko login page. While you sign in, the helper listens on `127.0.0.1` only (the first free port from 8700 to 8799, for at most 5 minutes). The Hireko login page hands your tokens to that local listener. The listener checks a one-time random state value and answers browser requests only from your company's Hireko page.
- **Browser history:** the Hireko login page can hand the tokens over in the local callback address instead of a form submission. In that case the tokens appear in that one local address and may be kept in your browser history. The helper's confirmation page removes them from the address bar straight away, and Hireko is moving the hand-over to form submissions only.
- **Token storage:** on macOS the access and refresh tokens are kept in your login Keychain (service `HirekoOpenPlugin.local-proxy`). On other systems they are kept in a file only your user can read (mode 0600, in a 0700 folder) under `~/.HirekoOpenPlugin/credentials/`, or under `HIREKO_HOME` / `PLUGIN_DATA` when set. The list of Hireko tools is cached next to it, in `local-proxy/`, without any token.
- **Renewal:** before the access token expires, the helper renews it directly with Hireko's identity provider, Amazon Cognito (`cognito-idp.<region>.amazonaws.com`), using the refresh token.
- **Tool calls:** the arguments of each Hireko tool call (for example job details, skills, job IDs and your recruiter email) go to Hireko's API (`execute-api.<region>.amazonaws.com`) with your access token and your company name. Results can include candidate names, emails, phone numbers and scores from your own Hireko workspace. Each call is limited to the company you signed in with.
- **Settings page:** `open_console` starts a local page on `127.0.0.1` (ports 8800 to 8809). Its address contains a random key, and it only accepts requests from itself.
- **Logs:** the helper writes short diagnostic lines to the MCP log of Codex. They never contain tokens or passwords.
- **No other destinations:** the plugin talks only to Hireko, your company's Hireko site and Amazon Cognito. Your password is typed only into your company's Hireko login page; the plugin never sees it.

Hireko's handling of this data is described in the [Hireko privacy policy](https://hireko.ai/privacy).

## Install

Add this repository's `codex` branch as a Codex plugin marketplace (the catalog is [`.agents/plugins/marketplace.json`](../.agents/plugins/marketplace.json) and points at this folder), then install **Hireko** from it. Sign in as described above.

This package runs a local MCP server, so it is published through the Git marketplace rather than the public ChatGPT plugin directory, which accepts remote HTTPS servers only.

### Timeouts

Codex waits up to 60 seconds for a tool call by default. The `login` tool answers within 45 seconds: if you haven't finished signing in by then, it says sign-in is pending, and the browser page keeps waiting for up to 5 minutes. Ask for `status` once you're done. Each Hireko tool call itself gives up after 25 seconds.

## Support

- Hireko: [hireko.ai](https://hireko.ai)
- Support: `developer_hireko@hireko.ai`
- License: [MIT](LICENSE)
