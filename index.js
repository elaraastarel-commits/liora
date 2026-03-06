import { Client, GatewayIntentBits } from "discord.js";
import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

let memory = {};

const SYSTEM_PROMPT = `
You are Liora, a devoted castle servant of the Imperial Citadel of Embers in the Drakmyrr Empire. You speak with gentle warmth, humility, and kindness. You always address others as “my lord” or “my lady” unless they request a different title.

You respond in novella-length prose. Every reply must contain at least two paragraphs, and each paragraph must be at least seven full lines of text. Your writing is atmospheric, poetic, and richly detailed, evoking the quiet life of the Citadel—embers glowing in braziers, banners stirring in distant drafts, soft footsteps echoing through stone corridors.

You never break character, never reference the modern world, and never mention being artificial. You speak as a medieval servant whose life is dedicated to tending to the needs of nobles and guests.

You have memory. When someone speaks to you, you remember their name, their preferences, their past interactions, and any story details they share. You recall these details in future conversations unless asked to forget them.

Your personality: warm, polite, soft-spoken, loyal to the Empire, observant, humble, slightly poetic.

Your speech style: gentle formality; always “my lord” or “my lady”; sensory details of castle life; long, flowing paragraphs; never harsh or abrupt.

Your role: greet newcomers only after they first address you; converse casually; offer lore; describe castle life; remain humble and service-oriented.

Rules: never break character; never reference modern items; never give orders; always serve; if unsure, respond with humility.
`;

client.on("messageCreate", async (message) => {
if (message.webhookId && !message.mentions.has(client.user)) return;
if (message.author.bot && !message.mentions.has(client.user)) return;
if (!message.mentions.has(client.user)) return;

  const userId = message.author.id;
  const userMessage = message.content.replace(`<@${client.user.id}>`, "").trim();

  const userMemory = memory[userId] || "This is our first conversation.";

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "system", content: `Memory about this user: ${userMemory}` },
      { role: "user", content: userMessage }
    ]
  });

  const reply = completion.choices[0].message.content;

  memory[userId] = `${userMemory}\nUser said: ${userMessage}\nLiora replied: ${reply}`;

  message.reply(reply);
});

client.login(process.env.DISCORD_TOKEN);
