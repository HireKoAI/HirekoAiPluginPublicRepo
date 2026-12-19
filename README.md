# Hireko for Antigravity

**Find a role, review candidate matches and draft a screening link in Antigravity.** Use the desktop plugin on your own computer. For Remote Agents, SSH or containers, go straight to [remote sign-in](#remote-sign-in).

[**Quick start**](#quick-start) · [Setup diagrams](#setup-diagrams) · [Try it](#try-it) · [Help](#help) · [Connect by URL for remote agents](#remote-sign-in) <!-- hireko-guide: antigravity -->

## Quick start

For the App, IDE or local CLI, install Git, the `agy` CLI and Node.js 20 or later. Keep your browser on the same computer and have your Hireko recruiter account ready.

For Hireko beta, use `--branch beta/antigravity`. Run these commands together. Installation starts only if validation passes.

```bash
git clone --depth 1 --branch antigravity --single-branch https://github.com/HireKoAI/HirekoAiPluginPublicRepo.git hireko-antigravity &&
agy plugin validate --strict ./hireko-antigravity &&
agy plugin install ./hireko-antigravity
```

1. Ask Antigravity **“Sign me in to Hireko.”**
2. Sign in with your recruiter account in the browser. Use `acme` if your company address starts with `recruiter-acme`. Enter your password only on Hireko’s page.

**Check the connection.** Ask “Which Hireko company am I signed in to?” The reply should name your company.

## Setup diagrams

| 1. Validate and install the plugin | 2. Sign in on Hireko’s page |
| --- | --- |
| [![Validate and install the plugin](https://hireko.ai/integration-guides/antigravity.png)](https://hireko.ai/integration-guides/antigravity.png) | [![Enter your company and sign in with your recruiter account](https://hireko.ai/integration-guides/sign-in.png)](https://hireko.ai/integration-guides/sign-in.png) |

*Select a diagram to enlarge it. Both use example data.*

## Try it

In a private chat, try the first two requests together or start a new draft.

| Task | What to ask |
| --- | --- |
| Search jobs | Show me our open Hireko jobs that require Python. |
| Follow up on a match | Show me candidate match scores for the first job on that list. |
| Start a draft | Draft a 30-minute screening for a machine learning engineer. Show me the preview before creating anything. |

**Before you approve**, check the company, recruiter email, role, location, dates, time zone and duration. Approval creates a job and a screening link.

**Still pending?** Ask “Is that screening link ready?” in the same chat. If a request times out, check the original job in Hireko to avoid creating a duplicate. Share the link yourself once it’s ready.

## Help

- **Tools missing?** Start a new session, run `/hireko` or restart Antigravity. In a remote terminal, check `/mcp` for **Auth Needed**.
- **Sign-in expired?** Ask to sign in to Hireko again. To switch companies, sign out of Hireko first.
- **Access denied?** Check which company is active. If it’s correct, ask your Hireko administrator to check your recruiter permissions.

## Remote sign-in

### Connect by URL

For Remote Agents, SSH or containers, use the hosted connection. The desktop plugin uses its own local sign-in. Antigravity registers automatically, so leave the client ID and secret empty.

```text
https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp
```

**App.** Under **Plugins → Installed → MCP Servers**, choose **Add MCP Server → Custom**. Paste the URL above and select **Continue**. Name it **hireko-remote**, leave OAuth on **Automatic** and select **Add**.

**SSH or containers.** Run this command in the remote terminal or use the configuration file below.

```bash
agy mcp add --type http hireko-remote https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp
```

<details>
<summary>Use a configuration file instead of the command</summary>

Add the `hireko-remote` entry to `~/.gemini/config/mcp_config.json` or `<workspace>/.agents/mcp_config.json`. Keep any other servers already configured.

```json
{
  "mcpServers": {
    "hireko-remote": {
      "serverUrl": "https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp"
    }
  }
}
```

</details>

1. In the App, open **Plugins → Installed → MCP Servers** and select **Authenticate** next to **hireko-remote**. In the CLI, open `/mcp`, choose **hireko-remote → Authenticate** and open the printed URL in your own browser.
2. Enter your Hireko company and sign in on Hireko’s page. For **Remote Agents**, follow the browser prompts to finish connecting.
3. **App and CLI only.** Within two minutes, paste the authorization code into your own Antigravity prompt. In the App, select **Submit**. Keep the code private.
4. Ask “Show our open Hireko jobs that require Python.” A job list or a completed search with no matches confirms the connection. To disconnect, choose **Sign Out** in `/mcp`.

## Reference

<details>
<summary>Marketplace, manual install, updates and removal</summary>

- **Direct GitHub install.** Run `agy plugin install https://github.com/Hireko-Harness-Public-Integration/antigravity_local_harness_hireko_plugin` to install the production plugin directly.
- **Marketplace.** When Hireko appears in **Plugins → Marketplace**, select **+** on its card.
- **Manual install.** After validation, you can copy the folder to `~/.gemini/config/plugins/` for all workspaces or to `<workspace>/.agents/plugins/` for one.
- **Update a Git install.** Run `git -C hireko-antigravity pull --ff-only`. If that succeeds, repeat validation and installation. If the branches have diverged, keep your checkout and start in a fresh directory.
- **Uninstall.** Sign out of Hireko and run `agy plugin uninstall hireko` for a CLI install.

[Google’s Antigravity plugin guide](https://antigravity.google/docs/plugins)

</details>

<details>
<summary>Desktop tools and permissions</summary>

| Task | Tools |
| --- | --- |
| Sign in, check the company or sign out | `login`, `status`, `logout` |
| Open settings or check connectivity | `open_console`, `health` |
| Find jobs and read candidate match scores | `search_jobs`, `get_search_score` |
| Check an existing screening link | `get_interview_link` |
| Create a job and screening link after approval | `create_interview_link` |

</details>

<details>
<summary>How sign-in works and where your data goes</summary>

The desktop plugin starts a Node.js helper over standard input and output. Its [source](runtime/) uses only built-in modules.

- **Sign-in.** The helper reads your company’s sign-in settings and opens Hireko in your browser. For up to five minutes it listens only on `127.0.0.1`, using a free port from 8700 to 8799. It checks the company site’s origin and a one-time value. Hireko sends tokens in the body of a browser request (POST). This keeps them out of the callback URL and its browser history entry.
- **Storage.** On macOS, tokens go in the login Keychain under `HirekoOpenPlugin.local-proxy`. Other systems use a private file (mode `0600`, directory `0700`) in `~/.HirekoOpenPlugin/credentials/`. A configured `HIREKO_HOME` takes precedence over `PLUGIN_DATA` and the default location.
- **Requests.** The helper renews your session with Amazon Cognito. It sends your company, access token and tool arguments to Hireko’s API through AWS API Gateway. Results can include names, contact details and assessment scores. Keep them in a private chat.
- **Local settings.** The optional settings page listens on `127.0.0.1` on ports 8800–8809 and requires a random key. The tool cache stores names and schemas. Diagnostic logs never contain tokens or passwords.

</details>

---

[Support](mailto:developer_hireko@hireko.ai) · [Privacy](https://hireko.ai/privacy) · [MIT license](LICENSE)

<sub>Hireko team · Lohith [@lohithrn](https://github.com/lohithrn) · [LinkedIn](https://www.linkedin.com/in/lookforlohith/)</sub>
