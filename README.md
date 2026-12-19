# Hireko for Claude

**Turn a job title into an AI video screening link.** Draft the call in Claude on the web or in Claude Desktop. You decide when to create the job and whom to send the link to.

[**Quick start**](#quick-start) · [Connect by URL](#connect-by-url) · [Setup diagrams](#setup-diagrams) · [Try it](#try-it) · [Help](#help) <!-- hireko-guide: claude -->

## Quick start

### Install the plugin (recommended)

The GitHub links below install production plugins. Use the screening plugin in Claude chat or Cowork. Using **Claude Code**? Install the [Claude desktop plugin](https://github.com/Hireko-Harness-Public-Integration/claude_local_harness_hireko_plugin) instead.

1. In **Customize → Plugins → Add → Add marketplace**, choose **Add from a repository** and paste the GitHub URL below. If your workspace restricts plugins, ask your owner to make Hireko available.

   ```text
   https://github.com/Hireko-Harness-Public-Integration/claude_remote_hireko_plugin
   ```

2. Select **hireko-open-plugin** and choose **Install**. Connect Hireko when prompted, enter your company and sign in with your recruiter account on Hireko’s page.

### Connect by URL

For Claude chat and Cowork, you can also use a custom connector. Both methods use the same restricted screening access. On Team or Enterprise, an owner must add the connector first.

```text
https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/restricted/claude/mcp
```

1. In **Connectors**, choose **Add → Custom → Web** or **Add → Add custom connector**. Name it **Hireko** and paste the URL above.
2. Check **OAuth** with **Automatic registration (DCR)**, choose **Connect** and sign in on Hireko’s page with your company and recruiter account.

<details>
<summary>Add the web connector from a terminal</summary>

Sign in to Claude Code with a paid claude.ai account. Run this command, then finish connecting on claude.ai.

```bash
claude mcp add --web hireko https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/restricted/claude/mcp
```

</details>

### Check the connection

Return to Claude and confirm that Hireko shows as connected. Enable it in your chat before starting the draft.

## Setup diagrams

| 1. Import the Hireko marketplace in Claude | 2. Sign in on Hireko’s page |
| --- | --- |
| [![Import the Hireko marketplace in Claude](https://hireko.ai/integration-guides/claude.png)](https://hireko.ai/integration-guides/claude.png) | [![Enter your company and sign in with your recruiter account](https://hireko.ai/integration-guides/sign-in.png)](https://hireko.ai/integration-guides/sign-in.png) |

*Select a diagram to enlarge it. Both use example data.*

## Try it

Start with a draft in a private chat.

> Draft a 30-minute AI video screening for a remote data engineer in Hireko. Ask for any missing details and stop at the preview.

**Before approving**, check the title, description, company, location, availability dates, time zone, duration and signed-in account email for the setup notification. Once the details are correct, explicitly confirm creation.

**What you’re approving.** Hireko creates a job and prepares a link to a video call with AI for candidate screening. The applicant answers AI-led questions. The link does not schedule a meeting with a recruiter. Hireko may automatically assess responses. Every participant must give the required recording consent before recording begins.

Normal creation returns **pending**. Check the original setup in Hireko and the signed-in account email for the completion notification. If the setup is already generated, Claude may return its ready video call URL. Share only a ready link from Hireko. Creation does not automatically send an invitation to an applicant.

## Help

> If the request is pending, delayed or its outcome is unknown, **do not resubmit or automatically retry creation**. A timeout does not prove creation failed. Check the original setup and your mailbox first.

- **Missing Add marketplace?** Check [Claude’s plugin guide](https://support.claude.com/en/articles/13837440-use-plugins-in-claude) and your workspace settings. Adding this repository does not require a public listing.
- **Session expired or wrong company?** Disconnect Hireko in the app, then reconnect with the right company and recruiter account.
- **Access denied?** Check your company first. If it’s correct, ask your Hireko administrator to check your recruiter permissions.

## Reference

<details>
<summary>Already connected at a previous URL?</summary>

If you have a saved custom connector at the previous URL, you can keep using it. Simply opening a new chat keeps the existing connection.

To move, install this plugin or add the new URL as a custom connector and connect once. Claude may reuse your Hireko sign-in. Keep the old connection until the new one works. Moving back also requires connecting to the destination URL.

This connector does not support Claude Code’s localhost OAuth callback.

</details>

<details>
<summary>What Claude can access</summary>

The Claude connector uses Restricted mode. It exposes one tool, `create_ai_video_link`. Claude receives the submitted job details and the creation status or ready link. It does not retrieve candidate scores, rankings, results or recordings and does not make hiring decisions. Follow your company’s policies and use your own judgment.

The `claude` part of the URL identifies the route. Access comes from your Hireko sign-in and the app’s authorization. Restricted grants keep their existing permissions. Broader access requires separate approval, an updated disclosure, fresh sign-in and explicit consent to the additional permissions. Routine tool changes on the same URL use your existing valid sign-in and app permissions. Start a new session to discover the current tools.

Hireko hosts the `hireko-ai-video-link` skill and workflow through MCP. The package contains no bundled skill.

</details>

---

[Support](mailto:developer_hireko@hireko.ai) · [Privacy](https://hireko.ai/privacy) · [MIT license](LICENSE)

<sub>Hireko team · Lohith [@lohithrn](https://github.com/lohithrn) · [LinkedIn](https://www.linkedin.com/in/lookforlohith/)</sub>
