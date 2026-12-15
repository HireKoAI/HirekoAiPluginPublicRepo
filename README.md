# Hireko for Grok Build (formerly Cursor)

This repository branch publishes the **Hireko** plugin for the Grok Build desktop app (xAI). It connects Grok Build to your company's [Hireko](https://hireko.ai) recruiting workspace, so recruiters can create AI screening interview links, search their jobs, and review candidate match scores by asking in plain English.

The plugin itself is in [`grok-plugin/`](grok-plugin/). Its [README](grok-plugin/README.md) covers the install (team marketplace or this branch), desktop sign-in, remote sign-in for Cloud Agents, and exactly what data goes where.

## Install

An admin imports this branch as a Grok Build team marketplace (**Dashboard -> Plugins & MCPs -> Team marketplaces -> New marketplace -> Import from a repository**, with this branch's URL; the catalog is [`.cursor-plugin/marketplace.json`](.cursor-plugin/marketplace.json)) and users install **hireko-open-plugin-grok** from **Customize**, as in [xAI's plugins guide](https://docs.grok.com/build/agents-window/plugins); or copy [`grok-plugin/`](grok-plugin/) to `~/.cursor/plugins/local/hireko-open-plugin-grok`. The plugin runs a small local helper, so it needs Node.js 20 or newer.

Then ask Grok Build to sign in to Hireko (the `login` tool). Your browser opens your company's usual Hireko login page; you sign in there with your Hireko company name and your usual recruiter login.

## Support

- Hireko: [hireko.ai](https://hireko.ai) · [Privacy policy](https://hireko.ai/privacy)
- Support: `developer_hireko@hireko.ai`
- License: [MIT](LICENSE)
