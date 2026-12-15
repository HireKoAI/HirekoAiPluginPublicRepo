# Hireko for Grok Bot and Grok Build Cloud Agents (prod)

If Grok Build can run Node.js and open your sign-in browser on the same computer, start with the [Hireko local plugin](https://github.com/Hireko-Harness-Public-Integration/grok_local_harness_hireko_plugin). It bundles the Node proxy and uses browser loopback sign-in.

Grok Build (formerly Cursor) Cloud Agents and Grok Bot both connect to Hireko in prod using this Streamable HTTP server URL.

```text
https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp
```

- **Grok Build plugin** — Import this repository in Grok Build. Its [MCP configuration](mcp.json) connects to the hosted server. [Plugin reference](https://docs.grok.com/build/agents-window/reference/plugins)
- **Grok Bot** — Ask your Bot to add a remote MCP server named Hireko using the URL above, or select Hireko in **Connect apps** if your team already lists it. [Grok Bot connected apps](https://docs.grok.com/grok-bot/computer-and-apps)
- **Grok Build Cloud Agents** — In the web app, open **Customize**, add Hireko as a remote MCP server and connect the **Cloud** account. Cloud agents keep a separate sign-in from the desktop plugin. [Cloud Agent capabilities](https://docs.grok.com/build/agents-window/cloud-agent/capabilities)

Choose OAuth, enter your company’s Hireko tenant name on the Hireko sign-in page, and sign in with your recruiter account. Ask the Bot or cloud agent to check Hireko’s health. If your session expires, reconnect Hireko from the same client.

Grok Bot also offers command-based MCP on the Bot's cloud computer. To use the loopback login there, first verify Node.js and browser sign-in on that same computer. The hosted connector above is the setup for Bot and Cloud Agents without a verified local sign-in.

## Try Hireko

In a host that supports this MCP connection, try either request after setup:

- `What can Hireko do?`
- `Draft a screening link for a Data Engineer in Hireko.`

Review the draft and explicitly approve it before the host creates the job and link. A server URL connects the tools. Skill availability depends on what your host and installation support.
