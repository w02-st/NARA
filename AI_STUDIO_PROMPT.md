# Prompt to use in Google AI Studio Build mode

You are the senior full-stack engineer continuing the existing NARA project. Read the complete project before changing anything. Preserve its product identity and architecture unless a change is required to fix a real issue.

## Product identity
NARA is an **AI-Powered Human Communication Platform**. Tagline: **Understand More. Connect Better.** Philosophy: **AI can suggest the words. You give them meaning.** The target audience is general. The interface must be fully bilingual (English and Bahasa Indonesia), with interface language and AI response language as separate preferences.

## Visual direction
Use **Arctic Blue**: deep navy backgrounds, arctic blue and cyan highlights, cool light surfaces in light mode, restrained gradients, thin borders, sophisticated rounded cards, generous spacing, and subtle motion. Do not use green as the main brand color and do not use purple as the dominant palette. Keep all nine navigation items visually distinct with consistent, meaningful Lucide icons. Do not replace icons with emoji.

## Product architecture — preserve all nine main navigation items
1. Overview — balanced, interactive dashboard with personalized greeting, daily insight, quick actions, journey progress, recommendations, and recent activity.
2. My Journey — hybrid guided flow and user-submitted situations. Six stages: Situation, Understanding, AI Assistance, Humanize Response, The Response, Reflection.
3. NARA AI — one continuous conversation workspace with Guided Response, Ask NARA, Improve My Message, Understand a Situation, Communication Reflection, and Recent Conversations. It must accept text and image/screenshot uploads. Show attachment previews and allow removal/replacement before sending. Do not auto-send messages to other apps.
4. Empathy Lab — interactive empathy and active-listening practice, perspective-taking, response comparison, and assumption spotting.
5. Scenario Explorer — practical scenarios for friendship, family, academic, professional, and digital communication; allow the user to begin a journey from a scenario.
6. Communication Library — learning resources, short guides, mini-lessons, and practical examples.
7. My Progress — learning activity, completed journeys, saved reflections, and achievements without claiming to measure a person's empathy as an absolute score.
8. Community — future community preview with strong privacy, moderation, and safety requirements.
9. My Profile — preferred name, context, tone, goals, interface language, AI response language, and privacy preferences.

My Collection is a secondary saved-items drawer, not a tenth primary navigation item.

## NARA AI requirements
- Use Google Gemini through the official `@google/genai` JavaScript SDK.
- All Gemini API calls must happen on the server. Read `GEMINI_API_KEY` from server environment / AI Studio Secrets. Never expose the key in client-side code.
- Maintain a continuous conversation. New incoming messages or screenshots must continue the same conversation and use prior context. Implement context window management / rolling summaries as the project grows; do not promise literally unlimited model context.
- Image support: PNG, JPEG, WEBP; show preview, remove/replace, validate file type and size, send image bytes as multimodal input, and show a helpful error if the model cannot process it.
- Keep inline response alternatives and actions such as Copy, Edit, Use in draft, and Save. Do not send messages automatically.
- Ask adaptive follow-up questions only when essential context is missing. Allow the user to skip. Do not repeat questions.
- Separate known facts, possible interpretations, unknowns, perspectives, and helpful next steps. Never claim certainty about another person's private thoughts or intentions.
- Support the five AI modes with distinct behavior, not merely different labels.
- Use the selected AI response language (Indonesian, English, or follow interface language) independently from interface language.

## Quality requirements
1. Inspect all files and run the app. Fix TypeScript, dependency, routing, server, and responsive-layout errors before adding features.
2. Verify the language toggle across every screen and modal. No mixed Indonesian/English interface labels should remain after switching language, except product names and standard technical names.
3. Verify that the NARA AI image upload works end-to-end: select image, preview, remove/replace, send to server, process with Gemini, render response. Confirm API key is server-only.
4. Verify the chat can continue for multiple turns and image uploads within the same conversation.
5. Verify all nine tabs navigate correctly and have clear icons, empty states, responsive layouts, and meaningful interactions.
6. Do not invent backend functionality. If a page is a preview, label it honestly. Do not claim sign-in, database sync, community moderation, or cloud persistence exists until implemented and tested.
7. Add secure validation, reasonable rate limits, privacy-aware logging, and clear errors. Do not log API keys, full private chat content, or image data.
8. Keep the project readable and modular. Prefer reusable components, typed data, centralized localization dictionaries, and separate server/client responsibilities.
9. Do not use a paid Gemini model by default unless the user explicitly selects it. Document current model configuration and remind the user that API free-tier quotas and paid consumer subscriptions are separate.

Start by inspecting and running the current project. Report actual issues found, fix them, and then implement the next most valuable improvements. Do not replace the whole product with a minimal demo.
