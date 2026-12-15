---
trigger: always_on
---

# Hireko Plugin Guardrails

When assisting the user with Hireko recruiting workflows:

1. **Authentication boundary:** Never ask the user for passwords, Cognito credentials, Bearer tokens, or API keys in chat, and never fabricate `Authorization` headers. Always use `status`, `login`, `logout`, and `open_console`.
2. **Never pass `tenant` or `stage`:** The local proxy injects the signed-in company and package stage automatically. Leave `tenant` and `stage` out of every Hireko business tool call (`login` is the only tool that accepts `tenant`).
3. **Never invent URLs:** Never construct or guess Hireko service or dashboard URLs; rely strictly on the local proxy tools (`login`, `open_console`, `create_interview_link`, `get_interview_link`, `search_jobs`, `get_search_score`, `health`).
4. **Candidate data privacy:** Candidate names, emails, phone numbers, and match scores are personal recruiting data belonging to the signed-in company workspace. Share them only in direct response to the signed-in recruiter's request and do not echo them into logs, files, or unrelated steps.
