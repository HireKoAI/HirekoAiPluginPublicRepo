# Hireko for Claude

**Turn a job title into an AI video screening link.** Draft the call in Claude on the web or in Claude Desktop. You decide when to create the job and whom to send the link to.

[**Quick start**](#quick-start) · [Setup diagrams](#setup-diagrams) · [Try it](#try-it) · [Help](#help) <!-- hireko-guide: claude -->

## Quick start

Use a Hireko recruiter account. On **Team or Enterprise**, an authorized owner must add the connector in the organization’s settings first. Using **Claude Code**? Install the [Claude desktop plugin](https://github.com/Hireko-Harness-Public-Integration/claude_local_harness_hireko_plugin).

```text
https://owy3mtsj75.execute-api.us-west-2.amazonaws.com/hirekomcpoauthservice/stage/beta/tenant/alltenants/restricted/claude/mcp
```

1. In Claude’s connector settings, select **Add → Add custom connector**. Enter **Hireko** and paste the full URL above.
2. Select **OAuth** with **Automatic registration (DCR)**, add the connector and choose **Connect**.
3. Sign in with your recruiter account and review the requested access. For an address starting with `recruiter-acme`, enter `acme` as your company. Enter your password only on Hireko’s page.

**Check the connection.** Return to Claude and confirm that Hireko shows as connected. Enable it in your chat before starting the draft.

## Setup diagrams

| 1. Add the connector in Claude | 2. Sign in on Hireko’s page |
| --- | --- |
| [![Add the connector in Claude](https://hireko.ai/integration-guides/claude.png)](https://hireko.ai/integration-guides/claude.png) | [![Enter your company and sign in with your recruiter account](https://hireko.ai/integration-guides/sign-in.png)](https://hireko.ai/integration-guides/sign-in.png) |

*Select a diagram to enlarge it. Both use example data.*

## Try it

Start with a draft in a private chat.

> Draft a 30-minute AI video screening for a remote data engineer in Hireko. Ask for any missing details and stop at the preview.

**Before approving**, check the title, description, company, location, availability dates, time zone, duration and signed-in account email for the setup notification. Once the details are correct, explicitly confirm creation.

**What you’re approving.** Hireko creates a job and prepares a link to a video call with AI for candidate screening. The applicant answers AI-led questions. The link does not schedule a meeting with a recruiter. Hireko may automatically assess responses. Every participant must give the required recording consent before recording begins.

Normal creation returns **pending**. Check the original setup in Hireko and the signed-in account email for the completion notification. If the setup is already generated, Claude may return its ready video call URL. Share only a ready link from Hireko. Creation does not automatically send an invitation to an applicant.

## Help

> If the request is pending, delayed or its outcome is unknown, **do not resubmit or automatically retry creation**. A timeout does not prove creation failed. Check the original setup and your mailbox first.

- **No connector option?** These instructions use a custom connector and do not assume a Claude directory listing. Check [Claude’s connector guide](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp) and your workspace settings.
- **Session expired or wrong company?** Disconnect Hireko in the app, then reconnect with the right company and recruiter account.
- **Access denied?** Check your company first. If it’s correct, ask your Hireko administrator to check your recruiter permissions.

## Reference

<details>
<summary>Already connected at a previous URL?</summary>

If you have a saved custom connector at the previous URL, you can keep using it. Simply opening a new chat keeps the existing connection.

To move, connect to the new URL once, even after a package update. Claude may reuse your Hireko sign-in. Keep the old connection until the new one works. Moving back also requires connecting to the destination URL.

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
