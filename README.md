# Hireko for Codex

**Find your open roles by skill, right in Codex.** Ask which jobs need SQL, check candidate matches for one of them or draft a screening link for a new role.

[**Quick start**](#quick-start) · [Setup diagrams](#setup-diagrams) · [Try it](#try-it) · [Help](#help) <!-- hireko-guide: codex -->

## Quick start

You’ll need a Hireko recruiter account, Node.js 20 or later and a browser on the same computer.

In a terminal, add Hireko’s production GitHub catalog and install the plugin.

```bash
codex plugin marketplace add https://github.com/Hireko-Harness-Public-Integration/codex_local_harness_hireko_plugin.git &&
codex plugin add hireko-open-plugin@hireko-open-plugin
```

1. Start a new Codex session. Open `/plugins` to confirm **Hireko** is enabled.
2. Ask Codex **“Sign me in to Hireko.”**
3. Sign in with your recruiter account in the browser. Use `acme` if your company address starts with `recruiter-acme`. Enter your password only on Hireko’s page.

**Check the connection.** Ask “Which Hireko company am I signed in to?” The reply should name your company.

## Setup diagrams

| 1. Add the marketplace in Codex | 2. Sign in on Hireko’s page |
| --- | --- |
| [![Add the marketplace in Codex](https://hireko.ai/integration-guides/codex.png)](https://hireko.ai/integration-guides/codex.png) | [![Enter your company and sign in with your recruiter account](https://hireko.ai/integration-guides/sign-in.png)](https://hireko.ai/integration-guides/sign-in.png) |

*Select a diagram to enlarge it. Both use example data.*

## Try it

In a private chat, try the first two requests together or start a new draft.

| Task | What to ask |
| --- | --- |
| Search jobs | Show me our open Hireko jobs that require SQL. |
| Follow up on a match | Show me candidate match scores for the first job on that list. |
| Start a draft | Draft a 30-minute screening for a data engineer. Show me the preview before creating anything. |

**Before you approve**, check the company, recruiter email, role, location, dates, time zone and duration. Approval creates a job and a screening link.

**Still pending?** Ask “Is that screening link ready?” in the same chat. If a request times out, check the original job in Hireko to avoid creating a duplicate. Share the link yourself once it’s ready.

## Help

- **Added the marketplace but can’t find the tools?** Open `/plugins` and check that Hireko is installed and enabled. Start a new session.
- **Helper won’t start?** Run `node --version` in the terminal you use for Codex. It should show version 20 or later.
- **Sign-in expired?** Ask to sign in to Hireko again. To switch companies, sign out of Hireko first.
- **Access denied?** Check which company is active. If it’s correct, ask your Hireko administrator to check your recruiter permissions.

## Reference

[Tools, sign-in and data access](codex-plugin/README.md) · [Marketplace catalog](.agents/plugins/marketplace.json)

---

[Support](mailto:developer_hireko@hireko.ai) · [Privacy](https://hireko.ai/privacy) · [MIT license](LICENSE)

<sub>Hireko team · Lohith [@lohithrn](https://github.com/lohithrn) · [LinkedIn](https://www.linkedin.com/in/lookforlohith/)</sub>
