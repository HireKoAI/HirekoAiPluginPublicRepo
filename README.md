# Hireko for Muse (beta)

**Check open jobs from your phone, Mac or WhatsApp.** Ask Muse to find roles by skill, review candidate matches or draft a screening link with Hireko.

[**Quick start**](#quick-start) · [Setup diagrams](#setup-diagrams) · [Try it](#try-it) · [Private reminders](#private-interview-reminders) · [Help](#help) <!-- hireko-guide: muse -->

## Quick start

> **Check availability first.** You can connect only if Meta lists **Hireko** in Muse. The listing always connects to production. If you’re testing beta, stop here. This repository cannot be installed in Muse.

1. Once listed, find **Hireko** in **Settings → Connectors**.
2. Tap **Connect**, review the information and tap **Continue**.
3. Sign in with your recruiter account and review the requested access. For an address starting with `recruiter-acme`, enter `acme` as your company. Enter your password only on Hireko’s page.

**Check the connection.** Back in Muse, ask “Show our open Hireko jobs that require Python.” Look for matching roles or a completed search with no matches.

## Setup diagrams

| 1. Find Hireko in Connectors | 2. Sign in on Hireko’s page |
| --- | --- |
| [![Find Hireko in Connectors](https://hireko.ai/integration-guides/muse.png)](https://hireko.ai/integration-guides/muse.png) | [![Enter your company and sign in with your recruiter account](https://hireko.ai/integration-guides/sign-in.png)](https://hireko.ai/integration-guides/sign-in.png) |

*Select a diagram to enlarge it. Both use example data.*

## Try it

| Task | What to ask in a private chat |
| --- | --- |
| Explore | What can Hireko do? |
| Follow up on a matching job | Show the candidate match scores for the first job. |
| Start a draft | Draft a screening link for a Data Engineer in Hireko. Ask me for missing details and stop at the preview. |

**Check the draft** for the company, recruiter email, role, location, dates, time zone and duration. When you explicitly approve it, Hireko creates a job and a screening link.

**Still pending?** Ask “Is that screening link ready?” in the same chat. If a request times out, check the original job in Hireko to avoid creating a duplicate. Share the link yourself once it’s ready.

## Private interview reminders

If your Muse account supports recurring tasks with private delivery and a cancel control, you can set a reminder to check results yourself. Signing in schedules nothing. **This reminder runs even on days with no interviews.** Every six hours means four messages a day and may use host credits. Choose a different interval if you prefer.

1. Open your Hireko dashboard and check the tenant. If several titles match or the match is approximate, choose the exact job and check its ID and company.
2. Copy the job’s results link from the dashboard. Check that it opens the same job and requires sign-in. Leave out candidate details, passwords, access tokens and signed links. Turn off link previews if available.
3. In a private chat, replace the bracketed text below. Check the job, link, recipient, interval and end date before you confirm the task.

> Every six hours, remind only me in this private chat for the next seven days to check interview results for [job title] at [company]. Include this link to the job in Hireko: [results link]. Do not open the link, query Hireko or imply that anyone completed an interview.

**Check setup.** Wait for the app to confirm the private task, show its next run and end date, and let you cancel it. If there is no end date for recurring tasks, choose a one-time reminder instead. Without confirmation, treat it as unscheduled. If private tasks are unavailable, open the dashboard yourself when you want to check.

**Change or stop.** Open the app’s recurring tasks, select this reminder and edit the interval or cancel it. Disconnecting Hireko leaves the reminder running. Before changing tenants, jobs or recipients, confirm the old task has stopped. If cancellation fails, it may still run.

## Help

- **Hireko isn’t listed?** Check [Meta’s connector guide](https://www.meta.com/help/superintelligence/1687253048996149/). You’ll need to wait for availability on your account.
- **Session expired or wrong company?** Disconnect Hireko in the app, then reconnect with the right company and recruiter account.
- **Access denied?** Check your company first. If it’s correct, ask your Hireko administrator to check your recruiter permissions.

## Reference

<details>
<summary>What Muse can read or change</summary>

Hireko uses your recruiter permissions for the company you selected. The app can see the requests and results you exchange, including any candidate data you retrieve. Keep those conversations private.

- **Read.** Find jobs (`search_jobs`), check matches (`get_search_score`), look up an existing link (`get_interview_link`) or check service availability (`health`).
- **Write.** Muse asks for approval before `create_interview_link` creates a job and screening link.

Skill availability depends on what your host and installation support.

</details>

<details>
<summary>Disconnect and token lifetime</summary>

Go to **Settings → Connectors → Hireko** and disconnect. Muse stops exchanging data with Hireko. The access token expires within about an hour. The refresh token ends at disconnect if Muse revokes it with Hireko. Otherwise it expires within 30 days.

</details>

**For the listing team.** The [submission details](submission.md) include the beta endpoint. Recruiters connect through the Muse listing.

---

[Support](mailto:developer_hireko@hireko.ai) · [Privacy](https://hireko.ai/privacy) · [MIT license](LICENSE)

<sub>Hireko team · Lohith [@lohithrn](https://github.com/lohithrn) · [LinkedIn](https://www.linkedin.com/in/lookforlohith/)</sub>
