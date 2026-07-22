# Video Script-to-Shorts Bot — Bot specification

**Archetype:** content

**Voice:** concise and helpful — write every user-facing message, button label, error, and empty state in this voice.

A Telegram bot that converts user scripts into 15-60s social videos with automated visuals, captions, voiceover, and exportable MP4 files. Designed for creators and marketers who need quick video production from text scripts.

> This is the complete contract for the bot. Implement EVERY entry point, flow, feature, integration, and edge case below. The completeness review checks the bot against this document after each build pass.

## Primary audience

- small content creators
- social media managers
- non-technical marketers

## Success criteria

- Generate and deliver 15-60s MP4 video files with captions and thumbnails within 5 minutes of script submission
- Provide 6 pre-configured video templates for instant styling
- Maintain 90-day history of generated videos per user

## Entry points

Every feature must be reachable from the bot's command/button surface (button-first; only /start and /help are slash commands).

- **/start** (command, actor: user, command: /start) — Display welcome message with quick instructions and template list
- **New Video** (button, actor: user, callback: video:new) — Initiate video creation workflow with script input and options
  - inputs: script text, template selection, assets
  - outputs: progress messages, final MP4 file, caption suggestions
- **/history** (command, actor: user, command: /history) — Show last 10 generated videos with re-run/download options

## Flows

### Video Generation
_Trigger:_ video:new

1. Request script input
2. Select template
3. Upload assets
4. Confirm settings
5. Generate video
6. Deliver MP4 with caption

_Data touched:_ Project, Script, Template, Asset, Generated Video

### History Access
_Trigger:_ /history

1. Fetch user history
2. Display list with thumbnails
3. Handle re-run/download requests

_Data touched:_ Project, Generated Video

## Data entities

Durable data (must survive a restart) uses the toolkit's persistent store, never in-memory maps.

- **Project** _(retention: persistent)_ — Video generation request with all parameters
  - fields: script, template_id, assets, voice_language, target_length
- **Generated Video** _(retention: persistent)_ — Final output file with metadata
  - fields: mp4_file, thumbnail, caption_text, hashtags

## Integrations

- **Telegram** (required) — Bot API messaging and file delivery
- **Email** (optional) — Admin error notifications
Call external APIs against their real contract (correct endpoints, ids, params); credentials from env. Do not fake responses.

## Owner controls

- Manage template library
- Configure asset limits
- Adjust retention policies

## Notifications

- Processing status updates
- Completion with download options
- Error alerts with retry options

## Permissions & privacy

- User scripts stored for 90 days
- Asset files retained for active projects
- History limited to 50 items per user

## Edge cases

- Script exceeding target length auto-trimming
- Asset upload limits enforcement
- Template selection conflicts

## Required tests

- End-to-end video generation from script to MP4 delivery
- History list pagination with 50+ items
- Auto-caption generation with hashtag suggestions

## Assumptions

- 15-60s target length auto-fitting without user adjustment
- Default neural voiceover in script language
- 6 pre-seeded templates covering common formats
