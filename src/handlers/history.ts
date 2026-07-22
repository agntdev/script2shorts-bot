import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import {
  registerMainMenuItem,
  inlineButton,
  inlineKeyboard,
} from "../toolkit/index.js";

registerMainMenuItem({ label: "📋 History", data: "history:show", order: 30 });

const composer = new Composer<Ctx>();

async function showHistory(ctx: Ctx) {
  const videos = ctx.session.videos ?? [];

  if (videos.length === 0) {
    await ctx.reply("No videos yet — tap 🎬 New Video to create your first one.", {
      reply_markup: inlineKeyboard([
        [inlineButton("⬅️ Back to menu", "menu:main")],
      ]),
    });
    return;
  }

  const recent = videos.slice(-10).reverse();
  const lines = recent.map(
    (v, i) => `${i + 1}. ${v.captionText.slice(0, 40)}${v.captionText.length > 40 ? "…" : ""}`,
  );

  await ctx.reply(`Your recent videos:\n\n${lines.join("\n")}`, {
    reply_markup: inlineKeyboard([
      [inlineButton("⬅️ Back to menu", "menu:main")],
    ]),
  });
}

composer.command("history", async (ctx) => {
  await showHistory(ctx);
});

composer.callbackQuery("history:show", async (ctx) => {
  await ctx.answerCallbackQuery();
  await showHistory(ctx);
});

export default composer;
