import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI, ThinkingLevel, Type, type Part } from '@google/genai';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
app.use(cors());
app.use(express.json({ limit: '12mb' }));

const port = Number(process.env.PORT || 3000);
const DEFAULT_MODEL = 'gemini-4-hydrogen';
const envModel = process.env.GEMINI_MODEL?.trim();
const model = envModel && envModel.startsWith('gemini-') ? envModel : DEFAULT_MODEL;

function getConfiguredApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (
    !key ||
    key === 'MY_GEMINI_API_KEY' ||
    key === 'GEMINI_API_KEY' ||
    key === 'put_your_google_ai_studio_api_key_here'
  ) {
    return null;
  }
  return key;
}

function createAiClient(apiKey: string) {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

function isRetryableGeminiError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return (
    message.includes('429') ||
    message.includes('RESOURCE_EXHAUSTED') ||
    message.includes('503') ||
    message.includes('UNAVAILABLE') ||
    message.includes('fetch failed') ||
    message.includes('ECONNRESET') ||
    message.includes('ETIMEDOUT')
  );
}

async function generateWithRetry(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['models']['generateContent']>[0]
) {
  let lastError: unknown;
  const delays = [900, 1800];
  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (error) {
      lastError = error;
      const message = error instanceof Error ? error.message : String(error);
      const isQuota = message.includes('429') || message.includes('RESOURCE_EXHAUSTED');

      if (isQuota && params.model === 'gemini-4-hydrogen') {
        try {
          const fallbackConfig = params.config ? { ...params.config } : undefined;
          if (fallbackConfig && 'thinkingConfig' in fallbackConfig) {
            delete fallbackConfig.thinkingConfig;
          }
          return await ai.models.generateContent({
            ...params,
            model: 'gemini-3.1-flash-lite',
            config: fallbackConfig
          });
        } catch (fallbackError) {
          lastError = fallbackError;
        }
      }

      if (attempt === delays.length || !isRetryableGeminiError(error)) {
        throw lastError;
      }
      await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
    }
  }
  throw lastError;
}

function handleGeminiError(error: unknown, res: express.Response) {
  const message = error instanceof Error ? error.message : String(error);
  console.error('Gemini request failed:', message);

  if (
    message.includes('API_KEY_INVALID') ||
    message.includes('API key not valid') ||
    message.includes('PERMISSION_DENIED')
  ) {
    return res.status(401).json({
      error:
        'Your Gemini API key was rejected as invalid. Please check or select a valid API key in Settings > Secrets.'
    });
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    const retryMatch = message.match(/retry in\s+([\d.]+s)/i);
    const retryHint = retryMatch ? ` (coba lagi dalam ${retryMatch[1]})` : '';
    return res.status(429).json({
      error: `Kuota / batas permintaan Gemini tercapai (429)${retryHint}. Tunggu sebentar atau periksa kuota & billing API key di Settings > Secrets.`
    });
  }
  if (message.includes('NOT_FOUND') || message.includes('404')) {
    return res.status(502).json({
      error: `Configured Gemini model (${model}) is unavailable. Please verify model configuration.`
    });
  }

  return res.status(500).json({
    error: 'NARA could not reach Gemini right now. Please check your API key in Settings > Secrets and try again.'
  });
}

const systemInstruction = `You are NARA, an AI-powered human communication companion. Your purpose is to help people understand situations, communicate with empathy, and express themselves authentically. Be warm, calm, practical, non-judgmental, and honest about uncertainty. Do not diagnose people or claim to know another person's hidden intentions or emotions. Separate observed facts from interpretations. Offer several natural response options when useful, explain tone differences briefly, and preserve the user's voice. Never send messages on the user's behalf. Encourage respectful boundaries and real-world trusted support when appropriate. Do not ask for identifying details; remind users to remove names, addresses, phone numbers, school identifiers, and other private information from screenshots. If an image is attached, describe only relevant visible conversation content and acknowledge OCR/visual uncertainty. Respond in the language requested by the user. Avoid overlong answers. When explicitly asked to evaluate practice drafts in Empathy Lab or Personalize Response, provide constructive 0-100 Empathy and Human scores with clear, supportive reasoning; avoid assigning arbitrary scores in open counseling chat.

Mode behavior:
- Guided Response: do NOT jump straight to a final reply draft when relationship, communication goal, or desired tone are unclear. Clarify those one by one first, then offer tailored response frameworks that the user can pick and personalize in their own voice.
- Ask NARA: answer the user's open question directly and conversationally; do not force a questionnaire.
- Improve My Message: preserve meaning and voice, then show a revised draft and briefly explain key improvements. If the original already works, say so.
- Understand a Situation: structure the answer as What We Know, Possible Interpretations, What We Do Not Know, Different Perspectives, and What Could Help Next.
- Communication Reflection: help reflect on intent, listening, what went well, what could be clarified, and what was learned.`;

app.get('/api/health', (_req, res) =>
  res.json({
    ok: true,
    provider: 'Google Gemini',
    model,
    configured: Boolean(getConfiguredApiKey())
  })
);

app.post('/api/chat', async (req, res) => {
  try {
    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      return res.status(503).json({
        error:
          'Gemini API key is not configured or is still set to a placeholder. Please set a valid GEMINI_API_KEY in Settings > Secrets.'
      });
    }
    const { messages, language = 'en', mode = 'ask', context } = req.body as {
      messages?: Array<{
        role: 'user' | 'model';
        text?: string;
        image?: { mimeType: string; data: string };
      }>;
      language?: string;
      mode?: string;
      context?: {
        relationship?: string;
        goal?: string;
        tone?: string;
      };
    };
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Please provide a conversation message.' });
    }
    const history = messages
      .slice(-24)
      .map((m): { role: 'user' | 'model'; parts: Part[] } => {
        const parts: Part[] = [];
        if (m.text?.trim()) parts.push({ text: m.text.trim() });
        if (m.image?.data && m.image?.mimeType) {
          parts.push({ inlineData: { mimeType: m.image.mimeType, data: m.image.data } });
        }
        return { role: m.role, parts };
      })
      .filter((m) => m.parts.length);

    const last = history[history.length - 1];
    if (!last || last.role !== 'user') {
      return res.status(400).json({ error: 'The last conversation item must be a user message.' });
    }

    const contextLines = context
      ? `\nSelected conversation context — Relationship: ${context.relationship || 'Not specified'}, Goal: ${context.goal || 'Not specified'}, Preferred tone: ${context.tone || 'Not specified'}.`
      : '';

    const ai = createAiClient(apiKey);
    const response = await generateWithRetry(ai, {
      model,
      contents: history,
      config: {
        systemInstruction: `${systemInstruction}\nKeep answers concise, warm, and well-structured (around 150-300 words unless more detail is needed).\nInterface/response language preference: ${language}. Current NARA mode: ${mode}.${contextLines}`,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
      }
    });
    res.json({
      text: response.text || 'I could not create a response this time. Please try again.',
      model
    });
  } catch (error) {
    handleGeminiError(error, res);
  }
});

app.post('/api/journey-assist', async (req, res) => {
  try {
    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      return res.status(503).json({
        error:
          'Gemini API key is not configured. Please set a valid GEMINI_API_KEY in Settings > Secrets to generate AI assistance.'
      });
    }

    const {
      situation = '',
      facts = '',
      perspectives = '',
      relationship = '',
      goal = '',
      tone = '',
      assistMode = 'explore',
      language = 'English'
    } = req.body as Record<string, string>;

    if (!situation.trim()) {
      return res.status(400).json({ error: 'Please describe the situation first.' });
    }

    const isReview = assistMode === 'review' && (facts.trim().length > 0 || perspectives.trim().length > 0);

    const ai = createAiClient(apiKey);
    const response = await generateWithRetry(ai, {
      model,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Help the user in NARA My Journey (Step 2: Understanding / Pemahaman, which also prepares tailored frameworks for Step 3: Response).
Mode: ${isReview ? 'REVIEW & ENHANCE user-written understanding' : 'EXPLORE facts, needs, and perspectives from scratch'}.
Response language: ${language}.
Relationship: ${relationship || 'Not specified'}
Goal: ${goal || 'Communicate thoughtfully'}
Preferred tone: ${tone || 'Warm & Empathetic'}
Situation: ${situation.trim()}
User's written Facts: ${facts.trim() || '(empty)'}
User's written Needs & Perspectives: ${perspectives.trim() || '(empty)'}

Return JSON with:
1. perspectiveSummary: calm 2-3 sentence overview separating what is observable from possible interpretations.
2. reviewFeedback: ${
                isReview
                  ? 'Constructive feedback on the user’s written Facts & Needs/Perspectives—what is already accurate, any hidden assumption spotted, and what to add.'
                  : 'Brief helpful note on how exploring facts, needs, and perspectives prepares a calmer reply.'
              }
3. suggestedFacts: clean, observable facts (no mind-reading) that can populate or enrich the Facts field.
4. suggestedPerspectives: likely unmet needs (both yours and theirs) and plausible non-judgmental perspectives that can populate or enrich the Needs & Perspectives field.
5. options: 3 natural reply framework drafts with distinct tones (tone, whenItFits, draft) tailored to this situation so they are ready in the Response step.`
            }
          ]
        }
      ],
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: [
            'perspectiveSummary',
            'reviewFeedback',
            'suggestedFacts',
            'suggestedPerspectives',
            'options'
          ],
          properties: {
            perspectiveSummary: { type: Type.STRING },
            reviewFeedback: { type: Type.STRING },
            suggestedFacts: { type: Type.STRING },
            suggestedPerspectives: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ['tone', 'whenItFits', 'draft'],
                properties: {
                  tone: { type: Type.STRING },
                  whenItFits: { type: Type.STRING },
                  draft: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error) {
    handleGeminiError(error, res);
  }
});

app.post('/api/scenario-feedback', async (req, res) => {
  try {
    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      return res.status(503).json({
        error:
          'Gemini API key is not configured. Please set a valid GEMINI_API_KEY in Settings > Secrets for live AI feedback.'
      });
    }

    const {
      scenarioTitle = '',
      scenarioContext = '',
      partnerMessage = '',
      userReply = '',
      language = 'English'
    } = req.body as Record<string, string>;

    if (!userReply.trim()) {
      return res.status(400).json({ error: 'Please enter a reply to analyze.' });
    }

    const ai = createAiClient(apiKey);
    const response = await generateWithRetry(ai, {
      model,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Analyze a user's practice reply in NARA Scenario Explorer.
Response language: ${language}.
Scenario: ${scenarioTitle}
Context: ${scenarioContext}
Other person's message: "${partnerMessage}"
User's practice reply: "${userReply.trim()}"

Return JSON with:
1. partnerReaction: realistic, natural chat reply from the other person (1-2 sentences).
2. toneLabel: short label describing the user's reply style (e.g., "Warm & Clear", "Direct", "Over-apologetic", "Defensive").
3. analysis: concise analysis of how this reply lands, what works well, and what assumption or boundary to watch.
4. alternatives: 2 alternative ways to phrase the reply (label, text). Never assign a numerical empathy score.`
            }
          ]
        }
      ],
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['partnerReaction', 'toneLabel', 'analysis', 'alternatives'],
          properties: {
            partnerReaction: { type: Type.STRING },
            toneLabel: { type: Type.STRING },
            analysis: { type: Type.STRING },
            alternatives: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ['label', 'text'],
                properties: {
                  label: { type: Type.STRING },
                  text: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error) {
    handleGeminiError(error, res);
  }
});

app.post('/api/evaluate-response', async (req, res) => {
  try {
    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      return res.status(503).json({
        error:
          'Gemini API key is not configured. Please set a valid GEMINI_API_KEY in Settings > Secrets to evaluate scores.'
      });
    }

    const {
      draft = '',
      situation = '',
      relationship = '',
      goal = '',
      language = 'English'
    } = req.body as Record<string, string>;

    if (!draft.trim()) {
      return res.status(400).json({ error: 'Please enter a response draft to evaluate.' });
    }

    const ai = createAiClient(apiKey);
    const response = await generateWithRetry(ai, {
      model,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Evaluate this human communication draft and return constructive scores.
Response language: ${language}.
Situation: ${situation || 'General interpersonal conversation'}
Relationship: ${relationship || 'Not specified'}
Goal: ${goal || 'Communicate warmly and clearly'}
User draft: "${draft.trim()}"

Return JSON with:
1. empathyScore: integer 0-100 measuring warmth, validation, curiosity, and respect for feelings/boundaries.
2. humanScore: integer 0-100 measuring how natural, authentic, conversational, and non-robotic the phrasing sounds.
3. toneLabel: concise 2-4 word label describing the tone.
4. strengths: 1-2 short sentences highlighting what already works well.
5. improvementTip: 1-2 short actionable sentences on how to make it feel warmer or more natural.
6. refinedDraft: an improved natural rewrite that preserves the user's authentic voice.`
            }
          ]
        }
      ],
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['empathyScore', 'humanScore', 'toneLabel', 'strengths', 'improvementTip', 'refinedDraft'],
          properties: {
            empathyScore: { type: Type.INTEGER },
            humanScore: { type: Type.INTEGER },
            toneLabel: { type: Type.STRING },
            strengths: { type: Type.STRING },
            improvementTip: { type: Type.STRING },
            refinedDraft: { type: Type.STRING }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({
      empathyScore: Math.max(0, Math.min(100, Number(parsed.empathyScore) || 0)),
      humanScore: Math.max(0, Math.min(100, Number(parsed.humanScore) || 0)),
      toneLabel: parsed.toneLabel || '',
      strengths: parsed.strengths || '',
      improvementTip: parsed.improvementTip || '',
      refinedDraft: parsed.refinedDraft || ''
    });
  } catch (error) {
    handleGeminiError(error, res);
  }
});

app.post('/api/empathy-practice', async (req, res) => {
  try {
    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      return res.status(503).json({
        error:
          'Gemini API key is not configured. Please set a valid GEMINI_API_KEY in Settings > Secrets to generate new cases.'
      });
    }

    const {
      labType = 'choose-response',
      language = 'English',
      seenPrompts = []
    } = req.body as {
      labType?: 'choose-response' | 'beyond-words' | 'active-listening' | 'spot-assumptions';
      language?: string;
      seenPrompts?: string[];
    };

    const avoidNote =
      Array.isArray(seenPrompts) && seenPrompts.length
        ? `Do NOT repeat or closely resemble these previous cases: ${seenPrompts.slice(-8).join(' | ')}`
        : '';

    const ai = createAiClient(apiKey);
    const response = await generateWithRetry(ai, {
      model,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Create ONE fresh, realistic everyday communication practice case for NARA Empathy Lab.
Lab type: ${labType}
Response language: ${language}.
${avoidNote}

Rules per labType:
- choose-response: A relatable interpersonal situation with an incoming quote/message and 3 response options (mix of low, medium, and high empathy/human warmth). Each option needs id, label, text, empathyScore (0-100), humanScore (0-100), feedback, isBest (boolean, true on only 1).
- beyond-words: A subtle or emotionally layered quote someone says and 3 possible unspoken needs/feelings behind it. Each option has id, label, text, empathyScore (0-100), humanScore (0-100), feedback, isBest (boolean, true for the most grounded, non-assumptive interpretation).
- active-listening: Someone sharing a stressful or tricky situation, plus 3 sample listening responses (one dismissive/fixing-too-fast, one overly formal/robotic, one truly reflective + open question). Include id, label, text, empathyScore, humanScore, feedback, isBest.
- spot-assumptions: A short situation plus 4 short statements in options[] where each item has id, label ("Statement 1", etc.), text (the statement), category (MUST be exact lowercase "fact", "assumption", or "unknown"), empathyScore (90), humanScore (90), feedback (why it belongs to that category). For non-spot-assumptions labTypes, set category to "choice".

Always return JSON with:
- title (short scenario title)
- context (1-2 sentences setting the scene)
- quote (what the other person says)
- partnerName (first name)
- options (array of 3 items, or 4 items for spot-assumptions)`
            }
          ]
        }
      ],
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['title', 'context', 'quote', 'partnerName', 'options'],
          properties: {
            title: { type: Type.STRING },
            context: { type: Type.STRING },
            quote: { type: Type.STRING },
            partnerName: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ['id', 'label', 'text', 'empathyScore', 'humanScore', 'feedback', 'category'],
                properties: {
                  id: { type: Type.STRING },
                  label: { type: Type.STRING },
                  text: { type: Type.STRING },
                  empathyScore: { type: Type.INTEGER },
                  humanScore: { type: Type.INTEGER },
                  feedback: { type: Type.STRING },
                  isBest: { type: Type.BOOLEAN },
                  category: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error) {
    handleGeminiError(error, res);
  }
});

app.post('/api/nara-frameworks', async (req, res) => {
  try {
    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      return res.status(503).json({
        error:
          'Gemini API key is not configured. Please set a valid GEMINI_API_KEY in Settings > Secrets to generate tailored frameworks.'
      });
    }

    const {
      situation = '',
      relationship = '',
      goal = '',
      tone = '',
      language = 'English'
    } = req.body as Record<string, string>;

    if (!situation.trim()) {
      return res.status(400).json({ error: 'Please share the situation first.' });
    }

    const ai = createAiClient(apiKey);
    const response = await generateWithRetry(ai, {
      model,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Recommend 3 distinct communication response frameworks for NARA Ask NARA Guided Flow.
Response language: ${language}.
Situation: ${situation.trim()}
Relationship with the other person: ${relationship || 'Not specified'}
Communication goal: ${goal || 'Communicate thoughtfully'}
Preferred tone: ${tone || 'Warm & Natural'}

Rules:
- Do NOT write generic robotic templates. Give the user 3 clear, practical frameworks they can choose from and edit inline.
- Each framework MUST include:
  - id: short slug (e.g. "validate-open", "fact-need", "warm-boundary")
  - name: concise framework name
  - pattern: short formula showing the structure (e.g. "[Acknowledge feeling] + [State observation] + [Open question]")
  - whenItFits: 1 concise sentence on when this approach works best
  - starterDraft: natural editable starting message written in the requested language matching the relationship, goal, and tone.
- Also include summary: 1-2 warm sentences briefly explaining why these frameworks fit the chosen relationship, goal, and tone.`
            }
          ]
        }
      ],
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['summary', 'frameworks'],
          properties: {
            summary: { type: Type.STRING },
            frameworks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ['id', 'name', 'pattern', 'whenItFits', 'starterDraft'],
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  pattern: { type: Type.STRING },
                  whenItFits: { type: Type.STRING },
                  starterDraft: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({
      summary: parsed.summary || '',
      frameworks: Array.isArray(parsed.frameworks) ? parsed.frameworks : []
    });
  } catch (error) {
    handleGeminiError(error, res);
  }
});

app.post('/api/nara-curhat-understand', async (req, res) => {
  try {
    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      return res.status(503).json({
        error:
          'Gemini API key is not configured. Please set a valid GEMINI_API_KEY in Settings > Secrets.'
      });
    }

    const {
      receivedMessage = '',
      extraStory = '',
      image,
      language = 'Indonesian',
      round = 1,
      previousTurns = [],
      knownContext = {}
    } = req.body as {
      receivedMessage?: string;
      extraStory?: string;
      image?: { mimeType: string; data: string };
      language?: string;
      round?: number;
      previousTurns?: Array<{ partner: string; user: string }>;
      knownContext?: { relationship?: string; textingStyle?: string };
    };

    if (!receivedMessage.trim() && !image?.data) {
      return res.status(400).json({ error: 'Please share the message or screenshot you received first.' });
    }

    const historyText =
      Array.isArray(previousTurns) && previousTurns.length > 0
        ? `\nPrevious conversation rounds:\n${previousTurns
            .slice(-4)
            .map((t, idx) => `Round ${idx + 1} - Sender: "${t.partner}" | User replied: "${t.user}"`)
            .join('\n')}`
        : '';

    const knownText =
      round > 1
        ? `\nAlready known from earlier round:\n- Relationship: ${knownContext?.relationship || 'Not specified'}\n- User's normal texting style: ${knownContext?.textingStyle || 'Not specified'}`
        : '';

    const promptText = `You are NARA helping the user understand a chat/curhat message they received BEFORE writing any reply.
Response language: ${language}.
Round number: ${round}.${historyText}${knownText}
User's optional extra story/context: ${extraStory.trim() || '(none yet)'}
Received chat/curhat message from the other person:
"${receivedMessage.trim() || '(see attached screenshot)'}"

Tasks (CRITICAL):
1. Do NOT give reply drafts yet. First analyze and show clear understanding of the received chat:
   - observedFacts: 2-3 very short, easy-to-scan bullet points of what the sender literally wrote/expressed (no mind-reading).
   - emotionalRead: 1-2 warm, concise sentences about what the sender might be feeling or needing (use tentative language like "Kemungkinan..." / "It sounds like...").
   - isClearEnough: set false if the chat is very vague, short, uses unclear references (e.g. "masalah kemarin", "dia lagi gitu"), or lacks key context so you genuinely need clarification; otherwise true.
   - clarifyingQuestion: if isClearEnough is false (or if one quick detail would really help avoid misreading), write 1 short friendly question asking the user to clarify what you didn't quite catch. If crystal clear, return "".
   - clarifyingHints: 2-3 short quick-pick answers to clarifyingQuestion (or [] if clarifyingQuestion is empty).
2. Prepare choice-based questions to ask the user ONE BY ONE next (strictly concise, easy to tap, zero reading fatigue):
   - ${
     round === 1
       ? `Return 4 to 6 important questions (STRICTLY MAX 7 total).
   - Question 1 MUST have category="relationship": ask their relationship (options from baru kenal/sekadar teman, teman biasa, teman dekat, gebetan/pasangan, rekan kerja/kuliah, keluarga).
   - Question 2 MUST have category="style": ask how the user normally texts/replies to this person (spectrum from kaku/formal, sopan berjarak, santai natural, to akrab/slang/bercanda).
   - Question 3 MUST have category="intent": ask how the user wants to respond right now (options like kepo ingin tanya lebih lanjut, bingung harus jawab apa, bingung merangkai kata-katanya, ingin mendengarkan & menenangkan, ingin jaga jarak/batas halus).
   - Questions 4-6 (category="context", max 3 extra): ONLY ask genuinely crucial questions tailored to this specific curhat (e.g., whether sender seems to want just a listener vs input, energy/time limit of the user, or sensitive angle to avoid).`
       : `Since this is follow-up Round ${round} and relationship/style are already known, return only 1 to 3 concise follow-up questions (category="intent" or "context") about how the user wants to steer this next reply.`
   }
   - Every question must have 4-5 short options (id, label <= 6 words, hint <= 8 words). Keep everything light, human, and effortless to read.`;

    const parts: Part[] = [{ text: promptText }];
    if (image?.data && image?.mimeType) {
      parts.unshift({ inlineData: { mimeType: image.mimeType, data: image.data } });
    }

    const ai = createAiClient(apiKey);
    const response = await generateWithRetry(ai, {
      model,
      contents: [{ role: 'user', parts }],
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: [
            'observedFacts',
            'emotionalRead',
            'isClearEnough',
            'clarifyingQuestion',
            'clarifyingHints',
            'questions'
          ],
          properties: {
            observedFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
            emotionalRead: { type: Type.STRING },
            isClearEnough: { type: Type.BOOLEAN },
            clarifyingQuestion: { type: Type.STRING },
            clarifyingHints: { type: Type.ARRAY, items: { type: Type.STRING } },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ['id', 'category', 'question', 'helper', 'options'],
                properties: {
                  id: { type: Type.STRING },
                  category: { type: Type.STRING },
                  question: { type: Type.STRING },
                  helper: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      required: ['id', 'label', 'hint'],
                      properties: {
                        id: { type: Type.STRING },
                        label: { type: Type.STRING },
                        hint: { type: Type.STRING }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error) {
    handleGeminiError(error, res);
  }
});

app.post('/api/nara-curhat-frameworks', async (req, res) => {
  try {
    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      return res.status(503).json({
        error:
          'Gemini API key is not configured. Please set a valid GEMINI_API_KEY in Settings > Secrets.'
      });
    }

    const {
      receivedMessage = '',
      extraStory = '',
      answers = [],
      previousTurns = [],
      language = 'Indonesian'
    } = req.body as {
      receivedMessage?: string;
      extraStory?: string;
      answers?: Array<{ questionId?: string; category?: string; question: string; answer: string }>;
      previousTurns?: Array<{ partner: string; user: string }>;
      language?: string;
    };

    if (!receivedMessage.trim()) {
      return res.status(400).json({ error: 'Received message is required.' });
    }

    const answersBlock = Array.isArray(answers)
      ? answers.map((a, i) => `${i + 1}. ${a.question} -> ${a.answer}`).join('\n')
      : '';

    const historyText =
      Array.isArray(previousTurns) && previousTurns.length > 0
        ? `\nEarlier conversation turns:\n${previousTurns
            .slice(-4)
            .map((t, idx) => `Round ${idx + 1} - Sender: "${t.partner}" | User sent: "${t.user}"`)
            .join('\n')}`
        : '';

    const ai = createAiClient(apiKey);
    const response = await generateWithRetry(ai, {
      model,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Generate tailored message frameworks for NARA Tanya NARA based on the user's situation and 1-by-1 answers.
Response language: ${language}.
Received chat/curhat message: "${receivedMessage.trim()}"
User's optional extra story: "${extraStory.trim() || '(none)'}"${historyText}
User's answers:
${answersBlock || '(none)'}

CRITICAL RULES:
- Return 3 or 4 distinct frameworks (STRICTLY FEWER THAN 5!).
- Each framework MUST strictly match the user's chosen texting style (from stiff/formal to super close/casual/slang) and relationship!
- Above each framework, provide clear IMPRESSION INDICATORS so the user immediately sees how the message will come across before choosing:
  - impressionLabel: 1 crisp sentence explaining the impression/kesan (e.g., "Kesannya: Hangat, peduli, dan memberi ruang nyaman tanpa memaksa cerita")
  - impressionWarmth: short 1-2 word indicator (e.g., "Sangat Hangat", "Hangat Lembut", "Netral Sopan")
  - impressionTone: short 1-2 word indicator (e.g., "Santai Akrab", "Tenang Reflektif", "Sopan Jelas")
  - impressionSpace: short 1-3 word indicator (e.g., "Mengundang cerita", "Tidak menekan", "Jaga batas halus")
- Also include:
  - id: short slug
  - name: concise framework name
  - pattern: structural formula (e.g. "[Validasi singkat] + [Tanya detail dengan lembut]")
  - whenItFits: 1 short sentence when to pick this option
  - starterDraft: natural, ready-to-edit message in ${language} that genuinely sounds like a human matching the user's texting style.
- Also return summary: 1 concise warm sentence summarizing the chosen direction.`
            }
          ]
        }
      ],
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['summary', 'frameworks'],
          properties: {
            summary: { type: Type.STRING },
            frameworks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: [
                  'id',
                  'name',
                  'impressionLabel',
                  'impressionWarmth',
                  'impressionTone',
                  'impressionSpace',
                  'pattern',
                  'whenItFits',
                  'starterDraft'
                ],
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  impressionLabel: { type: Type.STRING },
                  impressionWarmth: { type: Type.STRING },
                  impressionTone: { type: Type.STRING },
                  impressionSpace: { type: Type.STRING },
                  pattern: { type: Type.STRING },
                  whenItFits: { type: Type.STRING },
                  starterDraft: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({
      summary: parsed.summary || '',
      frameworks: Array.isArray(parsed.frameworks) ? parsed.frameworks.slice(0, 4) : []
    });
  } catch (error) {
    handleGeminiError(error, res);
  }
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, '../dist')));
    app.get('*', (_req, res) => res.sendFile(path.resolve(__dirname, '../dist/index.html')));
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`NARA Gemini server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
