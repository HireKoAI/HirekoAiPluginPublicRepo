# Hireko for Hermes

Give Hermes a job title to start drafting a screening interview. You can also
find open jobs by skill and review candidate match scores from Hireko.

## Connect your account

You need a Hireko recruiter account and Node.js 20 or later. Use Hermes and
your browser on the same computer.

1. Install **Hireko** from the Hermes Marketplace or run `hermes plugins install hireko` in a terminal.
2. Ask Hermes, “Sign me in to Hireko.” If it asks for your company, use the name from your recruiter address. For example, enter `acme` if the address starts with `recruiter-acme`.
3. Finish signing in on your company’s Hireko page. Enter your password only in the browser. Return to Hermes and ask, “Which Hireko company am I signed in to?”

## Try it in a private chat

- “Draft a 30-minute screening interview for a remote Python developer.”
- “Show me our open jobs that require Python.”
- “Show me the candidate match scores for the second job on that list.”

**Before you approve**, check the hiring company, recruiter email, job details,
and interview dates. Approval creates a job and a screening link. Hireko prepares
the questions in the background. If the link is still pending, ask “Is my
screening link ready?” in the same conversation. You can share the link yourself
once it’s ready.

## If you get stuck

- If Hireko is installed but disabled, run `hermes plugins enable hireko`.
- If the tools don’t appear after sign-in, restart Hermes once.
- If your session expires, ask Hermes to sign you in again.
- To switch companies, ask Hermes to sign you out of Hireko first. Only one company can be active at a time.

## Privacy and data access

**Sign-in is shared across Hermes profiles by default.** Sign out before
another person uses the same computer account. Keep candidate details private.

- **On your computer.** Hermes starts a local Node.js helper. Browser sign-in and the optional settings page listen only on `127.0.0.1`. If the sign-in page returns tokens in a callback URL, the URL may remain in your browser history.
- **Account and data.** The helper reads sign-in settings from your company’s Hireko site and renews sessions through Amazon Cognito. It sends your company, access token, and request details to Hireko’s API through AWS API Gateway. Results can include candidate names, contact details, and assessment scores.
- **Storage.** Tokens stay in the macOS Keychain or in a private file (mode `0600`) under `~/.HirekoOpenPlugin/credentials/`. A configured `HIREKO_HOME` or `PLUGIN_DATA` changes the file location. The helper caches tool names and schemas locally. Diagnostic logs never contain tokens or passwords.

[Hireko privacy policy](https://hireko.ai/privacy)
