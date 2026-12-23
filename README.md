# Hireko for Grok Build

**One marketplace for the whole recruiting team.** Your admin adds Hireko to the Grok Build marketplace. Each recruiter signs in to find roles, review matches and prepare screening links.

[**Quick start**](#quick-start) · [Setup diagrams](#setup-diagrams) · [Try it](#try-it) · [Help](#help) <!-- hireko-guide: grok-build -->

## Quick start

You’ll need a Hireko recruiter account, Node.js 20 or later and a browser on the same computer. For a Cloud Agent, follow [remote sign-in](grok-plugin/README.md#remote-sign-in-cloud-agents).

1. In the Grok Build sidebar, open **Customize**, find **hireko**, select **Install** and choose your project or user account.
2. Ask Grok Build **“Sign me in to Hireko.”**
3. Sign in with your recruiter account in the browser. Use `acme` if your company address starts with `recruiter-acme`. Enter your password only on Hireko’s page.

**Check the connection.** Ask “Which Hireko company am I signed in to?” The reply should name your company.

<details>
<summary>Team admins · Import Hireko and give recruiters access</summary>

On a Teams or Enterprise plan, an admin can add Hireko once for the team.

1. Open **Dashboard → Plugins & MCPs → Team marketplaces → New marketplace**.
2. Choose **Import from a repository** and paste this production URL. Connect GitHub if prompted.

```text
https://github.com/Hireko-Harness-Public-Integration/grok_local_harness_hireko_plugin
```

3. In **Manage marketplace**, choose **Add plugins from a repository** with the same URL. Review and add **hireko**.
4. Set **Marketplace access** for the intended recruiters and save. They can now install from **Customize**.

[Marketplace catalog](.cursor-plugin/marketplace.json) · [Grok Build plugins guide](https://docs.grok.com/build/agents-window/plugins)

</details>

<details>
<summary>Individual install · Use the plugin folder</summary>

If your workspace allows local imports, copy [`grok-plugin/`](grok-plugin/) including hidden files to `~/.cursor/plugins/local/hireko`. Enable local plugin imports in settings and run **Developer: Reload Window**. Continue with sign-in in step 2.

Already using the Cursor package? Keep one installation so the same tools don’t appear twice.

</details>

## Setup diagrams

| 1. Add Hireko to the team marketplace | 2. Sign in on Hireko’s page |
| --- | --- |
| [![Add Hireko to the team marketplace](https://hireko.ai/integration-guides/grok-build.png)](https://hireko.ai/integration-guides/grok-build.png) | [![Enter your company and sign in with your recruiter account](https://hireko.ai/integration-guides/sign-in.png)](https://hireko.ai/integration-guides/sign-in.png) |

*Select a diagram to enlarge it. Both use example data.*

## Try it

In a private chat, try the first two requests together or start a new draft.

| Task | What to ask |
| --- | --- |
| Search jobs | Show me our open Hireko jobs that require Go. |
| Follow up on a match | Show me candidate match scores for the first job on that list. |
| Start a draft | Draft a 30-minute screening for a backend engineer. Show me the preview before creating anything. |

**Before you approve**, check the company, recruiter email, role, location, dates, time zone and duration. Approval creates a job and a screening link.

**Still pending?** Ask “Is that screening link ready?” in the same chat. If a request times out, check the original job in Hireko to avoid creating a duplicate. Share the link yourself once it’s ready.

### Optional private automation

A Grok Build automation can start **a paid run for each completion**. Ask your administrator whether a private receiver has been set up for your account and company. Installing this desktop plugin or signing in leaves this off. Setup requires a separate approved client; the desktop plugin does not register watches. Keep webhook URLs and keys out of chat.

If your approved client offers this option, select a job, check the recipient and confirm the cost before starting the watch. The watch expires at the time the client receives from Hireko, up to 30 minutes after registration and possibly sooner. Confirm again to renew before expiry, or cancel in the same approved client to stop future runs. A run already started may still finish. The automation receives a dashboard link. Check your signed-in Hireko dashboard for results even if no run appears.

## Help

- **Hireko missing from Customize?** Ask your admin to check marketplace access, or use the individual install above.
- **Signed in on desktop but the Cloud Agent asks again?** Each has its own connection. Sign in on the **Cloud** row in **Customize**.
- **Sign-in expired?** Ask to sign in to Hireko again. To switch companies, sign out of Hireko first.
- **Access denied?** Check which company is active. If it’s correct, ask your Hireko administrator to check your recruiter permissions.

## Reference

[Tools, updates and data access](grok-plugin/README.md) · [Cloud Agent setup](grok-plugin/README.md#remote-sign-in-cloud-agents)

---

[Support](mailto:developer_hireko@hireko.ai) · [Privacy](https://hireko.ai/privacy) · [MIT license](LICENSE)

<sub>Hireko team · Lohith [@lohithrn](https://github.com/lohithrn) · [LinkedIn](https://www.linkedin.com/in/lookforlohith/)</sub>
