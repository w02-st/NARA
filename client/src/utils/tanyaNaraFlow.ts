import type { Lang } from '../data/scenarios';

export interface CurhatQuestionOption {
  id: string;
  label: string;
  hint: string;
}

export type QuestionCategory = 'relationship' | 'style' | 'intent' | 'context';

export interface CurhatQuestion {
  id: string;
  category: QuestionCategory;
  question: string;
  helper: string;
  options: CurhatQuestionOption[];
}

export interface CurhatUnderstandResult {
  observedFacts: string[];
  emotionalRead: string;
  isClearEnough: boolean;
  clarifyingQuestion: string;
  clarifyingHints: string[];
  questions: CurhatQuestion[];
}

export interface CurhatFramework {
  id: string;
  name: string;
  impressionLabel: string;
  impressionWarmth: string;
  impressionTone: string;
  impressionSpace: string;
  pattern: string;
  whenItFits: string;
  starterDraft: string;
}

export interface CurhatFrameworkResponse {
  summary: string;
  frameworks: CurhatFramework[];
}

export interface CurhatAnswer {
  questionId: string;
  category: QuestionCategory;
  question: string;
  answer: string;
  isCustom: boolean;
}

export interface CurhatRoundTurn {
  id: string;
  round: number;
  partnerMessage: string;
  partnerImageUrl?: string;
  understandingSummary: string;
  copiedReply: string;
  timestamp: number;
}

export interface CoachNote {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export const MAX_CURHAT_QUESTIONS = 7;
export const MAX_CURHAT_FRAMEWORKS = 4; // strictly less than 5

export function buildDefaultCoreQuestions(lang: Lang): CurhatQuestion[] {
  if (lang === 'id') {
    return [
      {
        id: 'core-relationship',
        category: 'relationship',
        question: 'Hubungan kamu sama pengirim chat ini apa?',
        helper: 'Biar NARA tahu seberapa dekat posisi dan batasan obrolan kalian.',
        options: [
          { id: 'stranger', label: 'Baru kenal / sekadar tahu', hint: 'Belum akrab, perlu jaga sopan santun' },
          { id: 'casual-friend', label: 'Teman biasa', hint: 'Sudah kenal tapi nggak terlalu intens' },
          { id: 'close-friend', label: 'Teman dekat / sahabat', hint: 'Udah nyaman dan sering cerita' },
          { id: 'romantic', label: 'Gebetan / pasangan', hint: 'Ada kedekatan emosional khusus' },
          { id: 'work-study', label: 'Rekan kerja / kuliah', hint: 'Konteks profesional atau tugas' },
          { id: 'family', label: 'Keluarga / saudara', hint: 'Relasi keluarga dengan dinamika khas' }
        ]
      },
      {
        id: 'core-style',
        category: 'style',
        question: 'Biasanya cara kamu membalas chat dia seperti apa?',
        helper: 'Dari yang kaku sampai yang paling akrab—biar drafnya tetap terdengar seperti kamu.',
        options: [
          { id: 'formal', label: 'Kaku & formal', hint: 'Sopan, rapi, pakai Saya/Anda' },
          { id: 'polite-careful', label: 'Sopan tapi agak berjarak', hint: 'Halus, hati-hati, tidak terlalu santai' },
          { id: 'casual-natural', label: 'Santai & natural', hint: 'Pakai aku-kamu yang ringan dan hangat' },
          { id: 'close-slang', label: 'Akrab banget / santai bebas', hint: 'Gaya harian, gue-lo atau bercanda ringan' }
        ]
      },
      {
        id: 'core-intent',
        category: 'intent',
        question: 'Sekarang kamu pengin merespons dengan cara gimana?',
        helper: 'Pilih posisi yang paling menggambarkan isi kepalamu saat ini.',
        options: [
          { id: 'curious', label: 'Kepo, pengin tanya lebih lanjut', hint: 'Penasaran ceritanya tapi tetap sopan' },
          { id: 'confused-what', label: 'Bingung harus jawab apa', hint: 'Situasinya agak sulit atau sensitif' },
          { id: 'confused-words', label: 'Tahu maksudnya, bingung rangkai kata', hint: 'Takut salah ngomong atau terkesan dingin' },
          { id: 'comfort-listen', label: 'Pengin dengerin & nenangin aja', hint: 'Hadir tanpa menggurui atau memberi ceramah' },
          { id: 'gentle-boundary', label: 'Pengin jaga jarak / kasih batas halus', hint: 'Tetap ramah tapi nggak mau terlalu larut' }
        ]
      }
    ];
  }

  return [
    {
      id: 'core-relationship',
      category: 'relationship',
      question: 'What is your relationship with the person who sent this?',
      helper: 'Helps NARA gauge closeness and healthy boundaries.',
      options: [
        { id: 'stranger', label: 'Just met / acquaintance', hint: 'Not close yet, keep things polite' },
        { id: 'casual-friend', label: 'Casual friend', hint: 'Friendly, though not super close' },
        { id: 'close-friend', label: 'Close friend', hint: 'Comfortable and open with each other' },
        { id: 'romantic', label: 'Crush / partner', hint: 'Closer emotional connection' },
        { id: 'work-study', label: 'Coworker / classmate', hint: 'Shared work or academic context' },
        { id: 'family', label: 'Family member', hint: 'Family dynamics to keep in mind' }
      ]
    },
    {
      id: 'core-style',
      category: 'style',
      question: 'How do you usually text this person?',
      helper: 'From formal to super casual—so the draft sounds like your real voice.',
      options: [
        { id: 'formal', label: 'Formal & structured', hint: 'Polite, professional, careful wording' },
        { id: 'polite-careful', label: 'Polite with some distance', hint: 'Kind, measured, not overly casual' },
        { id: 'casual-natural', label: 'Relaxed & natural', hint: 'Warm everyday conversational tone' },
        { id: 'close-slang', label: 'Super close / playful', hint: 'Casual shorthand, relaxed, very natural' }
      ]
    },
    {
      id: 'core-intent',
      category: 'intent',
      question: 'How do you want to approach your reply right now?',
      helper: 'Pick whatever matches your honest mindset at this moment.',
      options: [
        { id: 'curious', label: 'Curious & want to ask more', hint: 'Want to hear more gently without prying' },
        { id: 'confused-what', label: 'Unsure what to even say', hint: 'Situation feels tricky or delicate' },
        { id: 'confused-words', label: 'Know my intent, stuck on wording', hint: 'Worried about sounding awkward or cold' },
        { id: 'comfort-listen', label: 'Just want to listen & comfort', hint: 'Be supportive without lecturing' },
        { id: 'gentle-boundary', label: 'Want to keep a gentle boundary', hint: 'Stay kind without overcommitting' }
      ]
    }
  ];
}

export function normalizeUnderstandResult(
  raw: Partial<CurhatUnderstandResult> | null | undefined,
  lang: Lang,
  round = 1
): CurhatUnderstandResult {
  const facts = Array.isArray(raw?.observedFacts)
    ? raw.observedFacts.map((item) => String(item).trim()).filter(Boolean).slice(0, 4)
    : [];

  const emotionalRead =
    typeof raw?.emotionalRead === 'string' && raw.emotionalRead.trim()
      ? raw.emotionalRead.trim()
      : lang === 'id'
      ? 'Pengirim pesan tampak sedang membagikan hal yang cukup membebani pikirannya dan membuka ruang untuk direspons dengan tenang.'
      : 'The sender appears to be sharing something weighing on them and leaving space for a thoughtful reply.';

  const clarifyingQuestion =
    typeof raw?.clarifyingQuestion === 'string' ? raw.clarifyingQuestion.trim() : '';

  const clarifyingHints = Array.isArray(raw?.clarifyingHints)
    ? raw.clarifyingHints.map((h) => String(h).trim()).filter(Boolean).slice(0, 3)
    : [];

  const rawQuestions = Array.isArray(raw?.questions) ? raw.questions : [];
  const normalizedQuestions: CurhatQuestion[] = rawQuestions
    .map((q, idx): CurhatQuestion | null => {
      if (!q || typeof q.question !== 'string' || !q.question.trim()) return null;
      const opts = Array.isArray(q.options)
        ? q.options
            .map((opt, oIdx) => {
              if (!opt || typeof opt.label !== 'string' || !opt.label.trim()) return null;
              return {
                id: String(opt.id || `opt-${idx}-${oIdx}`),
                label: opt.label.trim(),
                hint: typeof opt.hint === 'string' ? opt.hint.trim() : ''
              };
            })
            .filter((o): o is CurhatQuestionOption => Boolean(o))
            .slice(0, 6)
        : [];
      if (opts.length < 2) return null;
      const cat: QuestionCategory =
        q.category === 'relationship' ||
        q.category === 'style' ||
        q.category === 'intent' ||
        q.category === 'context'
          ? q.category
          : 'context';
      return {
        id: String(q.id || `q-${idx + 1}`),
        category: cat,
        question: q.question.trim(),
        helper: typeof q.helper === 'string' ? q.helper.trim() : '',
        options: opts
      };
    })
    .filter((q): q is CurhatQuestion => Boolean(q));

  const fallbackCore = buildDefaultCoreQuestions(lang);
  let finalQuestions: CurhatQuestion[];

  if (round > 1) {
    finalQuestions =
      normalizedQuestions.length > 0
        ? normalizedQuestions.slice(0, 3)
        : [fallbackCore[2]];
  } else {
    const merged: CurhatQuestion[] = [...normalizedQuestions];
    const hasCategory = (cat: QuestionCategory) => merged.some((q) => q.category === cat);
    if (!hasCategory('intent')) merged.unshift(fallbackCore[2]);
    if (!hasCategory('style')) merged.unshift(fallbackCore[1]);
    if (!hasCategory('relationship')) merged.unshift(fallbackCore[0]);
    finalQuestions = merged.slice(0, MAX_CURHAT_QUESTIONS);
  }

  return {
    observedFacts:
      facts.length > 0
        ? facts
        : [
            lang === 'id'
              ? 'Pesan diterima membutuhkan respons yang peka terhadap situasi pengirim.'
              : 'The received message calls for a thoughtful, situation-aware reply.'
          ],
    emotionalRead,
    isClearEnough: typeof raw?.isClearEnough === 'boolean' ? raw.isClearEnough : !clarifyingQuestion,
    clarifyingQuestion,
    clarifyingHints,
    questions: finalQuestions.slice(0, MAX_CURHAT_QUESTIONS)
  };
}

export function normalizeFrameworkResponse(
  raw: Partial<CurhatFrameworkResponse> | null | undefined,
  lang: Lang
): CurhatFrameworkResponse {
  const list = Array.isArray(raw?.frameworks) ? raw.frameworks : [];
  const normalized: CurhatFramework[] = list
    .map((fw, idx): CurhatFramework | null => {
      if (!fw || typeof fw.starterDraft !== 'string' || !fw.starterDraft.trim()) return null;
      return {
        id: String(fw.id || `fw-${idx + 1}`),
        name:
          typeof fw.name === 'string' && fw.name.trim()
            ? fw.name.trim()
            : lang === 'id'
            ? `Kerangka ${idx + 1}`
            : `Framework ${idx + 1}`,
        impressionLabel:
          typeof fw.impressionLabel === 'string' && fw.impressionLabel.trim()
            ? fw.impressionLabel.trim()
            : lang === 'id'
            ? 'Kesan: Hangat, jelas, dan tetap menghargai ruangnya'
            : 'Impression: Warm, clear, and respectful',
        impressionWarmth:
          typeof fw.impressionWarmth === 'string' && fw.impressionWarmth.trim()
            ? fw.impressionWarmth.trim()
            : lang === 'id'
            ? 'Hangat'
            : 'Warm',
        impressionTone:
          typeof fw.impressionTone === 'string' && fw.impressionTone.trim()
            ? fw.impressionTone.trim()
            : lang === 'id'
            ? 'Natural'
            : 'Natural',
        impressionSpace:
          typeof fw.impressionSpace === 'string' && fw.impressionSpace.trim()
            ? fw.impressionSpace.trim()
            : lang === 'id'
            ? 'Mengundang dialog'
            : 'Inviting',
        pattern: typeof fw.pattern === 'string' ? fw.pattern.trim() : '',
        whenItFits: typeof fw.whenItFits === 'string' ? fw.whenItFits.trim() : '',
        starterDraft: fw.starterDraft.trim()
      };
    })
    .filter((fw): fw is CurhatFramework => Boolean(fw))
    .slice(0, MAX_CURHAT_FRAMEWORKS);

  return {
    summary:
      typeof raw?.summary === 'string' && raw.summary.trim()
        ? raw.summary.trim()
        : lang === 'id'
        ? 'Berikut pilihan kerangka balasan yang disesuaikan dengan hubungan dan gaya chat kamu.'
        : 'Here are tailored reply frameworks matched to your relationship and texting style.',
    frameworks: normalized
  };
}

export function upsertCurhatAnswer(
  answers: CurhatAnswer[],
  nextAnswer: CurhatAnswer
): CurhatAnswer[] {
  const idx = answers.findIndex((item) => item.questionId === nextAnswer.questionId);
  if (idx === -1) return [...answers, nextAnswer];
  const copy = [...answers];
  copy[idx] = nextAnswer;
  return copy;
}

export function extractKnownContext(answers: CurhatAnswer[]): {
  relationship?: string;
  textingStyle?: string;
} {
  const rel = answers.find((a) => a.category === 'relationship')?.answer;
  const style = answers.find((a) => a.category === 'style')?.answer;
  return {
    ...(rel ? { relationship: rel } : {}),
    ...(style ? { textingStyle: style } : {})
  };
}
