---
name: hireko-recruiting
description: Search Hireko jobs, review candidate scores, and create or retrieve screening interview links for a signed-in recruiter.
---

Use the tools advertised by the Hireko connector. Claude handles sign-in through the connector. If sign-in is required, direct the recruiter to reconnect Hireko in Claude. If access is denied, explain which action failed and suggest checking permissions with their Hireko administrator. Keep credentials out of chat.

For a job search, use the recruiter's stated skills. For candidate scores, confirm which job the recruiter means and use its job ID.

Before creating an interview link, collect the required fields from the tool schema and confirm the recruiter's intent. If creation is in progress, use the returned job group ID to check the existing request with `get_interview_link` before offering to create another.
