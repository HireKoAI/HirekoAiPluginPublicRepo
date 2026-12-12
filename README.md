# Hireko for Codex

This repository branch publishes the **Hireko** plugin for Codex. It connects Codex to your company's [Hireko](https://hireko.ai) recruiting workspace, so recruiters can create AI screening interview links, search their jobs, and review candidate match scores by asking in plain English.

The plugin itself is in [`codex-plugin/`](codex-plugin/). Its [README](codex-plugin/README.md) covers the tools, how sign-in works, and exactly what data goes where.

## Install

Add this repository as a Codex plugin marketplace (the catalog is [`.agents/plugins/marketplace.json`](.agents/plugins/marketplace.json)), then install **Hireko** from it.

Then ask Codex to sign in to Hireko (the `login` tool). Your browser opens your company's usual Hireko login page; you sign in there with your Hireko company name and your usual recruiter login. The plugin runs a small local helper, so it needs Node.js 20 or newer.

## Support

- Hireko: [hireko.ai](https://hireko.ai) · [Privacy policy](https://hireko.ai/privacy)
- Support: `developer_hireko@hireko.ai`
- License: [MIT](LICENSE)
