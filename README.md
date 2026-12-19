# Hireko for Grok Bot and Grok Build Cloud Agents (prod)

**Search Hireko from a Bot or Cloud Agent.** Find jobs, check candidate matches or prepare a screening link without installing anything on your computer.

[**Quick start**](#quick-start) · [Connect by URL](#connect-by-url) · [Setup diagrams](#setup-diagrams) · [Try it](#try-it) · [Help](#help) <!-- hireko-guide: grok-bot -->

## Quick start

### Install the Grok Build plugin (recommended)

**Grok Build Cloud Agents.** Ask a team admin to import the hosted plugin. This is a separate installation from the desktop plugin.

1. In **Dashboard → Plugins & MCPs → Team marketplaces**, choose **New marketplace → Import from a repository** and paste this GitHub URL.

   ```text
   https://github.com/Hireko-Harness-Public-Integration/grok_remote_hireko_plugin
   ```

2. Open **Manage marketplace → Add plugins from a repository**. Review and add **hireko-grok-remote**, set **Marketplace access** and save.
3. In **Customize**, install **hireko-grok-remote**. If your workspace offers the **Cloud** row, choose **Connect** and sign in with your Hireko recruiter account.

**Grok Bot.** Use **Connect apps → Hireko** only if your team lists it. The GitHub import above is for Grok Build. It does not install an app in Grok Bot.

### Connect by URL

Use this option for hosted tools without the plugin’s recruiting skill. Choose one method per client.

```text
https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp
```

- **Grok Bot.** In the desktop app, open **Connect apps → Add a custom connector**. Name it **Hireko**, choose **Remote HTTPS**, paste the URL and select **Add plugin**. You can also send the Bot this request.

  ```text
  Add a remote MCP server named Hireko at https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp and connect with OAuth.
  ```

- **Grok Build Cloud Agents.** In the web app, open **Customize**, add a remote MCP server named **Hireko** with the URL above and choose **Connect** on the **Cloud** row.

Follow the OAuth sign-in prompt on Hireko’s page with your company and recruiter account. Review the requested access before continuing.

### Check the connection

Ask the Bot or Cloud Agent “Show our open Hireko jobs that require Python.” A job list or a completed search with no matches confirms access.

## Setup diagrams

| 1. Import the Grok Build plugin | 2. Sign in on Hireko’s page |
| --- | --- |
| [![Import the Grok Build plugin](https://hireko.ai/integration-guides/grok-bot.png)](https://hireko.ai/integration-guides/grok-bot.png) | [![Enter your company and sign in with your recruiter account](https://hireko.ai/integration-guides/sign-in.png)](https://hireko.ai/integration-guides/sign-in.png) |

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
<summary>Desktop setup</summary>

Use the [Hireko local plugin](https://github.com/Hireko-Harness-Public-Integration/grok_local_harness_hireko_plugin) when Grok Build, Node.js and the sign-in browser run on the same computer.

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
