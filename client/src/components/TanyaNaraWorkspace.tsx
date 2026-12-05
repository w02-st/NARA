import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  HeartHandshake,
  MessageCircle,
  Paperclip,
  Plus,
  RefreshCw,
  Route,
  Send,
  ShieldCheck,
  Sparkles,
  WandSparkles,
  X
} from 'lucide-react';
import { NaraMascotIcon } from './NaraMascotIcon';
import type { Lang } from '../data/scenarios';
import { evaluateMessageLive } from '../utils/empathyScorer';
import { LiveScoreBar } from './ScoreChecker';
import {
  extractKnownContext,
  normalizeFrameworkResponse,
  normalizeUnderstandResult,
  upsertCurhatAnswer,
  type CoachNote,
  type CurhatAnswer,
  type CurhatFramework,
  type CurhatRoundTurn,
  type CurhatUnderstandResult
} from '../utils/tanyaNaraFlow';

export type NaraWorkspaceMode =
  | 'Guided Response'
  | 'Ask NARA'
  | 'Improve My Message'
  | 'Understand a Situation'
  | 'Communication Reflection';

export interface SimpleChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  imageUrl?: string;
  imageData?: string;
  mimeType?: string;
  timestamp: number;
}

interface PendingAttachment {
  url: string;
  data: string;
  mimeType: string;
  name: string;
}

interface AiDeepEval {
  empathyScore: number;
  humanScore: number;
  toneLabel: string;
  strengths: string;
  improvementTip: string;
  refinedDraft: string;
}

interface TanyaNaraWorkspaceProps {
  lang: Lang;
  aiLanguage: string;
  userName: string;
  mode: NaraWorkspaceMode;
  onChangeMode: (nextMode: NaraWorkspaceMode) => void;
  messages: SimpleChatMessage[];
  onUpdateMessages: (updater: (prev: SimpleChatMessage[]) => SimpleChatMessage[]) => void;
  onNewConversation: () => void;
  onSaveMessage: (text: string) => void;
  onCopyText: (text: string) => void;
  resetToken: number;
}

type CurhatFlowStage = 'intake' | 'understanding' | 'questions' | 'frameworks' | 'continuing';

const modeDefs: Array<{
  id: NaraWorkspaceMode;
  labelEn: string;
  labelId: string;
  icon: typeof Route;
}> = [
  { id: 'Guided Response', labelEn: 'Curhat Reply Guide', labelId: 'Bantu Balas Curhat', icon: Route },
  { id: 'Ask NARA', labelEn: 'Ask NARA', labelId: 'Tanya Bebas', icon: MessageCircle },
  { id: 'Improve My Message', labelEn: 'Improve Draft', labelId: 'Perbaiki Pesan', icon: WandSparkles },
  { id: 'Understand a Situation', labelEn: 'Understand Situation', labelId: 'Pahami Situasi', icon: Eye },
  { id: 'Communication Reflection', labelEn: 'Reflection', labelId: 'Refleksi', icon: BookOpen }
];

export function TanyaNaraWorkspace({
  lang,
  aiLanguage,
  userName,
  mode,
  onChangeMode,
  messages,
  onUpdateMessages,
  onNewConversation,
  onSaveMessage,
  onCopyText,
  resetToken
}: TanyaNaraWorkspaceProps) {
  const isIndo = lang === 'id';
  const resolvedAiLang =
    aiLanguage === 'Follow my language' ? (isIndo ? 'Indonesian' : 'English') : aiLanguage;

  // Shared composer state for intake & open chat modes
  const [composerText, setComposerText] = useState('');
  const [pendingImage, setPendingImage] = useState<PendingAttachment | null>(null);
  const [openChatBusy, setOpenChatBusy] = useState(false);

  // Curhat Reply Guide state
  const [stage, setStage] = useState<CurhatFlowStage>('intake');
  const [round, setRound] = useState(1);
  const [receivedMessage, setReceivedMessage] = useState('');
  const [receivedImage, setReceivedImage] = useState<PendingAttachment | null>(null);
  const [extraStory, setExtraStory] = useState('');
  const [understandLoading, setUnderstandLoading] = useState(false);
  const [understandError, setUnderstandError] = useState('');
  const [understanding, setUnderstanding] = useState<CurhatUnderstandResult | null>(null);

  // 1-by-1 question flow state (max 7)
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<CurhatAnswer[]>([]);
  const [customOptionInput, setCustomOptionInput] = useState('');

  // Frameworks (< 5) + inline editor + score state
  const [frameworksLoading, setFrameworksLoading] = useState(false);
  const [frameworksError, setFrameworksError] = useState('');
  const [frameworkSummary, setFrameworkSummary] = useState('');
  const [frameworks, setFrameworks] = useState<CurhatFramework[]>([]);
  const [selectedFrameworkId, setSelectedFrameworkId] = useState('');
  const [editedDraft, setEditedDraft] = useState('');
  const [deepEvalLoading, setDeepEvalLoading] = useState(false);
  const [deepEvalError, setDeepEvalError] = useState('');
  const [deepEval, setDeepEval] = useState<AiDeepEval | null>(null);

  // Post-copy continuous conversation state
  const [roundsHistory, setRoundsHistory] = useState<CurhatRoundTurn[]>([]);
  const [lastCopiedDraft, setLastCopiedDraft] = useState('');
  const [nextPartnerReply, setNextPartnerReply] = useState('');
  const [nextPartnerImage, setNextPartnerImage] = useState<PendingAttachment | null>(null);
  const [coachInput, setCoachInput] = useState('');
  const [coachBusy, setCoachBusy] = useState(false);
  const [coachNotes, setCoachNotes] = useState<CoachNote[]>([]);
  const [storyCollapsedMobile, setStoryCollapsedMobile] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const followUpFileRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Reset guided curhat flow when user clicks "Percakapan baru"
  useEffect(() => {
    setStage('intake');
    setRound(1);
    setReceivedMessage('');
    setReceivedImage(null);
    setExtraStory('');
    setUnderstandLoading(false);
    setUnderstandError('');
    setUnderstanding(null);
    setQuestionIndex(0);
    setAnswers([]);
    setCustomOptionInput('');
    setFrameworksLoading(false);
    setFrameworksError('');
    setFrameworkSummary('');
    setFrameworks([]);
    setSelectedFrameworkId('');
    setEditedDraft('');
    setDeepEval(null);
    setDeepEvalError('');
    setRoundsHistory([]);
    setLastCopiedDraft('');
    setNextPartnerReply('');
    setNextPartnerImage(null);
    setCoachInput('');
    setCoachNotes([]);
    setComposerText('');
    setPendingImage(null);
  }, [resetToken]);

  useEffect(() => {
    if (window.innerWidth <= 1024) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [stage, questionIndex, round]);

  useEffect(() => {
    if (coachNotes.length > 0 || messages.length > 0) {
      if (window.innerWidth <= 1024) {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
      } else {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
      }
    }
  }, [coachNotes.length, messages.length]);

  const liveScore = useMemo(() => evaluateMessageLive(editedDraft, lang), [editedDraft, lang]);
  const selectedFramework = useMemo(
    () => frameworks.find((f) => f.id === selectedFrameworkId) || null,
    [frameworks, selectedFrameworkId]
  );

  const sampleCurhats = useMemo(
    () =>
      isIndo
        ? [
            {
              title: 'Teman curhat kelelahan kerja',
              text: 'Jujur aku capek banget akhir-akhir ini, rasanya semua usaha aku kayak nggak dianggap dan aku mulai bingung harus lanjut atau nggak.'
            },
            {
              title: 'Chat singkat setelah lama menghilang',
              text: 'Maaf ya baru sempet balas sekarang, kemarin lagi hectic banget urusan keluarga. Kamu kemarin mau ngobrolin apa ya?'
            },
            {
              title: 'Teman bingung soal keputusan pribadi',
              text: 'Eh menurut kamu aku keterlaluan nggak sih kalau nolak ajakan dia kemarin? Aku nggak enak tapi kalau dipaksain juga capek.'
            }
          ]
        : [
            {
              title: 'Friend feeling burned out',
              text: 'Honestly I am exhausted lately. It feels like nothing I do is enough and I do not know whether to keep pushing or step back.'
            },
            {
              title: 'Late reply after going quiet',
              text: 'Sorry for only getting back to you now, family stuff got really hectic. What did you want to talk about earlier?'
            },
            {
              title: 'Friend second-guessing a boundary',
              text: 'Do you think I was being harsh for turning down their invite yesterday? I feel guilty, yet going would have drained me.'
            }
          ],
    [isIndo]
  );

  const validateAndReadImage = (
    file: File | undefined,
    onLoaded: (att: PendingAttachment) => void
  ) => {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setUnderstandError(isIndo ? 'Gunakan file PNG, JPG, atau WEBP.' : 'Use PNG, JPG, or WEBP.');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setUnderstandError(isIndo ? 'Ukuran gambar maksimal 6 MB.' : 'Image size limit is 6 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      onLoaded({
        url: dataUrl,
        data: dataUrl.split(',')[1],
        mimeType: file.type,
        name: file.name
      });
    };
    reader.readAsDataURL(file);
  };

  const analyzeCurhat = async ({
    messageText,
    imageAttachment,
    storyText,
    targetRound,
    historyTurns,
    knownAnswers
  }: {
    messageText: string;
    imageAttachment: PendingAttachment | null;
    storyText: string;
    targetRound: number;
    historyTurns: CurhatRoundTurn[];
    knownAnswers: CurhatAnswer[];
  }) => {
    const cleanMsg = messageText.trim();
    if (!cleanMsg && !imageAttachment) return;

    setStage('understanding');
    setUnderstandLoading(true);
    setUnderstandError('');
    setReceivedMessage(cleanMsg || (isIndo ? '(Tangkapan layar chat)' : '(Chat screenshot)'));
    setReceivedImage(imageAttachment);
    setQuestionIndex(0);
    setCustomOptionInput('');
    setFrameworks([]);
    setSelectedFrameworkId('');
    setEditedDraft('');
    setDeepEval(null);
    setDeepEvalError('');

    try {
      const response = await fetch('/api/nara-curhat-understand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receivedMessage: cleanMsg,
          extraStory: storyText,
          ...(imageAttachment
            ? { image: { mimeType: imageAttachment.mimeType, data: imageAttachment.data } }
            : {}),
          language: resolvedAiLang,
          round: targetRound,
          previousTurns: historyTurns.map((t) => ({
            partner: t.partnerMessage,
            user: t.copiedReply
          })),
          knownContext: extractKnownContext(knownAnswers)
        })
      });

      const raw = await response.text();
      let data: Partial<CurhatUnderstandResult> & { error?: string } = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        data = {};
      }
      if (!response.ok) {
        throw new Error(
          data.error ||
            (isIndo
              ? 'NARA belum berhasil menganalisa pesan ini.'
              : 'NARA could not analyze this message right now.')
        );
      }

      const normalized = normalizeUnderstandResult(data, lang, targetRound);
      setUnderstanding(normalized);
    } catch (err) {
      setUnderstandError(
        err instanceof Error
          ? err.message
          : isIndo
          ? 'Gagal terhubung ke Gemini.'
          : 'Could not reach Gemini.'
      );
    } finally {
      setUnderstandLoading(false);
    }
  };

  const handleStartCurhatFromIntake = (overrideText?: string) => {
    const text = (overrideText ?? composerText).trim();
    if ((!text && !pendingImage) || understandLoading) return;
    const img = pendingImage;
    setComposerText('');
    setPendingImage(null);
    setRound(1);
    setRoundsHistory([]);
    setAnswers([]);
    setCoachNotes([]);
    void analyzeCurhat({
      messageText: text,
      imageAttachment: img,
      storyText: extraStory,
      targetRound: 1,
      historyTurns: [],
      knownAnswers: []
    });
  };

  const generateFrameworks = async (finalAnswers: CurhatAnswer[]) => {
    setStage('frameworks');
    setFrameworksLoading(true);
    setFrameworksError('');
    setDeepEval(null);
    setDeepEvalError('');

    const messagePayload =
      receivedMessage.trim() ||
      (understanding?.observedFacts.join(' ') || (isIndo ? 'Tangkapan layar percakapan' : 'Chat screenshot'));

    try {
      const response = await fetch('/api/nara-curhat-frameworks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receivedMessage: messagePayload,
          extraStory,
          answers: finalAnswers.map((a) => ({
            questionId: a.questionId,
            category: a.category,
            question: a.question,
            answer: a.answer
          })),
          previousTurns: roundsHistory.map((t) => ({
            partner: t.partnerMessage,
            user: t.copiedReply
          })),
          language: resolvedAiLang
        })
      });

      const raw = await response.text();
      let data: { summary?: string; frameworks?: unknown[]; error?: string } = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        data = {};
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
            (isIndo ? 'Gagal menyusun pilihan kerangka.' : 'Could not build reply frameworks.')
        );
      }

      const normalized = normalizeFrameworkResponse(data as never, lang);
      if (normalized.frameworks.length === 0) {
        throw new Error(
          isIndo ? 'Belum ada kerangka yang terbentuk. Coba ulangi.' : 'No frameworks returned.'
        );
      }

      setFrameworkSummary(normalized.summary);
      setFrameworks(normalized.frameworks);
      setSelectedFrameworkId(normalized.frameworks[0].id);
      setEditedDraft(normalized.frameworks[0].starterDraft);
    } catch (err) {
      setFrameworksError(
        err instanceof Error
          ? err.message
          : isIndo
          ? 'Gagal terhubung ke Gemini.'
          : 'Could not reach Gemini.'
      );
    } finally {
      setFrameworksLoading(false);
    }
  };

  const handleSelectQuestionAnswer = (answerLabel: string, isCustom: boolean) => {
    if (!understanding) return;
    const currentQuestion = understanding.questions[questionIndex];
    if (!currentQuestion) return;

    const updatedAnswers = upsertCurhatAnswer(answers, {
      questionId: currentQuestion.id,
      category: currentQuestion.category,
      question: currentQuestion.question,
      answer: answerLabel.trim(),
      isCustom
    });
    setAnswers(updatedAnswers);
    setCustomOptionInput('');

    if (questionIndex + 1 < understanding.questions.length) {
      setQuestionIndex(questionIndex + 1);
    } else {
      void generateFrameworks(updatedAnswers);
    }
  };

  const handleSkipCurrentQuestion = () => {
    if (!understanding) return;
    if (questionIndex + 1 < understanding.questions.length) {
      setCustomOptionInput('');
      setQuestionIndex(questionIndex + 1);
    } else {
      void generateFrameworks(answers);
    }
  };

  const handleRunDeepEval = async () => {
    if (!editedDraft.trim() || deepEvalLoading) return;
    setDeepEvalLoading(true);
    setDeepEvalError('');
    try {
      const known = extractKnownContext(answers);
      const response = await fetch('/api/evaluate-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          draft: editedDraft,
          situation: receivedMessage,
          relationship: known.relationship || '',
          goal: answers.find((a) => a.category === 'intent')?.answer || '',
          language: resolvedAiLang
        })
      });
      const raw = await response.text();
      let data: Partial<AiDeepEval> & { error?: string } = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        data = {};
      }
      if (!response.ok) {
        throw new Error(data.error || (isIndo ? 'Gagal mengevaluasi pesan.' : 'Evaluation failed.'));
      }
      setDeepEval({
        empathyScore: data.empathyScore ?? liveScore.empathyScore,
        humanScore: data.humanScore ?? liveScore.humanScore,
        toneLabel: data.toneLabel || liveScore.toneLabel,
        strengths: data.strengths || liveScore.strengths,
        improvementTip: data.improvementTip || liveScore.tip,
        refinedDraft: data.refinedDraft || ''
      });
    } catch (err) {
      setDeepEvalError(
        err instanceof Error ? err.message : isIndo ? 'Gagal terhubung ke AI.' : 'AI request failed.'
      );
    } finally {
      setDeepEvalLoading(false);
    }
  };

  const handleCopyAndContinue = () => {
    const cleanReply = editedDraft.trim();
    if (!cleanReply) return;
    onCopyText(cleanReply);
    setLastCopiedDraft(cleanReply);

    const summaryText =
      understanding?.emotionalRead ||
      (isIndo ? 'Pesan curhat telah dianalisa dan dibalas.' : 'Analyzed and replied.');

    setRoundsHistory((prev) => {
      const existsCurrent = prev.some((item) => item.round === round);
      const entry: CurhatRoundTurn = {
        id: `round-${round}`,
        round,
        partnerMessage: receivedMessage,
        partnerImageUrl: receivedImage?.url,
        understandingSummary: summaryText,
        copiedReply: cleanReply,
        timestamp: Date.now()
      };
      if (existsCurrent) {
        return prev.map((item) => (item.round === round ? entry : item));
      }
      return [...prev, entry];
    });

    setStage('continuing');
  };

  const handleStartNextReplyRound = () => {
    const replyText = nextPartnerReply.trim();
    if ((!replyText && !nextPartnerImage) || understandLoading) return;
    const nextRoundNum = roundsHistory.length + 1;
    const img = nextPartnerImage;
    setNextPartnerReply('');
    setNextPartnerImage(null);
    setRound(nextRoundNum);
    void analyzeCurhat({
      messageText: replyText,
      imageAttachment: img,
      storyText: extraStory,
      targetRound: nextRoundNum,
      historyTurns: roundsHistory,
      knownAnswers: answers
    });
  };

  const handleAskCoachFollowUp = async (overrideQuestion?: string) => {
    const q = (overrideQuestion ?? coachInput).trim();
    if (!q || coachBusy) return;

    const userNote: CoachNote = {
      id: crypto.randomUUID(),
      role: 'user',
      text: q,
      timestamp: Date.now()
    };
    const nextNotes = [...coachNotes, userNote];
    setCoachNotes(nextNotes);
    setCoachInput('');
    setCoachBusy(true);

    try {
      const known = extractKnownContext(answers);
      const contextSummary = [
        `Pesan awal / terakhir dari dia: "${receivedMessage}"`,
        lastCopiedDraft ? `Balasan yang sudah user salin/kirim: "${lastCopiedDraft}"` : '',
        extraStory.trim() ? `Cerita tambahan user: "${extraStory.trim()}"` : ''
      ]
        .filter(Boolean)
        .join('\n');

      const apiMessages = [
        {
          role: 'user' as const,
          text: `Konteks obrolan saat ini:\n${contextSummary}\n\nPertanyaan user sekarang: ${nextNotes[0].text}`
        },
        ...nextNotes.slice(1).map((note) => ({
          role: note.role,
          text: note.text
        }))
      ];

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          language: resolvedAiLang,
          mode: 'Ask NARA Follow-up',
          context: {
            relationship: known.relationship || '',
            goal: answers.find((a) => a.category === 'intent')?.answer || '',
            tone: known.textingStyle || ''
          }
        })
      });

      const raw = await response.text();
      let data: { text?: string; error?: string } = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        data = {};
      }
      if (!response.ok) {
        throw new Error(data.error || (isIndo ? 'Gagal menghubungi NARA.' : 'Could not reach NARA.'));
      }

      setCoachNotes((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'model',
          text: data.text || '',
          timestamp: Date.now()
        }
      ]);
    } catch (err) {
      setCoachNotes((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'model',
          text: `⚠ ${err instanceof Error ? err.message : isIndo ? 'Terjadi kesalahan.' : 'Something went wrong.'}`,
          timestamp: Date.now()
        }
      ]);
    } finally {
      setCoachBusy(false);
    }
  };

  // Standard open-chat sender for the secondary modes
  const sendOpenChatMessage = async (override?: string) => {
    const text = (override ?? composerText).trim();
    if ((!text && !pendingImage) || openChatBusy) return;

    const userMsg: SimpleChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      text:
        text ||
        (isIndo ? 'Tolong bantu pahami tangkapan layar ini.' : 'Please help me understand this screenshot.'),
      imageUrl: pendingImage?.url,
      imageData: pendingImage?.data,
      mimeType: pendingImage?.mimeType,
      timestamp: Date.now()
    };

    const nextList = [...messages, userMsg];
    onUpdateMessages(() => nextList);
    setComposerText('');
    setPendingImage(null);
    setOpenChatBusy(true);

    try {
      const apiMessages = nextList.slice(-24).map((m) => ({
        role: m.role,
        text: m.text,
        ...(m.imageData ? { image: { data: m.imageData, mimeType: m.mimeType } } : {})
      }));
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          language: resolvedAiLang,
          mode
        })
      });
      const raw = await response.text();
      let data: { text?: string; error?: string } = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        data = {};
      }
      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }
      onUpdateMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'model',
          text: data.text || (isIndo ? 'Tidak ada respons.' : 'No response.'),
          timestamp: Date.now()
        }
      ]);
    } catch (err) {
      onUpdateMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'model',
          text: `⚠ ${err instanceof Error ? err.message : isIndo ? 'Terjadi kesalahan.' : 'Something went wrong.'}`,
          timestamp: Date.now()
        }
      ]);
    } finally {
      setOpenChatBusy(false);
    }
  };

  const activeEmpathyScore = deepEval ? deepEval.empathyScore : liveScore.empathyScore;
  const activeHumanScore = deepEval ? deepEval.humanScore : liveScore.humanScore;
  const activeToneLabel = deepEval ? deepEval.toneLabel : liveScore.toneLabel;
  const activeStrengths = deepEval ? deepEval.strengths : liveScore.strengths;
  const activeTip = deepEval ? deepEval.improvementTip : liveScore.tip;
  const currentQuestion = understanding?.questions[questionIndex];
  const currentExistingAnswer = currentQuestion
    ? answers.find((a) => a.questionId === currentQuestion.id)
    : undefined;
  const knownContext = extractKnownContext(answers);

  return (
    <section className="nara-workspace">
      <div className="chat-main">
        <div className="chat-header">
          <div>
            <div className="eyebrow">
              <NaraMascotIcon size={14} /> {isIndo ? 'RUANG TANYA NARA' : 'ASK NARA WORKSPACE'}
            </div>
            <h1>{isIndo ? 'Tanya NARA' : 'Ask NARA'}</h1>
            <p>
              {mode === 'Guided Response'
                ? isIndo
                  ? 'Tempel chat curhat yang kamu terima. NARA analisa dulu, tanya pilihan singkat satu per satu, lalu susun kerangka balasan.'
                  : 'Paste a message you received. NARA reads the context first, asks quick 1-by-1 choices, then builds reply frameworks.'
                : isIndo
                ? 'Diskusikan pertanyaan komunikasi, perbaiki draf, atau pahami situasi dengan tenang.'
                : 'Talk through communication questions, polish a draft, or unpack a situation calmly.'}
            </p>
          </div>
          <div className="chat-header-actions">
            <button type="button" className="outline-btn small" onClick={onNewConversation}>
              <Plus size={14} />
              {isIndo ? 'Percakapan baru' : 'New conversation'}
            </button>
          </div>
        </div>

        <div className="mode-strip" role="tablist" aria-label={isIndo ? 'Mode Tanya NARA' : 'NARA Modes'}>
          <span>{isIndo ? 'Pilih mode' : 'Mode'}</span>
          {modeDefs.map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`mode-chip ${active ? 'selected' : ''}`}
                onClick={() => onChangeMode(m.id)}
              >
                <Icon size={13} />
                <span>{isIndo ? m.labelId : m.labelEn}</span>
              </button>
            );
          })}
        </div>

        <div className="chat-scroll" ref={scrollRef}>
          {mode === 'Guided Response' ? (
            <div className="curhat-flow-shell">
              {stage === 'intake' ? (
                <div className="curhat-intake-wrap">
                  <div className="curhat-hero-card">
                    <div className="nara-avatar-large">
                      <NaraMascotIcon size={30} />
                    </div>
                    <h2>
                      {isIndo
                        ? 'Pesan curhat apa yang baru kamu terima?'
                        : 'What message did someone just send you?'}
                    </h2>
                    <p>
                      {isIndo
                        ? 'NARA tidak langsung menebak balasan. Kami beri pemahaman chat-nya dulu, tanya konteks singkat satu per satu, baru beri kerangka pesan yang pas dengan gayamu.'
                        : 'NARA does not jump straight to generic replies. First we read what they may be feeling, walk through short 1-by-1 choices, then craft frameworks in your voice.'}
                    </p>
                    <div className="curhat-roadmap-line">
                      <span>{isIndo ? '01. Analisa & Pemahaman' : '01. Understanding'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{isIndo ? '02. Tanya 1 per 1 (maks. 7)' : '02. 1-by-1 choices (max 7)'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{isIndo ? '03. Kerangka & Skor' : '03. Frameworks & Score'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{isIndo ? '04. Lanjut saat dia balas' : '04. Continuous follow-up'}</span>
                    </div>
                  </div>

                  <div className="curhat-starter-section">
                    <div className="starter-label">
                      {isIndo ? 'ATAU COBA SALAH SATU CONTOH CHAT' : 'OR TRY A SAMPLE RECEIVED MESSAGE'}
                    </div>
                    <div className="curhat-sample-grid">
                      {sampleCurhats.map((sample) => (
                        <button
                          key={sample.title}
                          type="button"
                          className="curhat-sample-card"
                          onClick={() => handleStartCurhatFromIntake(sample.text)}
                        >
                          <div className="curhat-sample-head">
                            <b>{sample.title}</b>
                            <ArrowUpRight size={14} />
                          </div>
                          <p>“{sample.text}”</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="curhat-active-workspace">
                  {/* Ongoing Multi-Turn Timeline */}
                  {roundsHistory.length > 0 && (
                    <div className="curhat-timeline-panel">
                      <div className="curhat-timeline-head">
                        <span>{isIndo ? 'RIWAYAT OBROLAN AKTIF' : 'ACTIVE CONVERSATION TIMELINE'}</span>
                        <small>
                          {roundsHistory.length} {isIndo ? 'putaran tersimpan' : 'rounds logged'}
                        </small>
                      </div>
                      <div className="curhat-timeline-list">
                        {roundsHistory.map((turn) => (
                          <div key={turn.id} className="curhat-timeline-turn">
                            <div className="timeline-bubble partner">
                              <span className="timeline-role">
                                {isIndo ? `Dia · Putaran ${turn.round}` : `Them · Round ${turn.round}`}
                              </span>
                              <p>{turn.partnerMessage}</p>
                            </div>
                            <div className="timeline-bubble user">
                              <span className="timeline-role">
                                {isIndo ? 'Balasanmu (Disalin)' : 'Your Reply (Copied)'}
                              </span>
                              <p>{turn.copiedReply}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Current received message being worked on */}
                  {stage !== 'continuing' && (
                    <div className="curhat-received-banner">
                      <div className="curhat-received-meta">
                        <span>
                          {isIndo
                            ? `Pesan yang diterima · Putaran ${round}`
                            : `Received message · Round ${round}`}
                        </span>
                        {knownContext.relationship && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{knownContext.relationship}</span>
                          </>
                        )}
                        {knownContext.textingStyle && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{knownContext.textingStyle}</span>
                          </>
                        )}
                      </div>
                      {receivedImage && (
                        <img
                          className="message-image"
                          src={receivedImage.url}
                          alt={isIndo ? 'Tangkapan layar chat' : 'Chat screenshot'}
                        />
                      )}
                      <p>“{receivedMessage}”</p>
                    </div>
                  )}

                  {/* STAGE 1: ANALISA & PEMAHAMAN NARA */}
                  {stage === 'understanding' && (
                    <div className="curhat-two-col">
                      <div className="curhat-stage-card">
                        <div className="curhat-stage-top">
                          <span className="curhat-step-tag">
                            {isIndo ? 'TAHAP 1 · ANALISA & PEMAHAMAN NARA' : 'STEP 1 · NARA UNDERSTANDING'}
                          </span>
                        </div>

                        {understandLoading ? (
                          <div className="curhat-loading-box">
                            <div className="typing-row">
                              <span>
                                {isIndo
                                  ? 'NARA lagi membaca dan memahami maksud chat ini...'
                                  : 'NARA is reading and unpacking this message...'}
                              </span>
                              <i />
                              <i />
                              <i />
                            </div>
                          </div>
                        ) : understandError ? (
                          <div className="curhat-error-box">
                            <div className="scenario-ai-alert">
                              <AlertTriangle size={16} />
                              <span>{understandError}</span>
                            </div>
                            <div className="curhat-stage-actions">
                              <button
                                type="button"
                                className="primary-btn small"
                                onClick={() =>
                                  void analyzeCurhat({
                                    messageText: receivedMessage,
                                    imageAttachment: receivedImage,
                                    storyText: extraStory,
                                    targetRound: round,
                                    historyTurns: roundsHistory,
                                    knownAnswers: answers
                                  })
                                }
                              >
                                <RefreshCw size={13} />
                                {isIndo ? 'Coba analisa lagi' : 'Retry analysis'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          understanding && (
                            <div className="curhat-understanding-body">
                              <h3>
                                {isIndo
                                  ? 'Ini pemahaman NARA dari pesan yang kamu terima:'
                                  : 'Here is what NARA understands from this message:'}
                              </h3>

                              <div className="curhat-facts-block">
                                <b>{isIndo ? 'Yang terlihat di chat ini' : 'What is visible in the message'}</b>
                                <ul>
                                  {understanding.observedFacts.map((fact, idx) => (
                                    <li key={idx}>{fact}</li>
                                  ))}
                                </ul>
                              </div>

                              <div className="curhat-emotion-block">
                                <b>{isIndo ? 'Kemungkinan perasaan & kebutuhannya' : 'Possible feelings & needs'}</b>
                                <p>{understanding.emotionalRead}</p>
                              </div>

                              {(!understanding.isClearEnough || understanding.clarifyingQuestion) && (
                                <div className="curhat-clarify-box">
                                  <div className="curhat-clarify-head">
                                    <Brain size={15} />
                                    <b>
                                      {isIndo
                                        ? 'Ada bagian yang NARA mau pastikan dulu ke kamu:'
                                        : 'NARA wants to clarify one detail with you first:'}
                                    </b>
                                  </div>
                                  <p>{understanding.clarifyingQuestion}</p>
                                  {understanding.clarifyingHints.length > 0 && (
                                    <div className="curhat-clarify-hints">
                                      {understanding.clarifyingHints.map((hint) => (
                                        <button
                                          key={hint}
                                          type="button"
                                          className="curhat-hint-btn"
                                          onClick={() =>
                                            setExtraStory((prev) =>
                                              prev.trim() ? `${prev.trim()}\n${hint}` : hint
                                            )
                                          }
                                        >
                                          + {hint}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}

                              <div className="curhat-stage-actions">
                                <button
                                  type="button"
                                  className="primary-btn"
                                  onClick={() => {
                                    setQuestionIndex(0);
                                    setStage('questions');
                                  }}
                                >
                                  {isIndo
                                    ? `Pemahaman sudah pas, lanjut pertanyaan (${understanding.questions.length}) →`
                                    : `Understanding looks right, start questions (${understanding.questions.length}) →`}
                                </button>
                                {extraStory.trim() && (
                                  <button
                                    type="button"
                                    className="outline-btn"
                                    onClick={() =>
                                      void analyzeCurhat({
                                        messageText: receivedMessage,
                                        imageAttachment: receivedImage,
                                        storyText: extraStory,
                                        targetRound: round,
                                        historyTurns: roundsHistory,
                                        knownAnswers: answers
                                      })
                                    }
                                  >
                                    <RefreshCw size={14} />
                                    {isIndo ? 'Perbarui analisa dengan ceritaku' : 'Re-analyze with my story'}
                                  </button>
                                )}
                              </div>
                            </div>
                          )
                        )}
                      </div>

                      {/* 1 Dedicated Story Column */}
                      <aside className="curhat-story-column">
                        <div className="curhat-story-head">
                          <div>
                            <b>{isIndo ? 'Cerita Tambahan (Opsional)' : 'Extra Story Column (Optional)'}</b>
                            <small>
                              {isIndo
                                ? '1 kolom khusus kalau kamu mau bercerita lebih lanjut atau menjawab pertanyaan NARA.'
                                : 'One dedicated space if you want to share more backstory or clarify context.'}
                            </small>
                          </div>
                        </div>
                        <textarea
                          aria-label={isIndo ? 'Cerita tambahan opsional' : 'Optional extra story'}
                          value={extraStory}
                          onChange={(e) => setExtraStory(e.target.value)}
                          placeholder={
                            isIndo
                              ? 'Contoh: Sebenarnya minggu lalu kami sempat beda pendapat, jadi sekarang aku agak sungkan...'
                              : 'e.g. We actually had a small disagreement last week, so I feel cautious right now...'
                          }
                        />
                      </aside>
                    </div>
                  )}

                  {/* STAGE 2: PERTANYAAN PILIHAN 1 PER 1 (MAKS 7) */}
                  {stage === 'questions' && understanding && currentQuestion && (
                    <div className="curhat-two-col">
                      <div className="curhat-stage-card">
                        <div className="curhat-q-top">
                          <span className="curhat-step-tag">
                            {isIndo
                              ? `PERTANYAAN ${questionIndex + 1} DARI ${understanding.questions.length}`
                              : `QUESTION ${questionIndex + 1} OF ${understanding.questions.length}`}
                          </span>
                          <div className="curhat-q-dots" aria-label="Progress">
                            {understanding.questions.map((q, idx) => {
                              const answered = answers.some((a) => a.questionId === q.id);
                              const canJump = idx <= questionIndex || answered;
                              return (
                                <button
                                  key={q.id}
                                  type="button"
                                  disabled={!canJump}
                                  aria-label={`${isIndo ? 'Pertanyaan' : 'Question'} ${idx + 1}`}
                                  className={`curhat-q-dot ${
                                    idx === questionIndex ? 'active' : answered ? 'done' : ''
                                  }`}
                                  onClick={() => {
                                    setCustomOptionInput('');
                                    setQuestionIndex(idx);
                                  }}
                                />
                              );
                            })}
                          </div>
                        </div>

                        <div className="curhat-q-body">
                          <h3>{currentQuestion.question}</h3>
                          {currentQuestion.helper && <p className="curhat-q-helper">{currentQuestion.helper}</p>}

                          <div className="curhat-options-grid">
                            {currentQuestion.options.map((opt) => {
                              const isChosen =
                                currentExistingAnswer &&
                                !currentExistingAnswer.isCustom &&
                                currentExistingAnswer.answer === opt.label;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  className={`curhat-option-card ${isChosen ? 'selected' : ''}`}
                                  onClick={() => handleSelectQuestionAnswer(opt.label, false)}
                                >
                                  <div className="curhat-option-title">
                                    <b>{opt.label}</b>
                                    {isChosen && <Check size={14} />}
                                  </div>
                                  {opt.hint && <small>{opt.hint}</small>}
                                </button>
                              );
                            })}
                          </div>

                          <div className="curhat-custom-answer">
                            <label htmlFor="custom-answer-input">
                              {isIndo
                                ? 'Jawaban lain (opsional — ketik kalau belum ada di pilihan)'
                                : 'Other answer (optional — type if none of the choices fit)'}
                            </label>
                            <div className="curhat-custom-row">
                              <input
                                id="custom-answer-input"
                                type="text"
                                value={customOptionInput}
                                onChange={(e) => setCustomOptionInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && customOptionInput.trim()) {
                                    e.preventDefault();
                                    handleSelectQuestionAnswer(customOptionInput, true);
                                  }
                                }}
                                placeholder={
                                  isIndo
                                    ? 'Tulis jawabanmu sendiri lalu tekan lanjut...'
                                    : 'Type your own answer and continue...'
                                }
                              />
                              <button
                                type="button"
                                className="primary-btn small"
                                disabled={!customOptionInput.trim()}
                                onClick={() => handleSelectQuestionAnswer(customOptionInput, true)}
                              >
                                {isIndo ? 'Pakai & Lanjut' : 'Use & Next'}
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="curhat-q-footer">
                          <button
                            type="button"
                            className="outline-btn small"
                            onClick={() => {
                              setCustomOptionInput('');
                              if (questionIndex > 0) {
                                setQuestionIndex(questionIndex - 1);
                              } else {
                                setStage('understanding');
                              }
                            }}
                          >
                            <ArrowLeft size={13} />
                            {isIndo ? 'Kembali' : 'Back'}
                          </button>

                          {questionIndex > 0 && (
                            <button
                              type="button"
                              className="text-btn"
                              onClick={handleSkipCurrentQuestion}
                            >
                              {questionIndex + 1 === understanding.questions.length
                                ? isIndo
                                  ? 'Lewati & Lihat Kerangka →'
                                  : 'Skip & See Frameworks →'
                                : isIndo
                                ? 'Lewati pertanyaan ini'
                                : 'Skip this question'}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Same 1 Dedicated Story Column accessible while answering */}
                      <aside className={`curhat-story-column ${storyCollapsedMobile ? 'mobile-min' : ''}`}>
                        <div className="curhat-story-head">
                          <div>
                            <b>{isIndo ? 'Cerita Tambahan (Opsional)' : 'Extra Story Column (Optional)'}</b>
                            <small>
                              {isIndo
                                ? 'Boleh diisi kapan saja kalau ingin cerita lebih lengkap.'
                                : 'Optional space to add any extra context.'}
                            </small>
                          </div>
                          <button
                            type="button"
                            className="text-btn mobile-story-toggle"
                            onClick={() => setStoryCollapsedMobile((v) => !v)}
                          >
                            {storyCollapsedMobile
                              ? isIndo
                                ? 'Buka'
                                : 'Open'
                              : isIndo
                              ? 'Ringkas'
                              : 'Hide'}
                          </button>
                        </div>
                        {!storyCollapsedMobile && (
                          <textarea
                            aria-label={isIndo ? 'Cerita tambahan opsional' : 'Optional extra story'}
                            value={extraStory}
                            onChange={(e) => setExtraStory(e.target.value)}
                            placeholder={
                              isIndo
                                ? 'Tambahkan detail yang menurutmu penting untuk NARA ketahui...'
                                : 'Add any extra background you want NARA to keep in mind...'
                            }
                          />
                        )}
                        {answers.length > 0 && (
                          <div className="curhat-answered-summary">
                            <span>{isIndo ? 'Pilihanmu sejauh ini:' : 'Your choices so far:'}</span>
                            <ul>
                              {answers.map((a) => (
                                <li key={a.questionId}>{a.answer}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </aside>
                    </div>
                  )}

                  {/* STAGE 3 & 4: < 5 KERANGKA PESAN + INDIKATOR KESAN + EDITOR & SKOR */}
                  {stage === 'frameworks' && (
                    <div className="curhat-frameworks-stage">
                      <div className="curhat-stage-card">
                        <div className="curhat-stage-top">
                          <span className="curhat-step-tag">
                            {isIndo
                              ? 'TAHAP 3 · PILIH KERANGKA PESAN & EDIT'
                              : 'STEP 3 · CHOOSE FRAMEWORK & EDIT'}
                          </span>
                          <button
                            type="button"
                            className="text-btn"
                            onClick={() => {
                              setQuestionIndex(0);
                              setStage('questions');
                            }}
                          >
                            <ArrowLeft size={13} />
                            {isIndo ? 'Ubah jawaban' : 'Edit answers'}
                          </button>
                        </div>

                        {frameworksLoading ? (
                          <div className="curhat-loading-box">
                            <div className="typing-row">
                              <span>
                                {isIndo
                                  ? 'Menyusun pilihan kerangka pesan sesuai gayamu...'
                                  : 'Preparing reply frameworks tailored to your voice...'}
                              </span>
                              <i />
                              <i />
                              <i />
                            </div>
                          </div>
                        ) : frameworksError ? (
                          <div className="curhat-error-box">
                            <div className="scenario-ai-alert">
                              <AlertTriangle size={16} />
                              <span>{frameworksError}</span>
                            </div>
                            <button
                              type="button"
                              className="primary-btn small"
                              onClick={() => void generateFrameworks(answers)}
                            >
                              <RefreshCw size={13} />
                              {isIndo ? 'Coba susun ulang' : 'Retry frameworks'}
                            </button>
                          </div>
                        ) : (
                          <>
                            {frameworkSummary && <p className="curhat-fw-summary">{frameworkSummary}</p>}

                            <div className={`curhat-fw-grid ${frameworks.length === 3 ? 'cols-3' : ''}`}>
                              {frameworks.map((fw, idx) => {
                                const isSelected = fw.id === selectedFrameworkId;
                                return (
                                  <button
                                    key={fw.id}
                                    type="button"
                                    className={`curhat-fw-card ${isSelected ? 'selected' : ''}`}
                                    onClick={() => {
                                      setSelectedFrameworkId(fw.id);
                                      setEditedDraft(fw.starterDraft);
                                      setDeepEval(null);
                                      setDeepEvalError('');
                                    }}
                                  >
                                    {/* Indikator kesan di atas pesan */}
                                    <div className="curhat-impression-top">
                                      <div className="curhat-impression-label">{fw.impressionLabel}</div>
                                      <div className="curhat-impression-metrics">
                                        <span>{fw.impressionWarmth}</span>
                                        <span aria-hidden="true">·</span>
                                        <span>{fw.impressionTone}</span>
                                        <span aria-hidden="true">·</span>
                                        <span>{fw.impressionSpace}</span>
                                      </div>
                                    </div>

                                    <div className="curhat-fw-head">
                                      <b>
                                        0{idx + 1}. {fw.name}
                                      </b>
                                      <span className="curhat-fw-pick">
                                        {isSelected
                                          ? isIndo
                                            ? 'Dipilih ✓'
                                            : 'Selected ✓'
                                          : isIndo
                                          ? 'Pilih'
                                          : 'Choose'}
                                      </span>
                                    </div>

                                    {fw.pattern && <div className="curhat-fw-pattern">{fw.pattern}</div>}
                                    <p className="curhat-fw-preview">“{fw.starterDraft}”</p>
                                  </button>
                                );
                              })}
                            </div>

                            {selectedFramework && (
                              <div className="curhat-editor-section">
                                <div className="curhat-editor-head">
                                  <div>
                                    <span className="curhat-step-tag">
                                      {isIndo
                                        ? 'EDIT PESAN DENGAN BAHASAMU SENDIRI'
                                        : 'EDIT MESSAGE IN YOUR OWN VOICE'}
                                    </span>
                                    <p>
                                      {selectedFramework.whenItFits ||
                                        selectedFramework.impressionLabel}
                                    </p>
                                  </div>
                                  <span className="curhat-tone-indicator">{activeToneLabel}</span>
                                </div>

                                <div className="curhat-editor-grid">
                                  <div className="curhat-editor-left">
                                    <textarea
                                      aria-label={isIndo ? 'Edit balasan pesan' : 'Edit reply message'}
                                      className="curhat-draft-textarea"
                                      value={editedDraft}
                                      onChange={(e) => {
                                        setEditedDraft(e.target.value);
                                        setDeepEval(null);
                                      }}
                                    />

                                    <div className="curhat-editor-actions">
                                      <button
                                        type="button"
                                        className="primary-btn"
                                        disabled={!editedDraft.trim()}
                                        onClick={handleCopyAndContinue}
                                      >
                                        <Copy size={15} />
                                        {isIndo
                                          ? 'Salin Pesan & Siapkan Lanjutan'
                                          : 'Copy Message & Keep Chat Open'}
                                      </button>
                                      <button
                                        type="button"
                                        className="outline-btn small"
                                        disabled={!editedDraft.trim()}
                                        onClick={() => onSaveMessage(editedDraft)}
                                      >
                                        <Bookmark size={13} />
                                        {isIndo ? 'Simpan' : 'Save'}
                                      </button>
                                      <button
                                        type="button"
                                        className="outline-btn small"
                                        disabled={!editedDraft.trim() || deepEvalLoading}
                                        onClick={() => void handleRunDeepEval()}
                                      >
                                        <Sparkles size={13} />
                                        {deepEvalLoading
                                          ? isIndo
                                            ? 'Mengecek AI...'
                                            : 'Checking...'
                                          : isIndo
                                          ? 'Cek Mendalam AI'
                                          : 'AI Deep Check'}
                                      </button>
                                    </div>

                                    {deepEvalError && (
                                      <div className="scenario-ai-alert">
                                        <AlertTriangle size={14} />
                                        <span>{deepEvalError}</span>
                                      </div>
                                    )}
                                  </div>

                                  <div className="curhat-score-panel">
                                    <div className="score-meters-grid">
                                      <LiveScoreBar
                                        label={isIndo ? 'Skor Empati' : 'Empathy Score'}
                                        value={activeEmpathyScore}
                                      />
                                      <LiveScoreBar
                                        label={isIndo ? 'Skor Human / Alami' : 'Human Score'}
                                        value={activeHumanScore}
                                      />
                                    </div>

                                    <div className="evaluation-notes">
                                      <div>
                                        <b>{isIndo ? 'Yang sudah kuat' : 'Strengths'}</b>
                                        <p>{activeStrengths}</p>
                                      </div>
                                      <div>
                                        <b>{isIndo ? 'Saran penyesuaian' : 'Quick tip'}</b>
                                        <p>{activeTip}</p>
                                      </div>
                                    </div>

                                    {deepEval?.refinedDraft && (
                                      <div className="alt-card">
                                        <div className="alt-card-head">
                                          <b>
                                            {isIndo
                                              ? 'Saran penyempurnaan AI'
                                              : 'AI polish suggestion'}
                                          </b>
                                          <button
                                            type="button"
                                            className="text-btn"
                                            onClick={() => {
                                              setEditedDraft(deepEval.refinedDraft);
                                              setDeepEval(null);
                                            }}
                                          >
                                            {isIndo ? 'Pakai ke editor' : 'Use in editor'}
                                          </button>
                                        </div>
                                        <p>{deepEval.refinedDraft}</p>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* STAGE 5: SETELAH COPY — OBROLAN TETAP BERLANJUT */}
                  {stage === 'continuing' && (
                    <div className="curhat-continue-card">
                      <div className="curhat-continue-banner">
                        <CheckCircle2 size={20} />
                        <div>
                          <b>
                            {isIndo
                              ? 'Balasanmu sudah disalin — obrolan tetap terbuka!'
                              : 'Your reply is copied — conversation stays open!'}
                          </b>
                          <p>
                            {isIndo
                              ? 'Setelah kamu kirim pesan tadi, dia kemungkinan bakal balas lagi. NARA standby di sini untuk bantu putaran chat berikutnya.'
                              : 'Once you send your message, they will likely reply back. NARA stays ready right here for your next turn.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="outline-btn small"
                          onClick={() => setStage('frameworks')}
                        >
                          {isIndo ? 'Edit / salin ulang' : 'Re-edit reply'}
                        </button>
                      </div>

                      <div className="curhat-continue-grid">
                        {/* A. Dia sudah balas lagi */}
                        <div className="curhat-next-reply-box">
                          <div className="curhat-step-tag">
                            {isIndo
                              ? `LANJUT PUTARAN ${roundsHistory.length + 1} · TEMPEL BALASAN DIA`
                              : `CONTINUE ROUND ${roundsHistory.length + 1} · PASTE THEIR NEXT REPLY`}
                          </div>
                          <h3>
                            {isIndo
                              ? 'Dia sudah membalas pesanmu?'
                              : 'Did they reply back already?'}
                          </h3>
                          <p>
                            {isIndo
                              ? 'Tempel balasan terbarunya (atau unggah screenshot). NARA masih ingat hubungan & gayamu, jadi nggak perlu ulang dari awal.'
                              : 'Paste their newest reply or upload a screenshot. NARA remembers your relationship and style so you do not start over.'}
                          </p>

                          {nextPartnerImage && (
                            <div className="attachment-preview">
                              <img src={nextPartnerImage.url} alt="Follow-up screenshot" />
                              <div>
                                <b>{nextPartnerImage.name}</b>
                                <small>
                                  {isIndo ? 'Screenshot balasan terlampir' : 'Reply screenshot attached'}
                                </small>
                              </div>
                              <button
                                type="button"
                                className="icon-btn"
                                aria-label="Remove attachment"
                                onClick={() => setNextPartnerImage(null)}
                              >
                                <X size={15} />
                              </button>
                            </div>
                          )}

                          <textarea
                            aria-label={isIndo ? 'Tempel balasan terbaru dari dia' : 'Paste their latest reply'}
                            className="curhat-next-textarea"
                            value={nextPartnerReply}
                            onChange={(e) => setNextPartnerReply(e.target.value)}
                            placeholder={
                              isIndo
                                ? 'Contoh: "Iya nih sebenernya aku lagi bingung soal kerjaan juga, menurutmu gimana?"'
                                : 'e.g. "Yeah honestly I have been stressed about work too, what do you think?"'
                            }
                          />

                          <div className="curhat-next-actions">
                            <button
                              type="button"
                              className="outline-btn small"
                              onClick={() => followUpFileRef.current?.click()}
                            >
                              <Paperclip size={13} />
                              {isIndo ? 'Lampirkan screenshot' : 'Attach screenshot'}
                            </button>
                            <input
                              ref={followUpFileRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              hidden
                              onChange={(e) =>
                                validateAndReadImage(e.target.files?.[0], setNextPartnerImage)
                              }
                            />
                            <button
                              type="button"
                              className="primary-btn"
                              disabled={(!nextPartnerReply.trim() && !nextPartnerImage) || understandLoading}
                              onClick={handleStartNextReplyRound}
                            >
                              {isIndo ? 'Analisa Balasan Barunya' : 'Analyze New Reply'}
                              <ArrowRight size={15} />
                            </button>
                          </div>
                        </div>

                        {/* B. Diskusi / Tanya NARA sambil menunggu */}
                        <div className="curhat-coach-box">
                          <div className="curhat-step-tag">
                            {isIndo ? 'DISKUSI DENGAN NARA' : 'TALK IT THROUGH WITH NARA'}
                          </div>
                          <h3>
                            {isIndo
                              ? 'Mau tanya atau simulasi kemungkinan balasannya?'
                              : 'Want to ask NARA or prepare for their reaction?'}
                          </h3>

                          <div className="curhat-coach-chips">
                            {[
                              isIndo
                                ? 'Kira-kira dia bakal merespon seperti apa?'
                                : 'How might they react to my reply?',
                              isIndo
                                ? 'Kalau dia cuma balas singkat atau read aja, aku harus gimana?'
                                : 'What if they only send a brief reply or leave it on read?',
                              isIndo
                                ? 'Apakah balasanku tadi sudah aman dan tidak menekan?'
                                : 'Did my reply feel safe and low-pressure?'
                            ].map((prompt) => (
                              <button
                                key={prompt}
                                type="button"
                                className="curhat-hint-btn"
                                disabled={coachBusy}
                                onClick={() => void handleAskCoachFollowUp(prompt)}
                              >
                                {prompt}
                              </button>
                            ))}
                          </div>

                          {coachNotes.length > 0 && (
                            <div className="curhat-coach-thread">
                              {coachNotes.map((note) => (
                                <div
                                  key={note.id}
                                  className={`curhat-coach-msg ${note.role === 'user' ? 'is-user' : 'is-ai'}`}
                                >
                                  <span>{note.role === 'user' ? userName : 'NARA'}</span>
                                  <p>{note.text}</p>
                                </div>
                              ))}
                              {coachBusy && (
                                <div className="typing-row">
                                  <span>{isIndo ? 'NARA sedang berpikir...' : 'NARA is thinking...'}</span>
                                  <i />
                                  <i />
                                  <i />
                                </div>
                              )}
                            </div>
                          )}

                          <div className="curhat-custom-row">
                            <input
                              type="text"
                              aria-label={isIndo ? 'Tanya NARA soal kelanjutan chat ini' : 'Ask NARA about this conversation'}
                              value={coachInput}
                              onChange={(e) => setCoachInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && coachInput.trim()) {
                                  e.preventDefault();
                                  void handleAskCoachFollowUp();
                                }
                              }}
                              placeholder={
                                isIndo
                                  ? 'Tanyakan apa saja soal kelanjutan chat ini...'
                                  : 'Ask anything about how this chat might unfold...'
                              }
                            />
                            <button
                              type="button"
                              className="primary-btn small"
                              aria-label={isIndo ? 'Kirim ke NARA' : 'Send to NARA'}
                              disabled={!coachInput.trim() || coachBusy}
                              onClick={() => void handleAskCoachFollowUp()}
                            >
                              <Send size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* Secondary Open Chat Modes (Ask NARA / Improve Draft / Understand / Reflection) */
            <>
              {messages.length === 0 ? (
                <div className="chat-empty">
                  <div className="nara-avatar-large">
                    <NaraMascotIcon size={30} />
                  </div>
                  <h2>
                    {isIndo ? 'Apa yang ingin kamu diskusikan?' : 'What would you like to work through?'}
                  </h2>
                  <p>
                    {isIndo
                      ? 'Ajukan pertanyaan, tempel draf untuk diperhalus, atau refleksikan percakapanmu.'
                      : 'Ask a question, paste a draft to refine, or reflect on a conversation.'}
                  </p>
                  <div className="starter-label">{isIndo ? 'MULAI DARI SINI' : 'TRY A STARTING POINT'}</div>
                  <div className="starter-grid">
                    <button type="button" onClick={() => onChangeMode('Guided Response')}>
                      <HeartHandshake size={16} />
                      {isIndo ? 'Bantu saya balas chat curhat' : 'Help me reply to a curhat message'}
                      <ArrowUpRight size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void sendOpenChatMessage(
                          isIndo
                            ? 'Saya belum yakin bagaimana memahami nada pesan ini'
                            : 'I am not sure how to interpret the tone of this message'
                        )
                      }
                    >
                      <Brain size={16} />
                      {isIndo ? 'Bantu pahami maksud pesan' : 'Help me interpret a message'}
                      <ArrowUpRight size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void sendOpenChatMessage(
                          isIndo ? 'Bisakah kamu perhalus draf pesanku?' : 'Can you improve this draft?'
                        )
                      }
                    >
                      <WandSparkles size={16} />
                      {isIndo ? 'Perbaiki draf pesan saya' : 'Improve my draft'}
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="message-list">
                  {messages.map((m) => (
                    <div
                      className={`message-row ${m.role === 'user' ? 'from-user' : 'from-model'}`}
                      key={m.id}
                    >
                      <div
                        className={`message-avatar ${
                          m.role === 'model' ? 'nara-avatar' : 'user-message-avatar'
                        }`}
                      >
                        {m.role === 'model' ? (
                          <NaraMascotIcon size={16} />
                        ) : (
                          userName.slice(0, 1).toUpperCase()
                        )}
                      </div>
                      <div className="message-body">
                        <div className="message-author">
                          {m.role === 'model' ? 'NARA' : isIndo ? 'Kamu' : 'You'}
                          <span>
                            {new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', {
                              hour: '2-digit',
                              minute: '2-digit'
                            }).format(m.timestamp)}
                          </span>
                        </div>
                        {m.imageUrl && (
                          <img className="message-image" src={m.imageUrl} alt="User attachment" />
                        )}
                        <div className="message-text">{m.text}</div>
                        {m.role === 'model' && (
                          <div className="message-actions">
                            <button type="button" onClick={() => onCopyText(m.text)}>
                              <Copy size={13} />
                              {isIndo ? 'Salin' : 'Copy'}
                            </button>
                            <button type="button" onClick={() => onSaveMessage(m.text)}>
                              <Bookmark size={13} />
                              {isIndo ? 'Simpan' : 'Save'}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {openChatBusy && (
                    <div className="typing-row">
                      <div className="message-avatar nara-avatar">
                        <NaraMascotIcon size={16} />
                      </div>
                      <span>{isIndo ? 'NARA sedang berpikir...' : 'NARA is thinking...'}</span>
                      <i />
                      <i />
                      <i />
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Bottom Composer: visible in Guided Response intake AND in secondary open modes */}
        {(mode !== 'Guided Response' || stage === 'intake') && (
          <div className="composer-wrap">
            {pendingImage && (
              <div className="attachment-preview">
                <img src={pendingImage.url} alt="Preview" />
                <div>
                  <b>{pendingImage.name}</b>
                  <small>
                    {isIndo
                      ? 'Screenshot terlampir. Kirim untuk dianalisa NARA.'
                      : 'Screenshot attached. Send for NARA to analyze.'}
                  </small>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setPendingImage(null)}
                  aria-label="Remove image"
                >
                  <X size={16} />
                </button>
              </div>
            )}
            <div className="composer">
              <button
                type="button"
                className="attach-btn"
                onClick={() => fileRef.current?.click()}
                title={isIndo ? 'Lampirkan tangkapan layar' : 'Attach screenshot'}
                aria-label={isIndo ? 'Lampirkan gambar' : 'Attach image'}
              >
                <Paperclip size={19} />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                onChange={(e) => validateAndReadImage(e.target.files?.[0], setPendingImage)}
              />
              <textarea
                aria-label={
                  mode === 'Guided Response'
                    ? isIndo
                      ? 'Tempel pesan curhat yang diterima'
                      : 'Paste the received message'
                    : isIndo
                    ? 'Tulis pesan untuk NARA'
                    : 'Write a message to NARA'
                }
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (mode === 'Guided Response') {
                      handleStartCurhatFromIntake();
                    } else {
                      void sendOpenChatMessage();
                    }
                  }
                }}
                placeholder={
                  mode === 'Guided Response'
                    ? isIndo
                      ? 'Tempel chat curhat yang kamu terima di sini...'
                      : 'Paste the curhat or message you received here...'
                    : isIndo
                    ? 'Tulis pertanyaan atau tempel draf pesanmu...'
                    : 'Write your question or paste your draft...'
                }
                rows={1}
              />
              <button
                type="button"
                className="send-btn"
                disabled={
                  (mode === 'Guided Response' ? understandLoading : openChatBusy) ||
                  (!composerText.trim() && !pendingImage)
                }
                onClick={() => {
                  if (mode === 'Guided Response') {
                    handleStartCurhatFromIntake();
                  } else {
                    void sendOpenChatMessage();
                  }
                }}
                aria-label={isIndo ? 'Kirim' : 'Send'}
              >
                <Send size={17} />
              </button>
            </div>
            <div className="composer-foot">
              <span>
                <ShieldCheck size={12} />
                {isIndo
                  ? 'Hapus nama & detail pribadi sebelum berbagi tangkapan layar.'
                  : 'Remove names and private info before sharing screenshots.'}
              </span>
              <span>
                ↵ {isIndo ? 'Kirim' : 'Send'} · Shift + ↵ {isIndo ? 'Baris baru' : 'New line'}
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
