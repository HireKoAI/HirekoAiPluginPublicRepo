# Hireko for Claude

Connect your Hireko recruiter account to search jobs, create interview links and get a link to the job’s Results page in Hireko. Works in Claude on the web, Claude Desktop and Claude Code. Nothing runs on your computer: the plugin connects Claude to Hireko's hosted server, and you sign in on Hireko's own page.

## Install and connect

1. Install the **Hireko** plugin from the Claude directory. The plugin brings the Hireko connector with it, so there is no URL to type.
2. Connect Hireko:
   - **Claude on the web or Claude Desktop:** open **Customize → Connectors**, find **HirekoOpenPlugin** (added by the Hireko plugin) and choose **Connect**.
   - **Claude Code:** run `/mcp`, choose **HirekoOpenPlugin** and then **Authenticate**.
3. On Hireko's sign-in page, enter your **company** (the `<company>` in your recruiter site address `recruiter-<company>.hireko.ai`) and sign in with your recruiter account. Hireko returns you to Claude.
4. Ask Claude, “Show me only the Hireko Results link for job_123.” Replace `job_123` with your job ID. Open the link to see job details, watch available interview videos and read summaries.

To change company, disconnect Hireko and connect again.

## Without the plugin

You can also add Hireko as a custom connector. Open **Customize → Connectors**, add a custom connector named **Hireko** with the URL below and choose **Connect**. If Claude asks how to register the OAuth client, select **Register automatically**.

```text
https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp
```

## Data and access

Claude sends tool requests to Hireko on behalf of the signed-in recruiter, and results can include candidate details and scores even when you ask Claude to display only a link. Claude keeps the sign-in; enter credentials only on the Hireko sign-in page, never in chat. If your session expires, Claude asks you to connect Hireko again. If a tool reports insufficient permissions, ask your Hireko administrator for access.

For the local helper with browser loopback sign-in in Claude Code, use the `claude_desktop` branch (`beta/claude_desktop` for beta). Desktop installations that previously followed `main` or `claude` can select that branch to keep the local sign-in flow.

[Privacy policy](https://hireko.ai/privacy) · [MIT license](LICENSE) · Support: developer_hireko@hireko.ai
