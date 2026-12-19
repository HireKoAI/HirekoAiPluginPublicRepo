# Hireko for Claude Code

**Find interviews for a role without hunting for the job ID.** Search by skill in Claude Code. Open the Results link in Hireko to watch available videos and read summaries.

[**Quick start**](#quick-start) · [Setup diagrams](#setup-diagrams) · [Try it](#try-it) · [Help](#help) <!-- hireko-guide: claude-code -->

## Quick start

You’ll need a Hireko recruiter account, Node.js 20 or later and a browser on the same computer. For Claude on the web or in Claude Desktop, use the Hireko screening plugin for Claude chat and Cowork.

For local sign-in, add the desktop branch in Claude Code. For beta, use `#beta/claude_desktop`.

```bash
claude plugin marketplace add HireKoAI/HirekoAiPluginPublicRepo#claude_desktop &&
claude plugin install hireko-open-plugin@hireko-open-plugin
```

1. Ask Claude Code **“Sign me in to Hireko.”**
2. Sign in with your recruiter account in the browser. Use `acme` if your company address starts with `recruiter-acme`. Enter your password only on Hireko’s page.

**Check the connection.** Ask “Which Hireko company am I signed in to?” The reply should name your company.

## Setup diagrams

| 1. Install Hireko in Claude Code | 2. Sign in on Hireko’s page |
| --- | --- |
| [![Install Hireko in Claude Code](https://hireko.ai/integration-guides/claude-code.png)](https://hireko.ai/integration-guides/claude-code.png) | [![Enter your company and sign in with your recruiter account](https://hireko.ai/integration-guides/sign-in.png)](https://hireko.ai/integration-guides/sign-in.png) |

*Select a diagram to enlarge it. Both use example data.*

## Try it

In a private chat, try the first two requests together or start a new draft.

| Task | What to ask |
| --- | --- |
| Search jobs | Show me our open Hireko jobs that require TypeScript. |
| Follow up on a match | Give me the Hireko Results link for the first job. |
| Start a draft | Draft a 30-minute screening for a frontend engineer. Show me the preview before creating anything. |

**Before you approve**, check the company, recruiter email, role, location, dates, time zone and duration. Approval creates a job and a screening link.

**Still pending?** Ask “Is that screening link ready?” in the same chat. If a request times out, check the original job in Hireko to avoid creating a duplicate. Share the link yourself once it’s ready.

## Help

- **Can’t find the tools?** Run `/HirekoOpenPlugin`. If needed, open `/mcp`, reconnect `HirekoOpenPlugin` and restart Claude Code.
- **Looking for scores or videos?** Open the Results link in Hireko. Claude Code returns the link and leaves the candidate details in Hireko.
- **Sign-in expired?** Ask to sign in to Hireko again. To switch companies, sign out of Hireko first.
- **Access denied?** Check which company is active. If it’s correct, ask your Hireko administrator to check your recruiter permissions.

## Reference

[Tools, sign-in and data access](claude-plugin/README.md) · [Plugin files](claude-plugin/)

---

[Support](mailto:developer_hireko@hireko.ai) · [Privacy](https://hireko.ai/privacy) · [MIT license](LICENSE)

<sub>Hireko team · Lohith [@lohithrn](https://github.com/lohithrn) · [LinkedIn](https://www.linkedin.com/in/lookforlohith/)</sub>
