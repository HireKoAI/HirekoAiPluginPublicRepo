# Hireko for Hermes

Bring Hireko recruiting into **Hermes Desktop and CLI**. Connect your Hireko account to create candidate screening interviews and review candidate match scores through conversation.

- Create interviews with the job details, duration, availability dates, location, and recruiter email you provide.
- Generate a job description from the job title and collected details.
- Get shareable candidate interview links and check when interview creation is complete.
- Review candidate search and match scores for a job.

## Account and data access

An authenticated Hireko account is required. The plugin sends tool arguments and your Hireko authentication token to Hireko's hosted recruiting services, including its AWS Lambda MCP endpoint and tenant recruiter dashboard. Browser sign-in opens a temporary callback server on `127.0.0.1`. Environment-based password sign-in sends the password to AWS Cognito.

Access and refresh tokens are stored locally in the credentials directory under `HIREKO_HOME` or `PLUGIN_DATA` when configured, otherwise under `~/.HirekoOpenPlugin` (or an existing legacy `~/.hireko` directory).

---

## Capabilities & Tools

| Tool | Description |
|---|---|
| `auth_status` | Check if you are currently signed in, active tenant, and deployment stage. |
| `login_browser` | Authenticate interactively via the recruiter device-login browser window. |
| `logout` | Sign out and clear stored session tokens. |
| `create_interview_link` | Initiate candidate interview creation. Starts an AWS Step Function and returns the `external_job_group_id`. |
| `get_interview_link` | Retrieve the completed candidate interview URL (`https://interview-test.<stage>.hireko.ai/anonymousInterviewSession/...`) using `external_job_group_id`. |
| `get_search_score` | Fetch candidate match scores for a given `job_id`. |
| `health` | Verify connectivity with Hireko's downstream recruiter services. |

---

## Interview Creation Workflow

Hireko uses an asynchronous AI Step Function to prepare questions (takes up to 150 seconds):

1. **Create & Poll:** Call `create_interview_link` with the job details (title, company, description, duration, dates). The tool polls for up to 150 seconds and returns the finished candidate URL directly once questions are generated:
   ```json
   {
     "status": "COMPLETED",
     "job_id": "job_1793294089408_9f1f3ef3-2f9d-415a-a5b4-966fa3d51098",
     "interview_link": "https://interview-test.beta.hireko.ai/anonymousInterviewSession/job_1793294089408_9f1f3ef3-2f9d-415a-a5b4-966fa3d51098?settings=eyJyZW5kZXJJRCI6ICJidWJibGUiLCAiaXNTY3JlZW5TaGFyZU1hbmRhdG9yeSI6IGZhbHNlfQ=="
   }
   ```
2. **Manual Retrieval (if needed):** If generation takes longer than 150s, the tool returns `status: "STARTED"` with `external_job_group_id`. Call `get_interview_link` with `external_job_group_id` to poll for completion:
   ```json
   {
     "status": "COMPLETED",
     "job_id": "job_1793294089408_9f1f3ef3-2f9d-415a-a5b4-966fa3d51098",
     "interview_link": "https://interview-test.beta.hireko.ai/anonymousInterviewSession/job_1793294089408_9f1f3ef3-2f9d-415a-a5b4-966fa3d51098?settings=eyJyZW5kZXJJRCI6ICJidWJibGUiLCAiaXNTY3JlZW5TaGFyZU1hbmRhdG9yeSI6IGZhbHNlfQ=="
   }
   ```

---

## Installation & Usage in Hermes

### Option 1: Local Testing in Hermes Desktop
On Windows, Hermes Desktop normally uses `%LOCALAPPDATA%\hermes`, or
`HERMES_HOME` when explicitly configured. Check the active Desktop profile before
copying; `%USERPROFILE%\.hermes` may be a separate, unused installation.

Quit Hermes Desktop, then copy the package contents into its plugin folder:
```powershell
$hirekoHermesHome = if ($env:HERMES_HOME) { $env:HERMES_HOME } else { Join-Path $env:LOCALAPPDATA 'hermes' }
$hirekoPluginDir = Join-Path $hirekoHermesHome 'plugins\hireko'
New-Item -ItemType Directory -Path $hirekoPluginDir -Force | Out-Null
Get-ChildItem -LiteralPath '.hermes-plugin' -Force | ForEach-Object {
  Copy-Item -LiteralPath $_.FullName -Destination $hirekoPluginDir -Recurse -Force
}
```

Restart Hermes Desktop and start a fresh login. An already-running Node process
keeps its loaded code even after the files are replaced. The browser only delivers
tokens to the local plugin at `127.0.0.1:8722`; it does not select or install the
plugin. In the chat prompt, use:
```text
/hireko
```
Or simply tell Hermes:
> *"Sign in to Hireko for tenant test"*  
> *"Create a 30-minute screening interview link for Senior Backend Engineer at Acme Corp"*

### Option 2: Install via Hermes CLI
```bash
hermes plugins install HireKoAI/HirekoAiPluginPublicRepo/.hermes-plugin --ref 9446491f431e19634c470f4244802cf2451150df
hermes plugins enable hireko
```

The package is published on the public repository's `hermes` branch. The command
above pins a release commit containing `.hermes-plugin`; an unpinned repository
install can select the default branch, where that directory may not exist.

### Desktop: "Plugin subdirectory '.hermes-plugin' does not exist"

Catalog installs use the catalog's exact `sha`, rather than a branch name. Moving
the code to `main` is not required. The catalog entry maintained in
`NousResearch/hermes-agent/plugin-catalog/hireko.yaml` must pin a public release
commit that contains `.hermes-plugin`. Updating this repository's copy of
`hireko.yaml` alone does not update the Hermes catalog.

If the catalog install fails, use **Install from Git** with repository
`https://github.com/HireKoAI/HirekoAiPluginPublicRepo`, subdirectory
`.hermes-plugin`, and **Pin to commit**
`9446491f431e19634c470f4244802cf2451150df`, or use the CLI command above.
If your Hermes version cannot install that pinned subdirectory, clone the
published branch and install the local directory:

```bash
git clone --branch hermes --single-branch https://github.com/HireKoAI/HirekoAiPluginPublicRepo.git HirekoAiPluginPublicRepo-hermes
hermes plugins install ./HirekoAiPluginPublicRepo-hermes/.hermes-plugin
hermes plugins enable hireko
```
