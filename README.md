# Hireko for Claude

This repository publishes the **Hireko** plugin for Claude. It connects Claude to your company's [Hireko](https://hireko.ai) recruiting workspace, so recruiters can create AI screening interview links, search their jobs, and get a link to the job’s Results page in Hireko. Open the link to see job details, watch available interview videos and read summaries.

The plugin itself is in [`claude-plugin/`](claude-plugin/). Its [README](claude-plugin/README.md) covers the tools, how sign-in works, and exactly what data is sent where.

## Install

For local sign-in, add the desktop branch in Claude Code. For beta, use `#beta/claude_desktop`.

```bash
claude plugin marketplace add HireKoAI/HirekoAiPluginPublicRepo#claude_desktop
claude plugin install hireko-open-plugin@hireko-open-plugin
```

Then ask Claude to sign in to Hireko (the `login` tool, or `/HirekoOpenPlugin`). Your browser opens your company's usual Hireko login page; you sign in there with your Hireko company name and your usual recruiter login. The plugin runs a small local helper, so it needs Node.js 20 or newer.

## Support

- Hireko: [hireko.ai](https://hireko.ai) · [Privacy policy](https://hireko.ai/privacy)
- Support: `developer_hireko@hireko.ai`
- License: [MIT](LICENSE)
