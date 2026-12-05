# NARA — AI-Powered Human Communication Platform

**Understand More. Connect Better.**  
*AI can suggest the words. You give them meaning.*

This project is a modular React + TypeScript + Node.js starter for the NARA product we designed together. The visual direction uses **Arctic Blue** (deep navy, arctic blue, and cyan accents), not green or purple. The app is bilingual (English / Bahasa Indonesia), uses Lucide icons throughout navigation, and includes an image-enabled continuous NARA AI chat powered by the Gemini API.

## What is included

- 9 main sections: Overview, My Journey, NARA AI, Empathy Lab, Scenario Explorer, Communication Library, My Progress, Community, and My Profile.
- Bilingual interface switching (EN / ID), including onboarding, dashboard, navigation, chat labels, and feature pages.
- NARA AI workspace with five modes, a continuing chat history, image attachment preview, and image input sent to Gemini as multimodal content.
- Server-side Gemini integration. The API key is never put in browser code.
- Six-step My Journey, hybrid guided / user-provided situation entry, and editable reflections.
- Overview dashboard, insight card, quick actions, scenario cards, learning library, progress overview, profile preferences, and saved response collection.
- Responsive desktop, tablet, and mobile layouts.
- Lucide icon set for clear, consistent navigation and feature controls.

## Run locally

Requirements: Node.js 20+ and npm.

1. Extract the ZIP and open the `NARA_Gemini_Starter` folder in VS Code or another code editor.
2. Install packages:

   ```bash
   npm install
   ```

3. Create your local environment file:

   ```bash
   cp .env.example .env
   ```

   On Windows, duplicate `.env.example` and rename the copy to `.env`.

4. Create a Gemini API key in Google AI Studio, then put it in `.env`:

   ```env
   GEMINI_API_KEY=your_actual_key_here
   GEMINI_MODEL=gemini-3.8-flash
   PORT=8787
   ```

5. Start the app:

   ```bash
   npm run dev
   ```

6. Open `http://localhost:5173`.

The Vite configuration already proxies `/api` requests to the local Node server on port 8787.

## Use this project in Google AI Studio

Google AI Studio Build mode supports importing projects from GitHub and building full-stack React / Node.js apps. Recommended workflow:

1. Create a private GitHub repository and push this project (do not commit `.env`).
2. In Google AI Studio, open **Build** mode, choose **Add files (+) → Import from GitHub**, and select the repository. Alternatively, start a new Build project and add the source files.
3. Use the prompt in `AI_STUDIO_PROMPT.md` to ask Gemini to inspect, preserve, and improve the project.
4. In the AI Studio **Secrets** panel, set `GEMINI_API_KEY`. Keep Gemini calls in server-side code.
5. Ask AI Studio to run the app, fix build/runtime errors, and verify each feature.

If you prefer not to use GitHub, extract the ZIP and use its source files as the project reference in a new AI Studio Build conversation. AI Studio's exact file-import controls can change; GitHub import is the documented route for importing an existing project.

## Important: Gemini subscription vs Gemini API

A Google AI / Gemini consumer subscription and Gemini Developer API billing are separate products. A paid Gemini chat subscription does **not** automatically provide unlimited Gemini API calls for your website. The Gemini API has a free tier for eligible models and quotas, with paid usage available separately. Check the current official pricing and rate limits before deployment:

- https://ai.google.dev/gemini-api/docs/pricing
- https://ai.google.dev/gemini-api/docs/rate-limits
- https://ai.google.dev/gemini-api/docs/aistudio-build-mode

For a low-cost prototype, start with a model that currently has free-tier access in your region, keep prompts concise, avoid unnecessary image uploads, and set usage limits / alerts where available. The model name in `.env` can be changed when model availability changes. Do not assume every Gemini model has a free tier.

## Security and privacy notes

- Never commit `.env`, publish an API key, or put `GEMINI_API_KEY` in a `VITE_` variable or client-side file.
- This starter sends the conversation and any attached image to Google's Gemini API for model processing. Do not upload private chats or identifying information without permission. Blur/remove names, phone numbers, addresses, school/work identifiers, and other personal details first.
- The sample server limits image attachments to 6 MB and accepts PNG, JPEG, and WEBP.
- The browser stores onboarding preferences and saved response snippets in local storage. This starter does not include production authentication, encrypted cloud storage, database-backed account sync, moderation infrastructure, or a complete retention/deletion workflow.
- Add rate limiting, abuse protection, authentication, server-side validation, and a proper privacy notice before making this public.
- AI responses are suggestions, not facts about another person's inner thoughts. The user decides what to send; NARA never sends messages automatically.

## Current implementation status

This is a **functional starter / prototype**, not a finished production service. Gemini text and image requests are wired through the Node server once an API key is configured. Some learning and community pages are polished previews; they are not yet backed by a CMS, user database, moderation system, or complete activity tracking. Authentication and permanent cloud persistence are intentionally not faked.
