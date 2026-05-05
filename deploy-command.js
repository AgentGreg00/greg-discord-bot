require("dotenv").config();

const { REST, Routes, SlashCommandBuilder } = require("discord.js");

const commands = [
  new SlashCommandBuilder()
    .setName("greg")
    .setDescription("Greg workstation commands")
    .addSubcommand((subcommand) =>
      subcommand
        .setName("status")
        .setDescription("Check whether Greg is online")
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("task")
        .setDescription("Run a simple Greg task")
        .addStringOption((option) =>
          option
            .setName("name")
            .setDescription("Task name")
            .setRequired(true)
            .addChoices({
              name: "hello",
              value: "hello",
            })
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("screenshot")
        .setDescription("Take a screenshot of Greg's desktop")
    )
    .addSubcommand((subcommand) =>
  subcommand
    .setName("ask")
    .setDescription("Ask Greg's local Ollama model")
    .addStringOption((option) =>
      option
        .setName("prompt")
        .setDescription("Prompt for the local model")
        .setRequired(true)
    )
)
    .toJSON(),

    
];

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

async function main() {
  try {
    console.log("Deploying slash commands...");

    await rest.put(
      Routes.applicationGuildCommands(
        process.env.CLIENT_ID,
        process.env.GUILD_ID
      ),
      { body: commands }
    );

    console.log("Slash commands deployed.");
  } catch (error) {
    console.error("Failed to deploy slash commands:");
    console.error(error);
  }
}

main();