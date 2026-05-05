require("dotenv").config();

const os = require("os");
const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");
const screenshot = require("screenshot-desktop");
const { Client, Events, GatewayIntentBits, AttachmentBuilder } = require("discord.js");
const axios = require("axios");

const WORKSPACE_PATH = "C:\\AgentWorkspace";
const PROJECTS_PATH = path.join(WORKSPACE_PATH, "projects");
const LOGS_PATH = path.join(WORKSPACE_PATH, "logs");
const SCREENSHOTS_PATH = path.join(WORKSPACE_PATH, "screenshots");

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.once(Events.ClientReady, () => {
  console.log(`Greg is online as ${client.user.tag}`);
});

function runPythonFile(filePath) {
  return new Promise((resolve) => {
    execFile("python", [filePath], { timeout: 15000 }, (error, stdout, stderr) => {
      resolve({
        error,
        stdout,
        stderr,
      });
    });
  });
}

function makeTimestampForFilename() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

async function askOllama(prompt) {
  try {
    const response = await axios.post(
      "http://127.0.0.1:11434/api/generate",
      {
        model: "qwen2.5-coder:7b",
        prompt,
        stream: false,
        options: {
          temperature: 0.2,
        },
      },
      {
        timeout: 180000,
      }
    );

    return {
      error: null,
      stdout: response.data.response || "",
      stderr: "",
    };
  } catch (error) {
    return {
      error,
      stdout: "",
      stderr: error.response ? JSON.stringify(error.response.data) : "",
    };
  }
}

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "greg") return;

  const subcommand = interaction.options.getSubcommand();

  if (subcommand === "status") {
    const workspaceExists = fs.existsSync(WORKSPACE_PATH);

    const statusMessage = [
      "**My status**",
      "",
      `I am online: yes`,
      `Host: ${os.hostname()}`,
      `Platform: ${os.platform()} ${os.release()}`,
      `Workspace: ${WORKSPACE_PATH}`,
      `Workspace exists: ${workspaceExists ? "yes" : "no"}`,
      `Node.js: ${process.version}`,
    ].join("\n");

    await interaction.reply(statusMessage);
    return;
  }

  if (subcommand === "task") {
    const taskName = interaction.options.getString("name");

    if (taskName !== "hello") {
      await interaction.reply("Unknown task.");
      return;
    }

    await interaction.reply("Got it. I'm running the hello-world task.");

    const taskFolder = path.join(PROJECTS_PATH, "discord-hello-world");
    const scriptPath = path.join(taskFolder, "main.py");
    const logPath = path.join(LOGS_PATH, "discord-hello-world-output.txt");

    fs.mkdirSync(taskFolder, { recursive: true });
    fs.mkdirSync(LOGS_PATH, { recursive: true });

    fs.writeFileSync(
      scriptPath,
      'print("Greg Discord local execution test passed.")\n',
      "utf8"
    );

    const result = await runPythonFile(scriptPath);

    const logContent = [
      `Task: hello`,
      `Timestamp: ${new Date().toISOString()}`,
      `Script: ${scriptPath}`,
      "",
      "STDOUT:",
      result.stdout || "(empty)",
      "",
      "STDERR:",
      result.stderr || "(empty)",
      "",
      "ERROR:",
      result.error ? result.error.message : "(none)",
    ].join("\n");

    fs.writeFileSync(logPath, logContent, "utf8");

    if (result.error) {
      await interaction.followUp([
        "**Task failed**",
        "",
        `Script: \`${scriptPath}\``,
        `Log: \`${logPath}\``,
        "",
        "```",
        result.error.message,
        "```",
      ].join("\n"));
      return;
    }

    await interaction.followUp([
      "**Task complete**",
      "",
      `Created: \`${scriptPath}\``,
      `Log saved: \`${logPath}\``,
      "",
      "Output:",
      "```",
      result.stdout.trim(),
      "```",
    ].join("\n"));
    return;
  }

  if (subcommand === "screenshot") {
    await interaction.reply("Got it. Taking a screenshot of my desktop.");

    try {
      fs.mkdirSync(SCREENSHOTS_PATH, { recursive: true });

      const filename = `greg-screenshot-${makeTimestampForFilename()}.png`;
      const screenshotPath = path.join(SCREENSHOTS_PATH, filename);

      await screenshot({ filename: screenshotPath });
      const attachment = new AttachmentBuilder(screenshotPath);

      await interaction.followUp({
        content: [
          "**Screenshot captured**",
          "",
          `Saved: \`${screenshotPath}\``,
        ].join("\n"),
        files: [attachment],
      });
    } catch (error) {
      await interaction.followUp([
        "**Screenshot failed**",
        "",
        "```",
        error.message,
        "```",
      ].join("\n"));
    }

    return;
  } else if (subcommand === "ask") {
    const prompt = interaction.options.getString("prompt") || "";

    await interaction.reply("Got it. I'm asking my local model.");

    const result = await askOllama(prompt);
    const output = result.stdout?.trim() || "(empty response)";
    const stderr = result.stderr?.trim();

    if (result.error) {
      await interaction.followUp([
        "**Local model failed**",
        "",
        "Error:",
        "```",
        result.error.message,
        "```",
        stderr ? ["", "Stderr:", "```", stderr, "```"].join("\n") : "",
      ].join("\n"));
      return;
    }

    const safeOutput = output.length > 1800 ? output.slice(0, 1800) + "\n\n[truncated]" : output;

    await interaction.followUp([
      "**Local model response**",
      "",
      "```",
      safeOutput,
      "```",
    ].join("\n"));

    return;
  }
});

client.login(process.env.DISCORD_TOKEN);