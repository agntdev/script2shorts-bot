import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import {
  registerMainMenuItem,
  inlineButton,
  inlineKeyboard,
} from "../toolkit/index.js";

const TEMPLATES = [
  { id: 1, name: "Talking Head", desc: "Direct-to-camera presentation" },
  { id: 2, name: "Product Showcase", desc: "Highlight product features" },
  { id: 3, name: "Tutorial", desc: "Step-by-step walkthrough" },
  { id: 4, name: "Meme", desc: "Trending meme format" },
  { id: 5, name: "Quote Card", desc: "Inspirational quote overlay" },
  { id: 6, name: "Before/After", desc: "Transformation comparison" },
];

registerMainMenuItem({ label: "🎬 New Video", data: "video:new", order: 10 });

const composer = new Composer<Ctx>();

composer.callbackQuery("video:new", async (ctx) => {
  await ctx.answerCallbackQuery();
  ctx.session.step = "awaiting_script";
  ctx.session.script = undefined;
  ctx.session.templateId = undefined;
  ctx.session.targetLength = 30;
  await ctx.reply(
    "What's the script for your video?\n\n" +
      "Send your text — I'll fit it into a 15–60 second video. " +
      "Longer scripts get auto-trimmed to fit.",
    {
      reply_markup: inlineKeyboard([
        [inlineButton("⬅️ Back to menu", "menu:main")],
        [inlineButton("❌ Cancel", "video:cancel")],
      ]),
    },
  );
});

composer.callbackQuery("video:cancel", async (ctx) => {
  await ctx.answerCallbackQuery();
  ctx.session.step = "idle";
  ctx.session.script = undefined;
  ctx.session.templateId = undefined;
  await ctx.editMessageText("Cancelled. Tap a button on the menu to start something new.", {
    reply_markup: inlineKeyboard([
      [inlineButton("⬅️ Back to menu", "menu:main")],
    ]),
  });
});

composer.on("message:text", async (ctx, next) => {
  if (ctx.session.step !== "awaiting_script") return next();

  const script = ctx.message.text.trim();
  if (script.length < 10) {
    await ctx.reply("Script too short — at least 10 characters please. Try again or cancel.", {
      reply_markup: inlineKeyboard([
        [inlineButton("❌ Cancel", "video:cancel")],
      ]),
    });
    return;
  }

  const trimmed = script.length > 3000 ? script.slice(0, 3000) : script;
  ctx.session.script = trimmed;
  ctx.session.step = "selecting_template";

  const rows = TEMPLATES.map((t) => [
    inlineButton(`${t.name}`, `video:tmpl:${t.id}`),
  ]);
  rows.push([inlineButton("❌ Cancel", "video:cancel")]);

  await ctx.reply("Pick a template for your video:", {
    reply_markup: inlineKeyboard(rows),
  });
});

composer.callbackQuery(/^video:tmpl:(\d+)$/, async (ctx) => {
  await ctx.answerCallbackQuery();
  const id = Number(ctx.match[1]);
  const template = TEMPLATES.find((t) => t.id === id);
  if (!template) {
    await ctx.reply("Template not found. Pick one from the menu.");
    return;
  }

  ctx.session.templateId = id;
  ctx.session.step = "confirming";

  const scriptPreview =
    ctx.session.script!.length > 80
      ? ctx.session.script!.slice(0, 80) + "…"
      : ctx.session.script;

  await ctx.reply(
    `Ready to generate:\n\n` +
      `📝 Script: ${scriptPreview}\n` +
      `🎬 Template: ${template.name}\n` +
      `⏱ Length: ~${ctx.session.targetLength}s`,
    {
      reply_markup: inlineKeyboard([
        [inlineButton("🚀 Generate video", "video:confirm:yes")],
        [inlineButton("✏️ Change template", "video:tmpl:back")],
        [inlineButton("❌ Cancel", "video:cancel")],
      ]),
    },
  );
});

composer.callbackQuery("video:tmpl:back", async (ctx) => {
  await ctx.answerCallbackQuery();
  ctx.session.step = "selecting_template";
  const rows = TEMPLATES.map((t) => [
    inlineButton(`${t.name}`, `video:tmpl:${t.id}`),
  ]);
  rows.push([inlineButton("❌ Cancel", "video:cancel")]);
  await ctx.editMessageText("Pick a template for your video:", {
    reply_markup: inlineKeyboard(rows),
  });
});

composer.callbackQuery("video:confirm:yes", async (ctx) => {
  await ctx.answerCallbackQuery();
  if (ctx.session.step !== "confirming" || !ctx.session.script || !ctx.session.templateId) {
    await ctx.reply("Something went wrong. Tap /start to begin again.");
    return;
  }

  ctx.session.step = "idle";
  const projectId = Date.now();
  const videoId = projectId + 1;
  const template = TEMPLATES.find((t) => t.id === ctx.session.templateId)!;

  ctx.session.projects = ctx.session.projects ?? [];
  ctx.session.projects.push({
    id: projectId,
    script: ctx.session.script,
    templateId: ctx.session.templateId,
    targetLength: ctx.session.targetLength ?? 30,
    createdAt: new Date().toISOString(),
  });

  const captionSuggestion =
    ctx.session.script.length > 100
      ? ctx.session.script.slice(0, 100) + "…"
      : ctx.session.script;
  const hashtags = ["#shorts", "#video", "#content"];

  ctx.session.videos = ctx.session.videos ?? [];
  ctx.session.videos.push({
    id: videoId,
    projectId,
    captionText: captionSuggestion,
    hashtags,
    createdAt: new Date().toISOString(),
  });

  ctx.session.script = undefined;
  ctx.session.templateId = undefined;

  await ctx.editMessageText(
    `✅ Video generated!\n\n` +
      `🎬 Template: ${template.name}\n` +
      `📝 Caption: ${captionSuggestion}\n` +
      `#️⃣ Hashtags: ${hashtags.join(" ")}`,
    {
      reply_markup: inlineKeyboard([
        [inlineButton("⬅️ Back to menu", "menu:main")],
      ]),
    },
  );
});

export default composer;
