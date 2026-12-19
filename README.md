# Hireko for Grok Build · Cursor desktop package

**Search open roles and check candidate matches in Grok Build (formerly Cursor).** This package installs in your local plugins folder. If your team offers Hireko in **Customize**, install it there and go straight to step 2.

[**Quick start**](#quick-start) · [Setup diagrams](#setup-diagrams) · [Try it](#try-it) · [Help](#help) <!-- hireko-guide: cursor -->

## Quick start

You’ll need a Hireko recruiter account, Node.js 20 or later and a browser on the same computer. Check that your workspace permits local plugins.

For a first install on macOS or Linux, run this Git command in a terminal. It installs the production plugin.

```bash
git clone --depth 1 https://github.com/Hireko-Harness-Public-Integration/cursor_local_harness_hireko_plugin.git ~/.cursor/plugins/local/hireko-open-plugin
```

1. Run **Developer: Reload Window** from the command palette. On Enterprise, an admin must enable **Allow local plugin imports** under **Dashboard → Settings → Marketplace and plugins**.
2. Ask Grok Build **“Sign me in to Hireko.”**
3. Sign in with your recruiter account in the browser. Use `acme` if your company address starts with `recruiter-acme`. Enter your password only on Hireko’s page.

**Check the connection.** Ask “Which Hireko company am I signed in to?” The reply should name your company.

## Setup diagrams

| 1. Install the Cursor package | 2. Sign in on Hireko’s page |
| --- | --- |
| [![Install the Cursor package](https://hireko.ai/integration-guides/cursor.png)](https://hireko.ai/integration-guides/cursor.png) | [![Enter your company and sign in with your recruiter account](https://hireko.ai/integration-guides/sign-in.png)](https://hireko.ai/integration-guides/sign-in.png) |

*Select a diagram to enlarge it. Both use example data.*

## Try it

In a private chat, try the first two requests together or start a new draft.

| Task | What to ask |
| --- | --- |
| Search jobs | Show me our open Hireko jobs that require React. |
| Follow up on a match | Show me candidate match scores for the first job on that list. |
| Start a draft | Draft a 30-minute screening for a frontend engineer. Show me the preview before creating anything. |

**Before you approve**, check the company, recruiter email, role, location, dates, time zone and duration. Approval creates a job and a screening link.

**Still pending?** Ask “Is that screening link ready?” in the same chat. If a request times out, check the original job in Hireko to avoid creating a duplicate. Share the link yourself once it’s ready.

## Help

- **Folder already exists?** Keep your existing files. Check whether Hireko is already installed before copying anything.
- **No Git?** Copy the repository contents, including hidden folders, directly into `~/.cursor/plugins/local/hireko-open-plugin`. Then follow step 1.
- **Tools missing?** Run `/HirekoOpenPlugin` to check sign-in. Confirm that your workspace allows local imports and reload the window.
- **Sign-in expired?** Ask to sign in to Hireko again. To switch companies, sign out of Hireko first.
- **Access denied?** Check which company is active. If it’s correct, ask your Hireko administrator to check your recruiter permissions.

## Reference

The package includes the `hireko-recruiting` skill and the `/HirekoOpenPlugin` command.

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
