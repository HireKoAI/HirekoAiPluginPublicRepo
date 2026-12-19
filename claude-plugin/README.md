# Hireko for Claude

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![MCP](https://img.shields.io/badge/MCP-local%20stdio-blue.svg)](https://modelcontextprotocol.io)

**Hireko for Claude** connects Claude Code to your company's [Hireko](https://hireko.ai) recruiting workspace. Recruiters can create AI screening interview links, look up their jobs, and get a link to review interviews in Hireko.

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
| `get_search_score` | Provides a link to the job’s Results page in Hireko. Open the link to see job details, watch available interview videos and read summaries. | *"Show me only the Hireko Results link for job_123."* |
| `health` | Checks that the Hireko service is reachable | *"Is Hireko reachable?"* |

## Sign in

You need a Hireko recruiter account and Node.js 20 or newer.

1. Ask the assistant to sign in to Hireko, or call `login` with your company name: the `<company>` in your Hireko address `recruiter-<company>.<your Hireko domain>`.
2. Your browser opens your company's usual Hireko login page. Sign in there; you never type your password into the chat.
3. The browser shows that sign-in finished, and the Hireko tools become available. If they don't show up, run `/mcp` and reconnect **HirekoOpenPlugin**, or restart Claude Code.
4. Sign-in renews itself. To sign out, ask to sign out of Hireko (`logout`). To switch company, sign out and sign in with the other company name.

The plugin also adds the `hireko-recruiting` skill, which guides Claude through these workflows, and a `/HirekoOpenPlugin` command that checks your sign-in and shows how to get started.

## Data, storage and privacy

The plugin runs a small local helper on your machine. Its source is plain, readable JavaScript in `runtime/`, it uses only Node.js built-in modules, and it installs no dependencies. Here is everything it does:

- **Requirement:** Node.js 20 or newer on your `PATH`. The helper starts when Claude Code starts and talks to it over standard input and output.
- **Sign-in:** `login` reads your company's public sign-in settings (`/assets/Json/tenant_configuration.json` on `recruiter-<company>.<your Hireko domain>`), then opens your browser on your company's usual Hireko login page. While you sign in, the helper listens on `127.0.0.1` only (the first free port from 8700 to 8799, for at most 5 minutes). The Hireko login page hands your tokens to that local listener. The listener checks a one-time random state value and answers browser requests only from your company's Hireko page.
- **Browser history:** the dashboard sends tokens in the body of a POST to the loopback listener. If the browser blocks the background request, the dashboard submits a form POST to the same address. The callback URL contains no tokens.
- **Token storage:** on macOS the access and refresh tokens are kept in your login Keychain (service `HirekoOpenPlugin.local-proxy`). On other systems they are kept in a file only your user can read (mode 0600, in a 0700 folder) under `~/.HirekoOpenPlugin/credentials/`, or under `HIREKO_HOME` / `PLUGIN_DATA` when set. The list of Hireko tools is cached next to it, in `local-proxy/`, without any token.
- **Renewal:** before the access token expires, the helper renews it directly with Hireko's identity provider, Amazon Cognito (`cognito-idp.<region>.amazonaws.com`), using the refresh token.
- **Tool calls:** the arguments of each Hireko tool call (for example job details, skills, job IDs and your recruiter email) go to Hireko's API (`execute-api.<region>.amazonaws.com`) with your access token and your company name. Results can include candidate names, emails, phone numbers and scores from your own Hireko workspace. Each call is limited to the company you signed in with.
- **Settings page:** `open_console` starts a local page on `127.0.0.1` (ports 8800 to 8809). Its address contains a random key, and it only accepts requests from itself.
- **Logs:** the helper writes short diagnostic lines to the MCP log of Claude Code. They never contain tokens or passwords.
- **No other destinations:** the plugin talks only to Hireko, your company's Hireko site and Amazon Cognito. Your password is typed only into your company's Hireko login page; the plugin never sees it.

Hireko's handling of this data is described in the [Hireko privacy policy](https://hireko.ai/privacy).

## Install

For local sign-in, add the desktop branch in Claude Code. For beta, use `#beta/claude_desktop`.

```bash
claude plugin marketplace add HireKoAI/HirekoAiPluginPublicRepo#claude_desktop
claude plugin install hireko-open-plugin@hireko-open-plugin
```

Then sign in as described above.

### Upgrading from 0.1.x

Version 0.1.x connected through Claude's built-in connector sign-in. From 0.2.0 the plugin signs in through its local helper, so sign in once with `login` after updating. The old connector sign-in is no longer used; you can clear it in `/mcp`.

## Support

- Hireko: [hireko.ai](https://hireko.ai)
- Support: `developer_hireko@hireko.ai`
- License: [MIT](LICENSE)

---

<sub>Hireko team · Lohith [@lohithrn](https://github.com/lohithrn) · [LinkedIn](https://www.linkedin.com/in/lookforlohith/)</sub>
