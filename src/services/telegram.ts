import { Bot } from "grammy";
import { parseMessage } from "../utils/parseMessage.js";
import { queryZeroClaw } from "./zeroclaw.js";

export function startTelegram() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");

  const bot = new Bot(token);

  bot.on("message:text", async (ctx) => {
    const rawText = ctx.message.text;
    const parsed = parseMessage(rawText);
    if (!parsed) return;

    const { provider, text } = parsed;

    await ctx.replyWithChatAction("typing");

    try {
      const reply = await queryZeroClaw(provider, text);
      await ctx.reply(reply, { parse_mode: "Markdown" });
    } catch (err) {
      console.error("AI error:", err);
      await ctx.reply("Sorry, an error occurred.");
    }
  });

  bot.catch((err) => console.error("Bot error:", err));

  bot.start();
  console.log("Telegram bot started!");
}
