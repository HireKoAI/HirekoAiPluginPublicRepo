# Hireko for Hermes

**Start with a job title.** Ask Hermes to draft a screening interview, or find an open role in Hireko and check how candidates match it.

[**Quick start**](#quick-start) · [Setup diagrams](#setup-diagrams) · [Try it](#try-it) · [Help](#help) <!-- hireko-guide: hermes -->

## Quick start

You’ll need a Hireko recruiter account, Node.js 20 or later and a browser on the same computer.

[**Install from the Hermes Marketplace ↗**](https://hermesagent.com/marketplace/hireko) or run this command in a terminal.

```bash
hermes plugins install hireko
```

1. Ask Hermes **“Sign me in to Hireko.”**
2. Sign in with your recruiter account in the browser. Use `acme` if your company address starts with `recruiter-acme`. Enter your password only on Hireko’s page.

**Check the connection.** Ask “Which Hireko company am I signed in to?” The reply should name your company.

> **Sign-in is shared across Hermes profiles by default.** Sign out of Hireko before someone else uses your computer account.

## Setup diagrams

| 1. Install Hireko in Hermes | 2. Sign in on Hireko’s page |
| --- | --- |
| [![Install Hireko in Hermes](https://hireko.ai/integration-guides/hermes.png)](https://hireko.ai/integration-guides/hermes.png) | [![Enter your company and sign in with your recruiter account](https://hireko.ai/integration-guides/sign-in.png)](https://hireko.ai/integration-guides/sign-in.png) |

*Select a diagram to enlarge it. Both use example data.*

## Try it

In a private chat, try the first two requests together or start a new draft.

| Task | What to ask |
| --- | --- |
| Search jobs | Show me our open Hireko jobs that require Python. |
| Follow up on a match | Show me candidate match scores for the first job on that list. |
| Start a draft | Draft a 30-minute screening for a remote Python developer. Show me the preview before creating anything. |

**Before you approve**, check the company, recruiter email, role, location, dates, time zone and duration. Approval creates a job and a screening link.

**Still pending?** Ask “Is that screening link ready?” in the same chat. If a request times out, check the original job in Hireko to avoid creating a duplicate. Share the link yourself once it’s ready.

## Help

- **Installed but disabled?** Run `hermes plugins enable hireko`. Restart Hermes if the tools still don’t appear.
- **Sign-in expired?** Ask to sign in to Hireko again. To switch companies, sign out of Hireko first.
- **Access denied?** Check which company is active. If it’s correct, ask your Hireko administrator to check your recruiter permissions.

## Reference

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
