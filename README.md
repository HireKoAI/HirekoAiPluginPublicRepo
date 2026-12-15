# Hireko for ChatGPT (remote connector, beta)

This package provides a [plugin manifest](plugin.json), [MCP configuration](mcp.json), and [listing icon](assets/logo.png) for Hireko. ChatGPT connects to Hireko's hosted MCP server, and recruiters sign in through Hireko's own sign-in page. Availability in the public directory depends on marketplace review.

## What you need

- Your company's Hireko name (your **tenant**): the `{tenant}` part of `recruiter-{tenant}.hireko.ai`.
- A Hireko recruiter account in that company.
- A ChatGPT plan that allows custom connectors (developer mode).

## Connector URL

One URL for every company; you choose your company when you sign in:

```
https://owy3mtsj75.execute-api.us-west-2.amazonaws.com/hirekomcpoauthservice/stage/beta/tenant/alltenants/mcp
```

## Set up

1. In ChatGPT, open the connector settings and add a **custom connector**.
2. Name it **Hireko** and paste the connector URL above as it is.
3. Choose **OAuth** as the authentication method. ChatGPT finds Hireko's sign-in by itself; you don't enter a client ID or secret.
4. ChatGPT opens Hireko's sign-in page. Enter your company's Hireko name, sign in with your recruiter account and confirm.
5. You're returned to ChatGPT with the connector ready.

## What the connector can do

See [listing.md](listing.md).

## Data handling

- Your password is entered only on Hireko's own sign-in page, never in ChatGPT.
- ChatGPT receives your Hireko sign-in token for your company. It expires on its own within about an hour, and ChatGPT renews it through Hireko's sign-in service. To stop access, disconnect the connector in ChatGPT.
- Only recruiters in your company can connect.
- Privacy policy: https://hireko.ai/privacy

## License

MIT. See [LICENSE](LICENSE).

## Try Hireko

In a host that supports this MCP connection, try either request after setup:

- `What can Hireko do?`
- `Draft a screening link for a Data Engineer in Hireko.`

Review the draft and explicitly approve it before the host creates the job and link. A server URL connects the tools. Skill availability depends on what your host and installation support.
