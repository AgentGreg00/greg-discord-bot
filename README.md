# Greg Discord Bot

Greg is a locally hosted Discord-controlled workstation agent running on a dedicated Windows 11 PC.

## Current commands

- `/greg status` - Check Greg's runtime status
- `/greg task hello` - Run a simple local Python execution test
- `/greg screenshot` - Capture Greg PC's desktop screenshot
- `/greg ask` - Ask Greg's local Ollama model

## Local setup

Install dependencies:

```bash
npm install

Create .env:

DISCORD_TOKEN=your_token_here
CLIENT_ID=your_application_id_here
GUILD_ID=your_server_id_here

Deploy Discord slash commands:

node deploy-command.js

Start Greg:

node index.js
Workspace

Greg expects this folder:

C:\AgentWorkspace

Important subfolders:

C:\AgentWorkspace\projects
C:\AgentWorkspace\logs
C:\AgentWorkspace\screenshots
Safety

Do not commit .env, tokens, secrets, logs, or screenshots.


Save it.

---

# Step 4 — Check Git status

In the VS Code terminal:

```powershell
cd C:\AgentWorkspace\projects\greg-discord-bot
git status