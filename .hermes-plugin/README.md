# Hireko for Hermes

Bring Hireko recruiting into **Hermes Desktop and CLI**. Connect your Hireko account to create candidate screening interviews and review candidate match scores through conversation.

- Create interviews with the job details, duration, availability dates, location, and recruiter email you provide.
- Generate a job description from the job title and collected details.
- Get shareable candidate interview links and check when interview creation is complete.
- Review candidate search and match scores for a job.

## Account and data access

An authenticated Hireko account is required. The plugin starts a local helper (`runtime/main.mjs`, readable JavaScript using only Node.js built-ins, no installed dependencies). The sections below describe exactly what it reads, stores and contacts.

## Data, storage and privacy

The plugin runs a small local helper on your machine. Its source is plain, readable JavaScript in `runtime/`, it uses only Node.js built-in modules, and it installs no dependencies. Here is everything it does:

- **Requirement:** Node.js 20 or newer on your `PATH`. The helper starts when Hermes starts and talks to it over standard input and output.
- **Sign-in:** `login` reads your company's public sign-in settings (`/assets/Json/tenant_configuration.json` on `recruiter-<company>.<your Hireko domain>`), then opens your browser on your company's usual Hireko login page. While you sign in, the helper listens on `127.0.0.1` only (the first free port from 8700 to 8799, for at most 5 minutes). The Hireko login page hands your tokens to that local listener. The listener checks a one-time random state value and answers browser requests only from your company's Hireko page.
- **Browser history:** the Hireko login page can hand the tokens over in the local callback address instead of a form submission. In that case the tokens appear in that one local address and may be kept in your browser history. The helper's confirmation page removes them from the address bar straight away, and Hireko is moving the hand-over to form submissions only.
- **Token storage:** on macOS the access and refresh tokens are kept in your login Keychain (service `HirekoOpenPlugin.local-proxy`). On other systems they are kept in a file only your user can read (mode 0600, in a 0700 folder) under `~/.HirekoOpenPlugin/credentials/`, or under `HIREKO_HOME` / `PLUGIN_DATA` when set. The list of Hireko tools is cached next to it, in `local-proxy/`, without any token.
- **Renewal:** before the access token expires, the helper renews it directly with Hireko's identity provider, Amazon Cognito (`cognito-idp.<region>.amazonaws.com`), using the refresh token.
- **Tool calls:** the arguments of each Hireko tool call (for example job details, skills, job IDs and your recruiter email) go to Hireko's API (`execute-api.<region>.amazonaws.com`) with your access token and your company name. Results can include candidate names, emails, phone numbers and scores from your own Hireko workspace. Each call is limited to the company you signed in with.
- **Settings page:** `open_console` starts a local page on `127.0.0.1` (ports 8800 to 8809). Its address contains a random key, and it only accepts requests from itself.
- **Logs:** the helper writes short diagnostic lines to the MCP log of Hermes. They never contain tokens or passwords.
- **No other destinations:** the plugin talks only to Hireko, your company's Hireko site and Amazon Cognito. Your password is typed only into your company's Hireko login page; the plugin never sees it.

Hireko's handling of this data is described in the [Hireko privacy policy](https://hireko.ai/privacy).

---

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
3. The browser shows that sign-in finished, and the Hireko tools become available. If they don't show up, restart Hermes: the plugin remembers the tools from the last sign-in.
4. Sign-in renews itself. To sign out, ask to sign out of Hireko (`logout`). To switch company, sign out and sign in with the other company name.

## Interview creation

Hireko prepares the interview questions in the background, which can take a few minutes:

1. Call `create_interview_link` with the job details (title, company, description, duration, dates as epoch milliseconds, recruiter email). When the link is ready, the result carries the candidate `interview_link` and `job_id`.
2. If question generation is still in progress, the result carries `external_job_group_id`. Call `get_interview_link` with it a little later to fetch the finished link.

### Changes in 0.2.0

- Sign-in uses the `login` tool with your company name (it replaces `login_browser` and `auth_status`; use `status` to check). Password sign-in through environment variables is no longer supported.
- Tools never take `tenant` or `stage`: the plugin uses the signed-in company and its own Hireko environment.
- `create_interview_link` no longer waits 150 seconds for the link; call `get_interview_link` later instead.
- Sessions from 0.1.x are imported once, when they match this package's environment; otherwise sign in once.

---

## Installation & Usage in Hermes

### Option 1: Local Testing in Hermes Desktop
On Windows, Hermes Desktop normally uses `%LOCALAPPDATA%\hermes`, or
`HERMES_HOME` when explicitly configured. Check the active Desktop profile before
copying; `%USERPROFILE%\.hermes` may be a separate, unused installation.

Quit Hermes Desktop, then copy the package contents into its plugin folder:
```powershell
$hirekoHermesHome = if ($env:HERMES_HOME) { $env:HERMES_HOME } else { Join-Path $env:LOCALAPPDATA 'hermes' }
$hirekoPluginDir = Join-Path $hirekoHermesHome 'plugins\hireko'
New-Item -ItemType Directory -Path $hirekoPluginDir -Force | Out-Null
Get-ChildItem -LiteralPath '.hermes-plugin' -Force | ForEach-Object {
  Copy-Item -LiteralPath $_.FullName -Destination $hirekoPluginDir -Recurse -Force
}
```

Restart Hermes Desktop and start a fresh login. An already-running Node process
keeps its loaded code even after the files are replaced. The browser only hands
tokens to the local plugin on `127.0.0.1` (the first free port from 8700 to 8799);
it does not select or install the plugin. In the chat prompt, use:
```text
/hireko
```
Or simply tell Hermes:
> *"Sign in to Hireko for acme"*  
> *"Create a 30-minute screening interview link for Senior Backend Engineer at Acme Corp"*

### Option 2: Install via Hermes CLI
```bash
hermes plugins install HireKoAI/HirekoAiPluginPublicRepo/.hermes-plugin --ref <sha from hireko.yaml>
hermes plugins enable hireko
```

The package is published on the public repository's `hermes` branch. The command
above pins the release commit named by `sha:` in `hireko.yaml` containing `.hermes-plugin`; an unpinned repository
install can select the default branch, where that directory may not exist.

### Desktop: "Plugin subdirectory '.hermes-plugin' does not exist"

Catalog installs use the catalog's exact `sha`, rather than a branch name. Moving
the code to `main` is not required. The catalog entry maintained in
`NousResearch/hermes-agent/plugin-catalog/hireko.yaml` must pin a public release
commit that contains `.hermes-plugin`. Updating this repository's copy of
`hireko.yaml` alone does not update the Hermes catalog.

If the catalog install fails, use **Install from Git** with repository
`https://github.com/HireKoAI/HirekoAiPluginPublicRepo`, subdirectory
`.hermes-plugin`, and **Pin to commit**
`<sha from hireko.yaml>`, or use the CLI command above.
If your Hermes version cannot install that pinned subdirectory, clone the
published branch and install the local directory:

```bash
git clone --branch hermes --single-branch https://github.com/HireKoAI/HirekoAiPluginPublicRepo.git HirekoAiPluginPublicRepo-hermes
hermes plugins install ./HirekoAiPluginPublicRepo-hermes/.hermes-plugin
hermes plugins enable hireko
```
