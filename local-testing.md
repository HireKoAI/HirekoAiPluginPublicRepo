# How to test it

## Setup & Sign-In

1. Follow the [plugin installation guide](README.md) and check that **hireko-grok-remote** is installed in Grok Build. To test a separate hosted connection, use [Connect by URL](README.md#connect-by-url) in a separate profile.
2. Choose **Connect** on the **Cloud** row. Enter your company name on Hireko’s page.
3. After submitting the company name, it redirects to the Hireko login page. Sign in with:
   - **Email:** `<RECRUITER_EMAIL>`
   - **Password:** `<RECRUITER_PASSWORD>`

## Troubleshooting

- If an **HTTP ERROR 431** page occurs during the OAuth callback redirect (due to existing `grok.com` browser cookies), open an **Incognito / private browser window** and repeat steps 1–3 there.

## Test Prompts

1. Health check:
   `"Is Hireko reachable?"`
2. Job search:
   `"Show our open jobs that need Python and AWS."`
3. Interview link creation *(copy-paste prompt, then approve the draft preview when prompted)*:

   ```text
   Create an AI screening interview link with these details:
   Job title: AI Engineer
   Job description: Design, build, and deploy LLM-powered applications, agentic workflows, RAG pipelines, and model evaluation systems. Integrate APIs, vector stores, and orchestration services with strong observability, latency optimization, and guardrails for production reliability.
   Company name: GrokTest
   Location: Hyderabad
   Start & end dates: Dec 14, 2026 to Dec 28, 2026 IST
   Duration: 30 minutes
   Recruiter email: <RECRUITER_EMAIL>
   ```
4. Candidate match scores *(using a `job_id` returned above)*:
   `"Get candidate scores for job <JOB_ID>."`
