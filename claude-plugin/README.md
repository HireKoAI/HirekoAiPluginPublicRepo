# Hireko for Claude

Create a job and a link to a video call with AI for candidate screening using your Hireko recruiter account. Hireko may automatically assess responses. Hireko hosts this remote connector and sign-in for Claude on the web and Claude Desktop.

The Claude connector uses Restricted mode. The `claude` part of the URL is a public routing name. Access comes from your Hireko sign-in and the app’s existing authorization.

## Connect

Add Hireko as a custom connector; these instructions do not assume a Claude directory listing. In Claude’s connector settings, choose **Add → Add custom connector**, enter the URL below, and continue. Review the connector name and choose **OAuth** with **Automatic registration (DCR)**, then add the connector and choose **Connect**. For Team or Enterprise, ask an authorized owner to add the connector in the organization’s connector settings first. See [Claude’s custom connector instructions](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp) for the current interface.

```text
https://owy3mtsj75.execute-api.us-west-2.amazonaws.com/hirekomcpoauthservice/stage/beta/tenant/alltenants/restricted/claude/mcp
```

Sign in on Hireko’s page with your company and recruiter account. Review the requested access and enter credentials only on that page, never in chat. To change company, disconnect and reconnect. If your session expires, reconnect; for permission errors, contact your Hireko administrator.

If you already have a saved custom connector at the previous URL, you can keep using it. To move, connect to the new URL once, including when a package update changes the configured URL. Claude may reuse your Hireko sign-in session. Simply opening a new chat keeps the existing connection. Keep the old connection until the new one works. Moving back also requires connecting to the destination URL.

**Claude Code:** use the existing [Claude desktop plugin](https://github.com/Hireko-Harness-Public-Integration/claude_local_harness_hireko_plugin) and its browser sign-in instructions. This remote connector does not support Claude Code’s localhost OAuth callback.

## What creation does

The restricted connector exposes one tool, `create_ai_video_link`. It creates a job and prepares a link to a video call with AI for candidate screening. The applicant answers AI-led questions. The link does not schedule a meeting with a recruiter. Hireko may automatically assess responses. Every participant must give the required recording consent in Hireko before recording begins.

Provide the job title, description, company, location, availability dates and call duration. Review the full preview, including the signed-in account email that may receive the setup notification, and explicitly confirm creation before Claude submits it.

Normal creation returns **pending**, not an immediately usable link. Check the original setup in Hireko and the signed-in account email for the completion notification. If the setup is already generated, the response can return its ready video call URL. Share only a ready URL that Hireko actually returned. Creation does not automatically send an invitation to an applicant; sharing the ready link with an applicant is a separate step.

If the request is pending, delayed or its outcome is unknown, **do not resubmit or automatically retry creation**. Check the original setup in Hireko and the signed-in account mailbox before taking further action. A timeout does not prove creation failed.

## Data, permissions and hosted guidance

Claude receives the job details you submit and the creation status or ready link. Restricted mode does not retrieve candidate scores, rankings, results or recordings and does not make hiring decisions. Recruiters must use their own judgment; connector availability does not establish policy approval.

Restricted grants keep their existing permissions. Broader access requires separate approval, an updated disclosure, fresh sign-in and explicit consent to the additional permissions. Routine tool changes on the same URL use your existing valid sign-in and app permissions. Open a new session to discover the current tools.

Hireko hosts the `hireko-ai-video-link` skill and screening workflow instructions through MCP. The package contains no bundled skill.

[Privacy policy](https://hireko.ai/privacy) · [MIT license](LICENSE) · Support: developer_hireko@hireko.ai
