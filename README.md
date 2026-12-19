# Hireko for Grok Bot and Grok Build Cloud Agents (beta)

**Search Hireko from a Bot or Cloud Agent.** Find jobs, check candidate matches or prepare a screening link without installing anything on your computer.

[**Quick start**](#quick-start) · [Setup diagrams](#setup-diagrams) · [Try it](#try-it) · [Help](#help) <!-- hireko-guide: grok-bot -->

## Quick start

Choose the client that will use your Hireko recruiter account. Both use the same **beta** server URL.

```text
https://owy3mtsj75.execute-api.us-west-2.amazonaws.com/hirekomcpoauthservice/stage/beta/tenant/alltenants/mcp
```

- **Grok Bot.** Choose **Hireko** in **Connect apps** if your team already lists it. Otherwise ask the Bot to add a remote MCP server named **Hireko** and give it the URL above.
- **Grok Build Cloud Agents.** In the web app, open **Customize**, add **Hireko** as a remote MCP server, paste the URL and select **Connect** on the **Cloud** row.

Choose **OAuth**. Sign in with your recruiter account and review the requested access. For an address starting with `recruiter-acme`, enter `acme` as your company. Enter your password only on Hireko’s page.

**Check the connection.** Ask the Bot or Cloud Agent “Show our open Hireko jobs that require Python.” A job list or a completed search with no matches confirms access.

## Setup diagrams

| 1. Add the Hireko server | 2. Sign in on Hireko’s page |
| --- | --- |
| [![Add the Hireko server](https://hireko.ai/integration-guides/grok-bot.png)](https://hireko.ai/integration-guides/grok-bot.png) | [![Enter your company and sign in with your recruiter account](https://hireko.ai/integration-guides/sign-in.png)](https://hireko.ai/integration-guides/sign-in.png) |

*Select a diagram to enlarge it. Both use example data.*

## Try it

| Task | What to ask in a private chat |
| --- | --- |
| Explore | What can Hireko do? |
| Follow up on a matching job | Show me candidate match scores for the first job. |
| Start a draft | Draft a screening link for a Data Engineer in Hireko. Ask me for missing details and stop at the preview. |

**Check the draft** for the company, recruiter email, role, location, dates, time zone and duration. When you explicitly approve it, Hireko creates a job and a screening link.

**Still pending?** Ask “Is that screening link ready?” in the same chat. If a request times out, check the original job in Hireko to avoid creating a duplicate. Share the link yourself once it’s ready.

## Help

- **Already signed in on desktop?** Cloud Agents keep a separate connection. Reconnect on the **Cloud** row in **Customize**.
- **Browser shows HTTP 431?** Start a fresh sign-in from the client and try a private browser window.
- **Session expired or wrong company?** Disconnect Hireko in the app, then reconnect with the right company and recruiter account.
- **Access denied?** Check your company first. If it’s correct, ask your Hireko administrator to check your recruiter permissions.

## Reference

<details>
<summary>Desktop and command-based setup</summary>

Use the [Hireko local plugin](https://github.com/Hireko-Harness-Public-Integration/grok_local_harness_hireko_plugin) when Grok Build, Node.js and the sign-in browser run on the same computer. For a command-based setup on a Bot’s computer, first verify that it can open the browser there.

For a hosted connection, importing this repository in Grok Build uses the [Streamable HTTP configuration](mcp.json). See [connection tests](local-testing.md) and the [plugin reference](https://docs.grok.com/build/agents-window/reference/plugins).

</details>

<details>
<summary>Permissions and data access</summary>

Hireko uses your recruiter permissions for the company you selected. The app can see the requests and results you exchange, including any candidate data you retrieve. Keep those conversations private. Skill availability depends on what your host and installation support.

</details>

[Grok Bot connected apps](https://docs.grok.com/grok-bot/computer-and-apps) · [Cloud Agent capabilities](https://docs.grok.com/build/agents-window/cloud-agent/capabilities)

---

[Support](mailto:developer_hireko@hireko.ai) · [Privacy](https://hireko.ai/privacy) · [MIT license](LICENSE)

<sub>Hireko team · Lohith [@lohithrn](https://github.com/lohithrn) · [LinkedIn](https://www.linkedin.com/in/lookforlohith/)</sub>
