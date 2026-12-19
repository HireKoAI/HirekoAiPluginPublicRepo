# Hireko for Gemini Apps (prod)

**Connect on the web, then take your job search to your phone.** Find open roles, review matches and draft screening links in Gemini. Mobile access depends on your Google account.

[**Quick start**](#quick-start) · [Setup diagrams](#setup-diagrams) · [Try it](#try-it) · [Help](#help) <!-- hireko-guide: gemini -->

## Quick start

Use the Gemini web app with an account that can add custom apps. Copy the full **prod** server URL.

```text
https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp
```

1. Open **Settings → Connected Apps**. Some accounts show **Connected Apps** under **Personal Intelligence**.
2. Under **Custom apps**, select **Add a custom app**, paste the URL and continue.
3. Sign in with your recruiter account and review the requested access. For an address starting with `recruiter-acme`, enter `acme` as your company. Enter your password only on Hireko’s page.

**Check the connection.** Select Hireko in a new chat and ask “Show our open Hireko jobs that require Python.” A list of jobs or a completed search with no matches confirms the connection.

## Setup diagrams

| 1. Add a custom app in Gemini | 2. Sign in on Hireko’s page |
| --- | --- |
| [![Add a custom app in Gemini](https://hireko.ai/integration-guides/gemini.png)](https://hireko.ai/integration-guides/gemini.png) | [![Enter your company and sign in with your recruiter account](https://hireko.ai/integration-guides/sign-in.png)](https://hireko.ai/integration-guides/sign-in.png) |

*Select a diagram to enlarge it. Both use example data.*

## Try it

| Task | What to ask in a private chat |
| --- | --- |
| Explore | What can Hireko do? |
| Follow up on a matching job | Which candidates have match scores for the first job? |
| Start a draft | Draft a screening link for a Data Engineer in Hireko. Ask me for missing details and stop at the preview. |

**Check the draft** for the company, recruiter email, role, location, dates, time zone and duration. When you explicitly approve it, Hireko creates a job and a screening link.

**Still pending?** Ask “Is that screening link ready?” in the same chat. If a request times out, check the original job in Hireko to avoid creating a duplicate. Share the link yourself once it’s ready.

## Help

- **No custom apps option?** Check [Google’s availability and setup instructions](https://support.google.com/gemini/answer/17209137) for your account.
- **Redirect or registration error?** Send your connector administrator the stage (prod) and the error message. Leave out sign-in codes and tokens.
- **Session expired or wrong company?** Disconnect Hireko in the app, then reconnect with the right company and recruiter account.
- **Access denied?** Check your company first. If it’s correct, ask your Hireko administrator to check your recruiter permissions.

## Reference

<details>
<summary>Administrators · Redirect errors and public listing</summary>

Check that the redirect URLs match the ones Google assigned to this connected app. For a public listing, use the [Hireko icon](assets/logo.png) and the server URL for the intended stage in Google Connected Console.

[Google’s registration guide](https://developers.google.com/connected-apps/gpc/perform-the-steps)

</details>

<details>
<summary>Permissions and data access</summary>

Hireko uses your recruiter permissions for the company you selected. The app can see the requests and results you exchange, including any candidate data you retrieve. Keep those conversations private. Skill availability depends on what your host and installation support.

</details>

---

[Support](mailto:developer_hireko@hireko.ai) · [Privacy](https://hireko.ai/privacy) · [MIT license](LICENSE)

<sub>Hireko team · Lohith [@lohithrn](https://github.com/lohithrn) · [LinkedIn](https://www.linkedin.com/in/lookforlohith/)</sub>
