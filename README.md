# Hireko for ChatGPT and Codex

This repository publishes the **Hireko** plugin for ChatGPT and Codex. It connects them to your company's [Hireko](https://hireko.ai) recruiting workspace, so recruiters can create AI screening interview links, search their jobs, and review candidate match scores by asking in plain English.

The plugin itself is in [`codex-plugin/`](codex-plugin/). Its [README](codex-plugin/README.md) covers the tools, how sign-in works, and exactly what data is sent where.

## Install

Install **Hireko** from the ChatGPT / Codex plugin directory, or add this repository as a plugin marketplace (the catalog is [`.agents/plugins/marketplace.json`](.agents/plugins/marketplace.json)).

Then connect Hireko: in ChatGPT or the Codex app open **Plugins**, select **Hireko** and choose **Connect** (Codex CLI: `codex mcp login HirekoOpenPlugin`). You sign in with your Hireko company name and your usual Hireko recruiter login.

## Support

- Hireko: [hireko.ai](https://hireko.ai) · [Privacy policy](https://hireko.ai/privacy)
- Support: `developer_hireko@hireko.ai`
- License: [MIT](LICENSE)
