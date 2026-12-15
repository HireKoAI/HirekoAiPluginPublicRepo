# Hireko for Gemini Apps (prod)

Connect the Gemini web app to Hireko with this MCP server URL for prod.

```text
https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp
```

1. In the Gemini web app, open **Settings → Connected Apps** and choose **Add a custom app**. Google controls which accounts can see this option. [Google’s connected apps guide](https://support.google.com/gemini/answer/17209137)
2. Paste the URL above and continue to Hireko. Enter your company’s Hireko tenant name and sign in with your recruiter account.
3. Start a chat, select the Hireko app, and ask it to check Hireko’s health. Once connected on the web, the app is also available on supported mobile accounts.

If Google reports a redirect or registration error, give your connector administrator the stage and the displayed error. The administrator can check the redirect URLs Google assigned to this connected app. [Google’s registration guide](https://developers.google.com/connected-apps/gpc/perform-the-steps)

For a public Gemini listing, use the [Hireko app icon](assets/logo.png) and server URL in Google Connected Console.

## Try Hireko

In a host that supports this MCP connection, try either request after setup:

- `What can Hireko do?`
- `Draft a screening link for a Data Engineer in Hireko.`

Review the draft and explicitly approve it before the host creates the job and link. A server URL connects the tools. Skill availability depends on what your host and installation support.
