# Hireko for ChatGPT (prod)

**“Which of our open jobs need Python?”** Ask ChatGPT to search Hireko, then choose a role to review candidate matches or draft a screening link for a new job.

[**Quick start**](#quick-start) · [Connect by URL](#connect-by-url) · [Setup diagrams](#setup-diagrams) · [Try it](#try-it) · [Help](#help) <!-- hireko-guide: chatgpt -->

## Quick start

### Install the plugin (recommended)

**Already have Hireko in Plugins?** Install it there and sign in with your Hireko recruiter account. Otherwise, choose one of these two ways to add the plugin and its recruiting skill.

**Workspace admins** can [import the GitHub catalog](https://learn.chatgpt.com/docs/enterprise/plugin-management) if your workspace supports it.

1. In **Admin → Plugins → Add → Import marketplace**, paste this repository URL in **Source** and leave **Path** empty.

   ```text
   https://github.com/Hireko-Harness-Public-Integration/chatgpt_remote_hireko_plugin
   ```

2. Select **Import marketplace** and authorize GitHub access when prompted. Review **Hireko** (`hireko-chatgpt`) and grant your team access. Members can install it from **Plugins** and sign in on Hireko’s page.

<details>
<summary>Install from a ZIP if your account allows plugin uploads</summary>

Run both commands in a fresh folder with Git installed. They build a plugin ZIP from the public repository with `plugin.json` at the top level.

```bash
git clone --depth 1 https://github.com/Hireko-Harness-Public-Integration/chatgpt_remote_hireko_plugin.git hireko-chatgpt &&
git -C hireko-chatgpt archive --format=zip --output=../hireko-chatgpt.zip HEAD plugin.json mcp.json skills assets README.md listing.md LICENSE NOTICE.md
```

In **Plugins → Add ZIP file**, select `hireko-chatgpt.zip`. Workspace admins can use **Admin → Plugins → Add → Upload plugin**. Review the package, install it and sign in with your company and recruiter account. Enter your password only on Hireko’s page.

</details>

### Connect by URL

If your workspace allows custom apps, you can connect to Hireko’s hosted tools without installing the bundled recruiting skill. Choose one setup method.

```text
https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp
```

1. In **Plugins → + → Add custom MCP server**, enter **Hireko** and a short description. Paste the **prod** URL above and select **OAuth**. Leave the client ID and secret empty for automatic registration.
2. Review the requested access, select **Create as a plugin** and install it. Sign in on Hireko’s page with your company and recruiter account. In a new chat, type `@` and select **Hireko**.

<details>
<summary>My workspace shows Apps instead of Plugins</summary>

Open **Settings → Apps → Advanced settings** and enable **Developer mode** if your workspace permits it. Return to **Apps → Create app**, enter **Hireko** and the URL above, choose **OAuth** and connect. Sign in only on Hireko’s page, then select Hireko in a new chat.

</details>

### Check the connection

Ask “Show our open Hireko jobs that require Python.” A list of jobs or a completed search with no matches confirms the connection.

## Setup diagrams

| 1. Import the Hireko plugin catalog | 2. Sign in on Hireko’s page |
| --- | --- |
| [![Import the Hireko plugin catalog](https://hireko.ai/integration-guides/chatgpt.png)](https://hireko.ai/integration-guides/chatgpt.png) | [![Enter your company and sign in with your recruiter account](https://hireko.ai/integration-guides/sign-in.png)](https://hireko.ai/integration-guides/sign-in.png) |

*Select a diagram to enlarge it. Both use example data.*

## Try it

| Task | What to ask in a private chat |
| --- | --- |
| Explore | What can Hireko do? |
| Follow up on a matching job | Show me the candidate match scores for the first job on the list. |
| Start a draft | Draft a screening link for a Data Engineer in Hireko. Ask me for missing details and stop at the preview. |

**Check the draft** for the company, recruiter email, role, location, dates, time zone and duration. When you explicitly approve it, Hireko creates a job and a screening link.

**Still pending?** Ask “Is that screening link ready?” in the same chat. If a request times out, check the original job in Hireko to avoid creating a duplicate. Share the link yourself once it’s ready.

### Private completion alerts

Use this only when your ChatGPT client supports MCP Events and Hireko lists **interview.completed** for your connection. When available, choose a job in your company and ask in a private chat, “Notify me when an interview finishes for this job.” Confirm the exact job ID and wait for ChatGPT to confirm the subscription. Connecting your account alone leaves alerts off.

Each alert links to results in your signed-in Hireko dashboard. The subscription expires at the time ChatGPT receives from Hireko, up to 30 minutes after registration and possibly sooner. ChatGPT must renew before expiry for alerts to continue. To stop, ask ChatGPT to cancel the subscription for that job and check the confirmation. If the event is missing or an alert is late, check the dashboard directly. Missed events are not replayed.

## Help

- **Missing Plugins or Upload?** Ask your admin to enable Hireko. If the plugin is marked desktop only, open it in ChatGPT desktop.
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
