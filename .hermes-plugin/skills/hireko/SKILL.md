---
name: hireko
description: "Hireko recruiting platform: check authentication, sign in via browser, create candidate screening interview links, and retrieve candidate match scores."
argument-hint: "[stage] <tenant>"
user-invocable: true
disable-model-invocation: false
---

# Hireko recruiting workflows for Hermes

Use the tools exposed by the `hireko` MCP server (`auth_status`, `login_browser`, `logout`, `create_interview_link`, `get_interview_link`, `get_search_score`, `health`).

## 1. Authentication

Call `auth_status` first to check if an active session exists.

- **Browser sign-in:** When the user asks to sign in or if authentication is needed, call `login_browser({ tenant, stage })`. This opens the recruiter device login page in the default browser without asking for passwords in chat.
- **Headless sign-in (CI/Docker):** In headless environments, credentials can be set via `HIREKO_USERNAME` and `HIREKO_PASSWORD` in `mcp_servers.hireko.env` (never ask the user to type passwords into chat).
- **Sign out:** Call `logout({ tenant })` to end the session.

Only one tenant session is active at a time. Default stage is `beta` unless the user specifies `prod`.

## 2. Creating Candidate Interview Links

When the user asks to create a job or an interview link:

### ⚠️ STRICT RULES FOR INTERVIEW LINK CREATION:
- **Never Reuse Previous Interview Details**:
  - Every interview creation request is completely independent and fresh.
  - Do NOT reuse company name, location, duration, or dates from previous jobs or earlier chat messages.
  - Even if the user created another interview earlier in the session, treat this new request as completely separate and collect all details afresh.

- **Ask Strictly ONE Question at a Time!**:
  - Do NOT ask multiple questions in a single response.
  - Do NOT present a list or multi-field form.
  - Do NOT guess, assume, or auto-fill values without asking.
  - Always collect details **step-by-step, asking strictly ONE question per turn**:

1. **Job Title**:
   - If not provided in the user prompt, ask: *"What is the job title for this interview?"*
   - If the user already provided the title (e.g. "Javascript Developer"), immediately move to step 2.

2. **Duration (in minutes)**:
   - Ask ONLY: *"How long should the interview be? (e.g. 15, 30, or 45 minutes)"*
   - Wait for user response before asking the next question.

3. **Location**:
   - Ask ONLY: *"Where is this position located? (e.g. Remote, Seattle, WA, Bangalore)"*
   - Wait for user response before asking the next question.

4. **Company Name**:
   - Ask ONLY: *"What is the name of the hiring company?"*
   - Wait for user response before asking the next question.

5. **Start Date and Time**:
   - Ask when the interview should open, including timezone if unknown.
6. **End Date and Time**:
   - Ask when it should expire. Ensure it is after the start.
7. **Recruiter Email**:
   - Always ask: *"Which recruiter email address should I use for this job?"*
   - Wait for the user's answer before calling `create_interview_link`.
   - This question is mandatory for every new job, even when an email is available from authentication, profile, or previous jobs. Never silently reuse that email.
   - If the user already supplied an email for this job, ask them to confirm it instead. Pass only the supplied or confirmed email as `recruiter_email`.

### Important Automation Rules:
- Generate a professional job description from the job title and collected details, including role overview, responsibilities, relevant skills and interview expectations. Do not invent company benefits, salary or experience requirements.
- Show the description to the user and pass the full text in description for the recruiting backend and dashboard job.
- Never create from a title alone or use placeholder descriptions.
- Pass explicit dates and times with timezone; never silently default to today or seven days.
- Use information supplied for this job and ask only for missing fields, one at a time. Always perform the recruiter-email question or confirmation in step 7.
- **Do NOT combine steps**: Even if you know multiple fields are missing, ask for only the single next field.

Once all details are collected, call `create_interview_link`:
- `create_interview_link` triggers the AWS Step Function and automatically polls for up to 150 seconds for AI question generation to complete.
- When status is `"COMPLETED"`, present the candidate `interview_link` (e.g. `https://interview-test.beta.hireko.ai/anonymousInterviewSession/job_...`) and `job_id` prominently to the user.
- If the initial call returns `status: "STARTED"` or `"IN_PROGRESS"` after 150 seconds, inform the user that question generation is still in progress and call `get_interview_link({ external_job_group_id })` to continue polling for up to 150 seconds.

## 3. Candidate Search & Match Scores

When the user asks for candidate scores or job match relevance:
1. Call `get_search_score({ job_id, tenant, stage })`.
2. Format and summarize the candidate scoring breakdown clearly for the user.
