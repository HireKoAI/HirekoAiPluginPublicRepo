# Hireko for Grok Build (formerly Cursor)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![MCP](https://img.shields.io/badge/MCP-local%20stdio-blue.svg)](https://modelcontextprotocol.io)

**Hireko for Grok Build** connects the Grok Build desktop app (xAI) to your company's [Hireko](https://hireko.ai) recruiting workspace. Recruiters can create AI screening interview links, look up their jobs, and review candidate match scores by asking in plain English.

This plugin is for the **Grok Build desktop app**. It uses the Cursor plugin format, which Grok Build reads natively ([Grok Build plugins reference](https://docs.grok.com/build/agents-window/reference/plugins)). For Grok Build Cloud Agents, see [Remote sign-in](#remote-sign-in-cloud-agents).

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

## Install (desktop)

You need a Hireko recruiter account and Node.js 20 or newer on your `PATH`. The steps follow xAI's [Grok Build plugins guide](https://docs.grok.com/build/agents-window/plugins).

**From your team marketplace** (Grok Build Teams or Enterprise plan; on Enterprise only an admin adds it):

1. An admin opens **Dashboard -> Plugins & MCPs**, and in **Team marketplaces** clicks **New marketplace**.
2. Choose **Import from a repository** and paste the URL of this branch: `https://github.com/HireKoAI/HirekoAiPluginPublicRepo/tree/grok` (`.../tree/beta/grok` for Hireko beta). Connect GitHub if Grok Build asks. If **hireko-open-plugin-grok** does not appear after the import, use **From this branch** below.
3. In **Manage marketplace**, choose **Add plugins from a repository** with the same branch URL, and review and add **hireko-open-plugin-grok**.
4. Still in **Manage marketplace**, set **Marketplace access**, optionally turn on **Enable auto refresh** (GitHub only; needs the Cursor GitHub App installed on the repository), and save.
5. Each user opens **Customize** in the sidebar, finds **hireko-open-plugin-grok**, selects **Install** and chooses a project or user scope.

**From this branch** (any plan):

1. Clone the branch: `git clone --depth 1 --branch grok --single-branch https://github.com/HireKoAI/HirekoAiPluginPublicRepo.git hireko-grok` (`--branch beta/grok` for Hireko beta).
2. Copy the `grok-plugin` folder to `~/.cursor/plugins/local/hireko-open-plugin-grok`.
3. Allow local plugin imports in Grok Build settings (on Enterprise it is off by default), then restart Grok Build or run **Developer: Reload Window**.

**Update:** each Hireko release replaces the branch with one fresh commit, so `git pull` does not work. Run `git -C hireko-grok fetch --depth 1 origin grok && git -C hireko-grok reset --hard FETCH_HEAD`, copy the `grok-plugin` folder again over `~/.cursor/plugins/local/hireko-open-plugin-grok` and reload. A team marketplace picks up a release with **Refresh** (or **Enable auto refresh**, at most every 10 minutes); running Cloud Agents keep the version they started with.

## Sign in (desktop)

1. Ask the assistant to sign in to Hireko, or run `/HirekoOpenPlugin`, or call `login` with your company name: the `<company>` in your Hireko address `recruiter-<company>.<your Hireko domain>`.
2. Your browser opens your company's usual Hireko login page. Sign in there; you never type your password into the chat.
3. The browser shows that sign-in finished, and the Hireko tools become available. If they don't show up, restart Grok Build or run **Developer: Reload Window**.
4. Sign-in renews itself. To sign out, ask to sign out of Hireko (`logout`). To switch company, sign out and sign in with the other company name.

The plugin also adds the `hireko-recruiting` skill and a `/HirekoOpenPlugin` command that checks your sign-in and shows how to get started.

## Remote sign-in (Cloud Agents)

Grok Build Cloud Agents run on xAI's servers: they don't read your local plugins or `~/.cursor/mcp.json`, and they keep their own sign-ins, separate from the ones on your machine (Grok Build docs, *Agents Window > MCP*). They connect to Hireko as a remote MCP server instead, with Hireko's standard OAuth sign-in:

1. In the Grok Build web app, open **Customize** and add a remote MCP server named **Hireko** with this URL (Streamable HTTP):

   ```
   https://owy3mtsj75.execute-api.us-west-2.amazonaws.com/hirekomcpoauthservice/stage/beta/tenant/alltenants/mcp
   ```

2. Leave the client ID and secret empty: Grok Build registers itself with Hireko's sign-in service (dynamic client registration, as a public client with PKCE).
3. Select **Connect**. Hireko's sign-in page opens: enter your company's Hireko name, sign in with your recruiter account and confirm. You're returned to Grok Build with the Hireko tools available.
4. To sign Cloud Agents out, open **Customize** and log out on the Hireko server's **Cloud** row. Signing out on your machine does not sign them out.

The same URL also works in the desktop app as a remote server (`"url"` in `~/.cursor/mcp.json`) if you can't run Node.js locally; the plugin above is the recommended desktop setup.

## Data, storage and privacy

The plugin runs a small local helper on your machine. Its source is plain, readable JavaScript in `runtime/`, it uses only Node.js built-in modules, and it installs no dependencies. Here is everything it does:

- **Requirement:** Node.js 20 or newer on your `PATH`. The helper starts when Grok Build starts and talks to it over standard input and output.
- **Sign-in:** `login` reads your company's public sign-in settings (`/assets/Json/tenant_configuration.json` on `recruiter-<company>.<your Hireko domain>`), then opens your browser on your company's usual Hireko login page. While you sign in, the helper listens on `127.0.0.1` only (the first free port from 8700 to 8799, for at most 5 minutes). The Hireko login page hands your tokens to that local listener. The listener checks a one-time random state value and answers browser requests only from your company's Hireko page.
- **Browser history:** the Hireko login page can hand the tokens over in the local callback address instead of a form submission. In that case the tokens appear in that one local address and may be kept in your browser history. The helper's confirmation page removes them from the address bar straight away, and Hireko is moving the hand-over to form submissions only.
- **Token storage:** on macOS the access and refresh tokens are kept in your login Keychain (service `HirekoOpenPlugin.local-proxy`). On other systems they are kept in a file only your user can read (mode 0600, in a 0700 folder) under `~/.HirekoOpenPlugin/credentials/`, or under `HIREKO_HOME` / `PLUGIN_DATA` when set. The list of Hireko tools is cached next to it, in `local-proxy/`, without any token.
- **Renewal:** before the access token expires, the helper renews it directly with Hireko's identity provider, Amazon Cognito (`cognito-idp.<region>.amazonaws.com`), using the refresh token.
- **Tool calls:** the arguments of each Hireko tool call (for example job details, skills, job IDs and your recruiter email) go to Hireko's API (`execute-api.<region>.amazonaws.com`) with your access token and your company name. Results can include candidate names, emails, phone numbers and scores from your own Hireko workspace. Each call is limited to the company you signed in with.
- **Settings page:** `open_console` starts a local page on `127.0.0.1` (ports 8800 to 8809). Its address contains a random key, and it only accepts requests from itself.
- **Logs:** the helper writes short diagnostic lines to the MCP log of Grok Build. They never contain tokens or passwords.
- **No other destinations:** the plugin talks only to Hireko, your company's Hireko site and Amazon Cognito. Your password is typed only into your company's Hireko login page; the plugin never sees it.

Hireko's handling of this data is described in the [Hireko privacy policy](https://hireko.ai/privacy).

## Support

- Hireko: [hireko.ai](https://hireko.ai)
- Support: `developer_hireko@hireko.ai`
- License: [MIT](LICENSE)
