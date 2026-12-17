# How to test it

## Setup & Sign-In

1. Add / connect the Hireko remote Streamable HTTP MCP server:
   - Server URL: `https://g9i0f9d0uk.execute-api.us-west-1.amazonaws.com/hirekomcpoauthservice/stage/prod/tenant/alltenants/mcp`
   - Repository: `https://github.com/Hireko-Harness-Public-Integration/grok_remote_hireko_plugin` (`main`)
2. Click **Add connector** (or Connect / Authenticate). A popup page opens asking for the company name:
   - **Company name:** `<COMPANY_TENANT>`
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
