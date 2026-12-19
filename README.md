# Hireko for ChatGPT (beta)

**“Which of our open jobs need Python?”** Ask ChatGPT to search Hireko, then choose a role to review candidate matches or draft a screening link for a new job.

[**Quick start**](#quick-start) · [Setup diagrams](#setup-diagrams) · [Try it](#try-it) · [Help](#help) <!-- hireko-guide: chatgpt -->

## Quick start

You’ll need a Hireko recruiter account and a ChatGPT workspace that allows custom apps or plugins. Copy the full **beta** server URL.

```text
https://owy3mtsj75.execute-api.us-west-2.amazonaws.com/hirekomcpoauthservice/stage/beta/tenant/alltenants/mcp
```

1. In ChatGPT, open **Plugins → + → Add custom MCP server**. If your workspace shows **Apps**, use the instructions below.
2. Name it **Hireko**, paste the URL and choose **OAuth**. Leave the client ID and secret empty for automatic registration.
3. Sign in with your recruiter account and review the requested access. For an address starting with `recruiter-acme`, enter `acme` as your company. Enter your password only on Hireko’s page.
4. Choose **Create as a plugin** and install it. In a new chat, type `@` and select **Hireko**.

<details>
<summary>My workspace shows Apps instead of Plugins</summary>

Open **Settings → Apps → Advanced settings** and enable **Developer mode** if your workspace permits it. Return to **Apps → Create app**, enter **Hireko** and the URL above, choose **OAuth** and connect. Sign in only on Hireko’s page, then select Hireko in a new chat.

</details>

**Check the connection.** Ask “Show our open Hireko jobs that require Python.” A list of jobs or a completed search with no matches confirms the connection.

## Setup diagrams

| 1. Set up Hireko in Apps | 2. Sign in on Hireko’s page |
| --- | --- |
| [![Set up Hireko in Apps](https://hireko.ai/integration-guides/chatgpt.png)](https://hireko.ai/integration-guides/chatgpt.png) | [![Enter your company and sign in with your recruiter account](https://hireko.ai/integration-guides/sign-in.png)](https://hireko.ai/integration-guides/sign-in.png) |

*Select a diagram to enlarge it. Both use example data.*

## Try it

| Task | What to ask in a private chat |
| --- | --- |
| Explore | What can Hireko do? |
| Follow up on a matching job | Show me the candidate match scores for the first job on the list. |
| Start a draft | Draft a screening link for a Data Engineer in Hireko. Ask me for missing details and stop at the preview. |

**Check the draft** for the company, recruiter email, role, location, dates, time zone and duration. When you explicitly approve it, Hireko creates a job and a screening link.

**Still pending?** Ask “Is that screening link ready?” in the same chat. If a request times out, check the original job in Hireko to avoid creating a duplicate. Share the link yourself once it’s ready.

## Help

- **Can’t add a server?** Check whether your plan and workspace administrator allow custom apps. You can set up this connection without a public listing.
- **Session expired or wrong company?** Disconnect Hireko in the app, then reconnect with the right company and recruiter account.
- **Access denied?** Check your company first. If it’s correct, ask your Hireko administrator to check your recruiter permissions.

## Reference

<details>
<summary>Permissions, session lifetime and disconnecting</summary>

Hireko uses your recruiter permissions for the company you selected. The app can see the requests and results you exchange, including any candidate data you retrieve. Keep those conversations private.

ChatGPT receives a company-specific access token that expires in about an hour. ChatGPT renews it through Hireko’s sign-in service. Disconnect Hireko in ChatGPT to stop using the connection. Skill availability depends on what your host and installation support.

</details>

[Connector capabilities](listing.md) · [Plugin manifest](plugin.json) · [Server settings](mcp.json) · [Logo](assets/logo.png)

---

[Support](mailto:developer_hireko@hireko.ai) · [Privacy](https://hireko.ai/privacy) · [MIT license](LICENSE)

<sub>Hireko team · Lohith [@lohithrn](https://github.com/lohithrn) · [LinkedIn](https://www.linkedin.com/in/lookforlohith/)</sub>
