# Hireko for Gemini CLI and web (prod)

**Find open roles from your terminal.** Ask Gemini CLI to review matches or draft a screening link with the Hireko recruiting skill. For Gemini web, see [Connect by URL](#connect-by-url).

[**Quick start**](#quick-start) · [Connect by URL](#connect-by-url) · [Setup diagrams](#setup-diagrams) · [Try it](#try-it) · [Help](#help) <!-- hireko-guide: gemini -->

## Quick start

### Install the CLI extension (recommended)

Run this command in your terminal with [Gemini CLI](https://geminicli.com/docs/extensions/) installed. It installs Hireko’s recruiting skill and connection settings together.

```bash
gemini extensions install https://github.com/Hireko-Harness-Public-Integration/gemini_remote_hireko_plugin
```

1. Review the extension and approve installation if you trust it. Run `gemini extensions list` and check that **hireko** is enabled.
2. Start a new Gemini CLI session. When prompted, sign in on Hireko’s page with your company and recruiter account.

This extension runs in **Gemini CLI**. It doesn’t add Hireko to the Gemini website or mobile app.

### Connect by URL

This method connects directly to the hosted tools without installing the extension’s recruiting skill. Choose one method per client.

```text
https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp
```

**Gemini web.** Your account must allow custom apps and your administrator must have configured Google’s sign-in callback for Hireko. In **Settings → Connected Apps → Custom apps**, choose **Add a custom app**, paste the **prod** URL above and sign in on Hireko’s page.

**Gemini CLI.** To save the hosted connection across projects, run the command below. In Gemini CLI, use `/mcp auth hireko` to sign in.

```bash
gemini mcp add --scope user --transport http hireko https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp
```

### Check the connection

In Gemini, ask “Show our open Hireko jobs that require Python.” A list of jobs or a completed search with no matches confirms the connection.

## Setup diagrams

| 1. Install the Gemini CLI extension | 2. Sign in on Hireko’s page |
| --- | --- |
| [![Install the Gemini CLI extension](https://hireko.ai/integration-guides/gemini.png)](https://hireko.ai/integration-guides/gemini.png) | [![Enter your company and sign in with your recruiter account](https://hireko.ai/integration-guides/sign-in.png)](https://hireko.ai/integration-guides/sign-in.png) |

*Select a diagram to enlarge it. Both use example data.*

## Try it

| Task | What to ask in a private chat |
| --- | --- |
| Explore | What can Hireko do? |
| Follow up on a matching job | Which candidates have match scores for the first job? |
| Start a draft | Draft a screening link for a Data Engineer in Hireko. Ask me for missing details and stop at the preview. |

**Check the draft** for the company, recruiter email, role, location, dates, time zone and duration. When you explicitly approve it, Hireko creates a job and a screening link.

**Still pending?** Ask “Is that screening link ready?” in the same chat. If a request times out, check the original job in Hireko to avoid creating a duplicate. Share the link yourself once it’s ready.

## Help

- **Extension missing?** Check `gemini extensions list` and your organization’s extension policy.
- **Redirect or registration error?** Send your connector administrator the stage (prod) and the error message. Leave out sign-in codes and tokens.
- **Session expired or wrong company?** Disconnect Hireko in the app, then reconnect with the right company and recruiter account.
- **Access denied?** Check your company first. If it’s correct, ask your Hireko administrator to check your recruiter permissions.

## Reference

<details>
<summary>Administrators · Redirect errors and public listing</summary>

Check that the redirect URLs match the ones Google assigned to this connected app. For a public listing, use the [Hireko icon](assets/logo.png) and the server URL for the intended stage in Google Connected Console.

[Google’s registration guide](https://developers.google.com/connected-apps/gpc/perform-the-steps)

</details>

<details>
<summary>Permissions and data access</summary>

Hireko uses your recruiter permissions for the company you selected. The app can see the requests and results you exchange, including any candidate data you retrieve. Keep those conversations private. Skill availability depends on what your host and installation support.

</details>

---

[Support](mailto:developer_hireko@hireko.ai) · [Privacy](https://hireko.ai/privacy) · [MIT license](LICENSE)

<sub>Hireko team · Lohith [@lohithrn](https://github.com/lohithrn) · [LinkedIn](https://www.linkedin.com/in/lookforlohith/)</sub>
