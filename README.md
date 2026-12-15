# Hireko for Muse (connector, prod)

Hireko connects to Meta Muse as a hosted MCP service. When Hireko is available in Muse, connect it there and sign in on Hireko's own OAuth page. See the [connector summary and logo](submission.md) and [Meta's connector guide](https://platform.muse.ai/docs).

## What you need

- Your company's Hireko name (your **tenant**): the `{tenant}` part of `recruiter-{tenant}.hireko.ai`.
- A Hireko recruiter account in that company.
- Muse on your phone, Mac or WhatsApp.

## Connect Hireko

The Hireko connector Meta lists in Muse is Hireko's production service. It becomes available in Muse once Meta lists it; until then there is nothing to connect. Meta's steps: https://www.meta.com/help/artificial-intelligence/1687253048996149/

1. Ask Muse "Connect my Hireko", or go to **Settings**, then **Connectors**.
2. Tap **Connect** next to **Hireko** and read the information, then tap **Continue**.
3. Hireko's sign-in page opens. Enter your company's Hireko name, sign in with your recruiter account and confirm.
4. You're back in Muse with Hireko connected. Ask, for example, "Show our open Hireko jobs that need Python".

This branch's (prod) connector URL, the endpoint in [submission.md](submission.md):

```
https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp
```

## Disconnect

Go to **Settings**, then **Connectors**, and disconnect **Hireko**. Muse stops exchanging data with Hireko. The access token Muse holds expires within about an hour; the stored sign-in (refresh token) ends at disconnect only if Muse revokes it with Hireko, otherwise within 30 days.

## What the connector can do

| Tool | What it does | Kind |
|---|---|---|
| `search_jobs` | Finds jobs in your company's Hireko account by skills. | Read |
| `get_search_score` | Reads candidate match scores for a job. | Read |
| `get_interview_link` | Looks up an existing interview link. | Read |
| `health` | Checks that Hireko is reachable. | Read |
| `create_interview_link` | Creates a job and its AI screening interview link. | Write |

Muse asks for your approval before a write, as it does for every connector action that changes something.

## Data handling

- Your password is entered only on Hireko's own sign-in page, never in Muse.
- Muse receives a Hireko sign-in token for your company only; every call runs as you, inside your company.
- Only recruiters in your company can connect.
- Privacy policy: https://hireko.ai/privacy

## License

MIT. See [LICENSE](LICENSE).

## Try Hireko

In a host that supports this MCP connection, try either request after setup:

- `What can Hireko do?`
- `Draft a screening link for a Data Engineer in Hireko.`

Review the draft and explicitly approve it before the host creates the job and link. A server URL connects the tools. Skill availability depends on what your host and installation support.
