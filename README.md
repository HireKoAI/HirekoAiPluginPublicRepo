# Hireko for Antigravity

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![MCP](https://img.shields.io/badge/MCP-local%20stdio-blue.svg)](https://modelcontextprotocol.io)

**Hireko.ai** connects **Google Antigravity** (the desktop App, the IDE and the `agy` CLI) to your company's [Hireko](https://hireko.ai) recruiting workspace. Recruiters can create AI screening interview links, search open jobs, and review candidate match scores in plain English.

On your own computer, install this plugin: it runs a small local helper and signs you in through your browser. Antigravity Remote Agents and remote terminals can't run that helper; they connect to Hireko as a remote server instead (see [Remote sign-in](#remote-sign-in)).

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

## Install (Desktop)

You need a Hireko recruiter account and **Node.js 20** or newer on your `PATH`. The steps follow Google's [Antigravity plugins guide](https://antigravity.google/docs/plugins).

**From the Antigravity Marketplace** (once Hireko's partner listing is live; until then, install from this branch):

- App: **Customizations > Marketplace**, then **+** on the **Hireko** card.
- CLI: `agy plugin install hireko@antigravity-plugins-partners`

**From this branch:**

```bash
git clone --depth 1 --branch antigravity --single-branch https://github.com/HireKoAI/HirekoAiPluginPublicRepo.git hireko-antigravity
agy plugin validate --strict ./hireko-antigravity
agy plugin install ./hireko-antigravity
```

For Hireko beta, use `--branch beta/antigravity`. Instead of `agy plugin install`, you can also copy the folder into `~/.gemini/config/plugins/` (every workspace) or `<workspace>/.agents/plugins/` (one workspace).

To update a branch install, run `git -C hireko-antigravity pull --ff-only` to update from its tracked branch, then `agy plugin install ./hireko-antigravity` again. If an older single-commit release has diverged, keep the old checkout and any local work. Repeat the clone and install steps in a new directory. Marketplace installs in the App update when Hireko publishes a new plugin version.

**Uninstall:** `agy plugin uninstall hireko`.

## Sign in (Desktop)

1. Invoke `/hireko` or ask Antigravity to sign in to Hireko (`login`) with your company name: the `<company>` in your Hireko address `recruiter-<company>.<your Hireko domain>`.
2. Your browser opens your company's usual Hireko login page. Sign in there; you never type your password into the chat.
3. The browser confirms sign-in is complete, and the Hireko tools become available. If they do not appear right away, start a new session or restart Antigravity once.
4. Sign-in renews itself. To sign out, ask to sign out of Hireko (`logout`). To switch company, sign out and sign in with the other company name.

## Remote Sign-in

For Antigravity **Remote Agents**, or an `agy` CLI on a remote machine (SSH, a container), connect to Hireko's remote MCP server instead of the local plugin. This follows Google's standard OAuth flow for MCP servers (Antigravity docs, *MCP*): Antigravity registers itself with Hireko's sign-in service, so you enter no client ID or secret.

1. Add the server. In `~/.gemini/config/mcp_config.json` (or `<workspace>/.agents/mcp_config.json`):

   ```json
   {
     "mcpServers": {
       "hireko-remote": {
         "serverUrl": "https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp"
       }
     }
   }
   ```

   or from the CLI: `agy mcp add --type http hireko-remote https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp`

2. Authenticate:
   - **App:** open **Customizations > Installed**, and under **MCP Servers** click **Authenticate** on **hireko-remote**.
   - **CLI:** run `/mcp`, pick **hireko-remote** (marked `[Auth Needed]`), press Enter and choose **Authenticate**. In a remote terminal, copy the authorization URL it prints and open it in a browser on your own computer.
   - **Remote Agents:** use the same server entry and **Authenticate**; their sign-in returns to Antigravity by itself, with no code to copy.
3. Hireko's sign-in page opens. Enter your company's Hireko name, sign in with your recruiter account and confirm.
4. **Copy the code** (App and CLI): the browser lands on Antigravity's page showing an authorization code. Copy it and paste it into **Enter authorization code** (App, then **Submit**) or into the terminal (CLI). Paste it within two minutes, and only into your own Antigravity: anyone holding the code can finish your sign-in.
5. The server reconnects with the Hireko tools. Antigravity renews the sign-in by itself; **Sign Out** in `/mcp` removes it.

Remote sign-in uses the same Hireko account and company as the desktop plugin; the remote server needs no Node.js on your machine.

## Data, storage and privacy

The plugin runs a small local helper on your machine. Its source is plain, readable JavaScript in `runtime/`, it uses only Node.js built-in modules, and it installs no dependencies. Here is everything it does:

- **Requirement:** Node.js 20 or newer on your `PATH`. The helper starts when Antigravity starts the plugin and talks to it over standard input and output.
- **Sign-in:** `login` reads your company's public sign-in settings (`/assets/Json/tenant_configuration.json` on `recruiter-<company>.<your Hireko domain>`), then opens your browser on your company's usual Hireko login page. While you sign in, the helper listens on `127.0.0.1` only (the first free port from 8700 to 8799, for at most 5 minutes). The Hireko login page hands your tokens to that local listener. The listener checks a one-time random state value and answers browser requests only from your company's Hireko page.
- **Browser history:** the Hireko login page can hand the tokens over in the local callback address instead of a form submission. In that case the tokens appear in that one local address and may be kept in your browser history. The helper's confirmation page removes them from the address bar straight away, and Hireko is moving the hand-over to form submissions only.
- **Token storage:** on macOS the access and refresh tokens are kept in your login Keychain (service `HirekoOpenPlugin.local-proxy`). On other systems they are kept in a file only your user can read (mode 0600, in a 0700 folder) under `~/.HirekoOpenPlugin/credentials/`, or under `HIREKO_HOME` or Antigravity's `PLUGIN_DATA` folder when set (checked in that order). The list of Hireko tools is cached next to it, in `local-proxy/`, without any token.
- **Renewal:** before the access token expires, the helper renews it directly with Hireko's identity provider, Amazon Cognito (`cognito-idp.<region>.amazonaws.com`), using the refresh token.
- **Tool calls:** the arguments of each Hireko tool call (for example job details, skills, job IDs and your recruiter email) go to Hireko's API (`execute-api.<region>.amazonaws.com`) with your access token and your company name. Results can include candidate names, emails, phone numbers and scores from your own Hireko workspace. Each call is limited to the company you signed in with.
- **Settings page:** `open_console` starts a local page on `127.0.0.1` (ports 8800 to 8809). Its address contains a random key, and it only accepts requests from itself.
- **Logs:** the helper writes short diagnostic lines to the MCP log of Antigravity. They never contain tokens or passwords.
- **No other destinations:** the plugin talks only to Hireko, your company's Hireko site and Amazon Cognito. Your password is typed only into your company's Hireko login page; the plugin never sees it.

Hireko's handling of this data is described in the [Hireko privacy policy](https://hireko.ai/privacy).

## Support

- Hireko: [hireko.ai](https://hireko.ai)
- Support: `developer_hireko@hireko.ai`
- License: [MIT](LICENSE)
