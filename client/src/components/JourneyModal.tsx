import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  Check,
  Copy,
  Lightbulb,
  MessageCircle,
  RefreshCw,
  Sparkles,
  WandSparkles,
  X
} from 'lucide-react';
import type { Lang } from '../data/scenarios';
import { journeyExamplePool, responseFrameworks } from '../data/empathyExercises';
import { evaluateMessageLive } from '../utils/empathyScorer';
import { LiveScoreBar } from './ScoreChecker';

export interface JourneyDraftData {
  situation: string;
  relationship: string;
  goal: string;
  facts: string;
  perspectives: string;
  selectedFramework?: string;
  humanizedDraft: string;
  reflection: string;
}

interface AiOption {
  tone: string;
  whenItFits: string;
  draft: string;
}

interface JourneyAssistResponse {
  perspectiveSummary: string;
  reviewFeedback?: string;
  suggestedFacts?: string;
  suggestedPerspectives?: string;
  options: AiOption[];
}

interface JourneyModalProps {
  lang: Lang;
  aiLanguage: string;
  preferredTone: string;
  initialStep: number;
  onClose: () => void;
  onSaveDraft: (text: string) => void;
  onCopyText: (text: string) => void;
  onOpenInNaraChat: (prompt: string) => void;
  onCompleteJourney: (entry: JourneyDraftData) => void;
}

const stageTitles = {
  en: [
    'Situation',
    'Understanding',
    'Response Frameworks',
    'Personalize Response',
    'Reflection'
  ],
  id: [
    'Situasi',
    'Pemahaman',
    'Respons',
    'Personalisasi Respons',
    'Refleksi'
  ]
};

const stageDescs = {
  en: [
    'Describe what is happening in your own words, or load a rotating example situation.',
    'Write your own understanding of facts, needs, and perspectives—and use NARA AI to explore or review and improve it.',
    'Choose a response framework that best fits your situation and goal.',
    'Personalize the message in your own voice—live Empathy & Human indicators update automatically.',
    'Reflect on what became clearer and what you want to carry forward.'
  ],
  id: [
    'Ceritakan situasimu sendiri, atau coba berbagai contoh situasi yang terus berganti.',
    'Tulis pemahamanmu sendiri soal fakta, kebutuhan, & sudut pandang—lalu gunakan Bantuan AI untuk menggali atau memeriksa & melengkapinya.',
    'Langsung pilih kerangka respons yang paling sesuai dengan situasi dan tujuanmu.',
    'Personalisasikan pesan dengan suaramu sendiri—indikator Skor Empati & Human otomatis tampil saat mengetik.',
    'Refleksikan pengalaman ini: apa yang menjadi lebih jelas dan apa yang kamu pelajari.'
  ]
};

function buildDeliveryAdvice(relationship: string, goal: string, lang: Lang): string[] {
  const rel = relationship.toLowerCase();
  const g = goal.toLowerCase();
  const isIndo = lang === 'id';

  const tips: string[] = [];

  if (isIndo) {
    if (rel.includes('rekan') || rel.includes('atasan') || rel.includes('colleague') || rel.includes('dosen')) {
      tips.push('Kirim di jam kerja atau saat agenda tidak terlalu padat agar pesan lebih mudah dibaca dengan tenang.');
    } else if (rel.includes('keluarga') || rel.includes('orang tua') || rel.includes('pasangan')) {
      tips.push('Jika topiknya sensitif, pertimbangkan mengobrol langsung atau telepon singkat setelah emosi sama-sama reda.');
    } else {
      tips.push('Pilih momen saat kamu tidak sedang terburu-buru atau emosi memuncak, lalu beri ruang tanpa menuntut balasan instan.');
    }

    if (g.includes('batas') || g.includes('tolak') || g.includes('boundary')) {
      tips.push('Sampaikan batasan secara jujur dan singkat tanpa meminta maaf berlebihan, lalu tawarkan alternatif hanya jika kamu memang sanggup.');
    } else if (g.includes('lurus') || g.includes('paham') || g.includes('konflik')) {
      tips.push('Awali dengan sudut pandang "aku merasa..." daripada menebak niat lawan bicara agar obrolan tetap terbuka.');
    } else {
      tips.push('Setelah mengirim pesan, biarkan lawan bicara merespons sesuai ritmenya dan hindari menumpuk chat susulan terlalu cepat.');
    }
  } else {
    if (rel.includes('colleague') || rel.includes('boss') || rel.includes('work')) {
      tips.push('Send during calm working hours so the recipient has mental bandwidth to read thoughtfully.');
    } else if (rel.includes('family') || rel.includes('partner')) {
      tips.push('For sensitive topics, consider a brief face-to-face chat or voice call once both sides feel settled.');
    } else {
      tips.push('Send when you feel grounded rather than rushed, and give space without pressuring an instant reply.');
    }

    if (g.includes('boundary') || g.includes('no')) {
      tips.push('Keep your boundary clear and kind without over-apologizing, offering alternatives only if genuinely realistic.');
    } else {
      tips.push('Lead with calm "I noticed / I feel" observations instead of assuming motives so dialogue stays open.');
    }
  }

  return tips;
}

export function JourneyModal({
  lang,
  aiLanguage,
  preferredTone,
  initialStep,
  onClose,
  onSaveDraft,
  onCopyText,
  onOpenInNaraChat,
  onCompleteJourney
}: JourneyModalProps) {
  const isIndo = lang === 'id';
  const [step, setStep] = useState(Math.max(0, Math.min(4, initialStep)));
  const [exampleIdx, setExampleIdx] = useState(() => Math.floor(Math.random() * journeyExamplePool.length));
  const [data, setData] = useState<JourneyDraftData>({
    situation: '',
    relationship: isIndo ? 'Teman' : 'Friend',
    goal: isIndo ? 'Memahami situasi & menjaga hubungan' : 'Understand better & keep connection',
    facts: '',
    perspectives: '',
    selectedFramework: '',
    humanizedDraft: '',
    reflection: ''
  });

  const [aiResult, setAiResult] = useState<JourneyAssistResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [appliedAiSuggestions, setAppliedAiSuggestions] = useState(false);

  const updateField = <K extends keyof JourneyDraftData>(key: K, value: JourneyDraftData[K]) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  const currentExample = journeyExamplePool[exampleIdx % journeyExamplePool.length];

  const loadRotatingExample = () => {
    const picked = journeyExamplePool[exampleIdx % journeyExamplePool.length];
    setData((prev) => ({
      ...prev,
      situation: picked.situation[lang],
      relationship: picked.relationship[lang],
      goal: picked.goal[lang],
      facts: picked.facts[lang],
      perspectives: picked.perspectives[lang]
    }));
    setExampleIdx((i) => (i + 1) % journeyExamplePool.length);
  };

  const runUnderstandingAi = async (assistMode: 'explore' | 'review') => {
    if (!data.situation.trim() || aiLoading) return;
    setAiLoading(true);
    setAiError('');
    setAppliedAiSuggestions(false);
    try {
      const response = await fetch('/api/journey-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          situation: data.situation,
          facts: data.facts,
          perspectives: data.perspectives,
          relationship: data.relationship,
          goal: data.goal,
          tone: preferredTone,
          assistMode,
          language:
            aiLanguage === 'Follow my language'
              ? isIndo
                ? 'Indonesian'
                : 'English'
              : aiLanguage
        })
      });
      const raw = await response.text();
      let resData: Partial<JourneyAssistResponse> & { error?: string } = {};
      try {
        resData = raw ? JSON.parse(raw) : {};
      } catch {
        resData = {};
      }
      if (!response.ok) {
        throw new Error(
          resData.error || (isIndo ? 'Gagal mendapatkan bantuan AI.' : 'Could not load AI assistance.')
        );
      }
      setAiResult({
        perspectiveSummary: resData.perspectiveSummary || '',
        reviewFeedback: resData.reviewFeedback || '',
        suggestedFacts: resData.suggestedFacts || '',
        suggestedPerspectives: resData.suggestedPerspectives || '',
        options: Array.isArray(resData.options) ? resData.options : []
      });
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : isIndo
          ? 'Gagal terhubung ke Gemini.'
          : 'Could not reach Gemini.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const applyAiUnderstanding = () => {
    if (!aiResult) return;
    setData((prev) => ({
      ...prev,
      facts: aiResult.suggestedFacts?.trim() || prev.facts,
      perspectives: aiResult.suggestedPerspectives?.trim() || prev.perspectives
    }));
    setAppliedAiSuggestions(true);
  };

  const chooseFrameworkForPersonalize = (frameworkLabel: string, starterDraft: string) => {
    setData((prev) => ({
      ...prev,
      selectedFramework: frameworkLabel,
      humanizedDraft: starterDraft
    }));
    setStep(3);
  };

  const liveScore = useMemo(
    () => evaluateMessageLive(data.humanizedDraft, lang),
    [data.humanizedDraft, lang]
  );

  const deliveryTips = useMemo(
    () => buildDeliveryAdvice(data.relationship, data.goal, lang),
    [data.relationship, data.goal, lang]
  );

  const handleContinueToChat = () => {
    const prompt = isIndo
      ? `Saya sedang menjalani My Journey.\nSituasi: ${data.situation || '-'}\nFakta: ${data.facts || '-'}\nKemungkinan perspektif: ${data.perspectives || '-'}\nTujuan komunikasi: ${data.goal}\nBantu saya memahami situasi ini.`
      : `I am working through My Journey.\nSituation: ${data.situation || '-'}\nFacts: ${data.facts || '-'}\nPossible perspectives: ${data.perspectives || '-'}\nGoal: ${data.goal}\nPlease help me understand this situation.`;
    onClose();
    onOpenInNaraChat(prompt);
  };

  const handleFinish = () => {
    onCompleteJourney(data);
  };

  const hasUserUnderstanding = Boolean(data.facts.trim() || data.perspectives.trim());

  return (
    <div className="modal-backdrop">
      <div className="journey-modal journey-modal-wide">
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <div className="eyebrow">
          {isIndo ? `PERJALANAN SAYA · TAHAP ${step + 1} / 5` : `MY JOURNEY · STEP ${step + 1} / 5`}
        </div>

        <div className="modal-stage-progress">
          {stageTitles[lang].map((_, i) => (
            <i key={i} className={i <= step ? 'filled' : ''} />
          ))}
        </div>

        <h2>{stageTitles[lang][step]}</h2>
        <p>{stageDescs[lang][step]}</p>

        {/* STEP 0: SITUATION */}
        {step === 0 && (
          <div className="journey-step-body">
            <div className="journey-example-bar">
              <span>
                {isIndo ? 'Inspirasi situasi (berganti otomatis):' : 'Situation inspiration (rotates):'}
              </span>
              <button type="button" className="text-btn" onClick={loadRotatingExample}>
                <RefreshCw size={13} />
                {isIndo
                  ? `Muat contoh: ${currentExample.label.id}`
                  : `Load example: ${currentExample.label.en}`}
              </button>
            </div>

            <div className="journey-field-grid">
              <div className="journey-field">
                <label>{isIndo ? 'Hubungan' : 'Relationship'}</label>
                <input
                  value={data.relationship}
                  onChange={(e) => updateField('relationship', e.target.value)}
                  placeholder={isIndo ? 'Misal: Teman, Rekan kerja, Keluarga' : 'e.g. Friend, Colleague, Family'}
                />
              </div>
              <div className="journey-field">
                <label>{isIndo ? 'Tujuanmu' : 'Your goal'}</label>
                <input
                  value={data.goal}
                  onChange={(e) => updateField('goal', e.target.value)}
                  placeholder={isIndo ? 'Apa yang ingin kamu capai?' : 'What outcome matters most?'}
                />
              </div>
            </div>

            <div className="journey-field">
              <label>{isIndo ? 'Ceritakan situasinya' : 'Describe what is happening'}</label>
              <textarea
                className="journey-textarea"
                value={data.situation}
                onChange={(e) => updateField('situation', e.target.value)}
                placeholder={currentExample.situation[lang]}
              />
            </div>
          </div>
        )}

        {/* STEP 1: UNDERSTANDING (With Self-Write Columns + AI Explore/Review Helper) */}
        {step === 1 && (
          <div className="journey-step-body">
            <div className="journey-field">
              <label>{isIndo ? '1. Fakta yang benar-benar terjadi' : '1. Observable facts (what actually happened)'}</label>
              <textarea
                className="journey-textarea compact"
                value={data.facts}
                onChange={(e) => updateField('facts', e.target.value)}
                placeholder={
                  isIndo
                    ? 'Tuliskan hal yang terlihat jelas tanpa menebak niat orang lain...'
                    : 'Note only what happened directly, without guessing hidden motives...'
                }
              />
            </div>
            <div className="journey-field">
              <label>
                {isIndo
                  ? '2. Pemahamanmu: kebutuhan & kemungkinan sudut pandang'
                  : '2. Your understanding: needs & possible perspectives'}
              </label>
              <textarea
                className="journey-textarea compact"
                value={data.perspectives}
                onChange={(e) => updateField('perspectives', e.target.value)}
                placeholder={
                  isIndo
                    ? 'Kemungkinan apa yang sedang ia hadapi? Apa kebutuhan yang ingin kamu jaga?'
                    : 'What pressures might they be facing? What need matters to you right now?'
                }
              />
            </div>

            <div className="journey-ai-assist-box">
              <div className="journey-ai-assist-head">
                <div>
                  <div className="eyebrow">
                    <Sparkles size={12} /> {isIndo ? 'BANTUAN AI PEMAHAMAN' : 'AI UNDERSTANDING ASSISTANT'}
                  </div>
                  <small>
                    {isIndo
                      ? 'Gunakan AI untuk membantu menggali fakta, kebutuhan & sudut pandang, atau memeriksa & melengkapi catatan pemahamanmu di atas.'
                      : 'Ask AI to help explore facts, needs & perspectives, or review and refine what you wrote above.'}
                  </small>
                </div>
              </div>

              <div className="journey-ai-controls">
                <button
                  type="button"
                  className="outline-btn small"
                  disabled={aiLoading || !data.situation.trim()}
                  onClick={() => runUnderstandingAi('explore')}
                >
                  <Sparkles size={13} />
                  {aiLoading
                    ? isIndo
                      ? 'Memproses...'
                      : 'Working...'
                    : isIndo
                    ? 'Bantu Gali Fakta & Perspektif (AI)'
                    : 'Explore Facts & Perspectives (AI)'}
                </button>
                <button
                  type="button"
                  className="primary-btn small"
                  disabled={aiLoading || !data.situation.trim() || !hasUserUnderstanding}
                  onClick={() => runUnderstandingAi('review')}
                >
                  <WandSparkles size={13} />
                  {aiLoading
                    ? isIndo
                      ? 'Memeriksa...'
                      : 'Checking...'
                    : isIndo
                    ? 'Periksa & Perbaiki Pemahamanku (AI)'
                    : 'Review & Enhance My Notes (AI)'}
                </button>
                <button type="button" className="text-btn" onClick={handleContinueToChat}>
                  <MessageCircle size={13} />
                  {isIndo ? 'Diskusikan di Tanya NARA' : 'Open in Ask NARA'}
                </button>
              </div>

              {!data.situation.trim() && (
                <p className="journey-muted-note">
                  {isIndo
                    ? 'Isi situasi di Tahap 1 terlebih dahulu agar Bantuan AI dapat bekerja.'
                    : 'Fill in your situation in Step 1 first so AI can assist.'}
                </p>
              )}

              {aiError && (
                <div className="scenario-ai-alert">
                  <AlertTriangle size={15} />
                  <span>{aiError}</span>
                </div>
              )}

              {aiResult && (
                <div className="journey-ai-results">
                  <div className="journey-reflection">
                    <Lightbulb size={18} />
                    <div>
                      <b>{isIndo ? 'Analisis Pemahaman AI' : 'AI Understanding Review'}</b>
                      <p>{aiResult.perspectiveSummary}</p>
                      {aiResult.reviewFeedback && (
                        <p className="journey-review-note">
                          <b>{isIndo ? 'Masukan / Perbaikan: ' : 'Suggestions: '}</b>
                          {aiResult.reviewFeedback}
                        </p>
                      )}
                    </div>
                  </div>

                  {(aiResult.suggestedFacts || aiResult.suggestedPerspectives) && (
                    <div className="alt-card">
                      <div className="alt-card-head">
                        <b>{isIndo ? 'Saran Fakta & Perspektif yang Disempurnakan' : 'Suggested / Refined Notes'}</b>
                        <button
                          type="button"
                          className="text-btn"
                          onClick={applyAiUnderstanding}
                        >
                          <Check size={13} />
                          {appliedAiSuggestions
                            ? isIndo
                              ? 'Sudah Diterapkan ✓'
                              : 'Applied ✓'
                            : isIndo
                            ? 'Tambahkan ke Kolomku'
                            : 'Apply to My Notes'}
                        </button>
                      </div>
                      {aiResult.suggestedFacts && (
                        <p>
                          <b>{isIndo ? 'Fakta: ' : 'Facts: '}</b>
                          {aiResult.suggestedFacts}
                        </p>
                      )}
                      {aiResult.suggestedPerspectives && (
                        <p>
                          <b>{isIndo ? 'Kebutuhan & Perspektif: ' : 'Needs & Perspectives: '}</b>
                          {aiResult.suggestedPerspectives}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: RESPONSE FRAMEWORKS (Directly after Understanding) */}
        {step === 2 && (
          <div className="journey-step-body">
            {aiResult?.options?.length ? (
              <div className="journey-framework-group">
                <div className="eyebrow">
                  {isIndo ? 'KERANGKA REKOMENDASI SESUAI SITUASIMU' : 'TAILORED FRAMEWORKS FOR YOUR SITUATION'}
                </div>
                <div className="journey-draft-options">
                  {aiResult.options.map((opt, idx) => (
                    <div
                      className={`alt-card ${data.selectedFramework === opt.tone ? 'chosen-framework' : ''}`}
                      key={`ai-fw-${idx}`}
                    >
                      <div className="alt-card-head">
                        <b>{opt.tone}</b>
                        <button
                          type="button"
                          className="text-btn"
                          onClick={() => chooseFrameworkForPersonalize(opt.tone, opt.draft)}
                        >
                          {isIndo ? 'Pilih kerangka ini' : 'Use framework'}
                          <ArrowRight size={13} />
                        </button>
                      </div>
                      <small className="draft-fit-note">{opt.whenItFits}</small>
                      <p>{opt.draft}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="journey-framework-group">
              <div className="eyebrow">
                {isIndo ? 'KERANGKA RESPON YANG BISA DIGUNAKAN' : 'RESPONSE FRAMEWORKS'}
              </div>
              <div className="journey-draft-options">
                {responseFrameworks.map((fw) => (
                  <div
                    className={`alt-card ${
                      data.selectedFramework === fw.name[lang] ? 'chosen-framework' : ''
                    }`}
                    key={fw.id}
                  >
                    <div className="alt-card-head">
                      <b>{fw.name[lang]}</b>
                      <button
                        type="button"
                        className="text-btn"
                        onClick={() => chooseFrameworkForPersonalize(fw.name[lang], fw.template[lang])}
                      >
                        {isIndo ? 'Pilih kerangka ini' : 'Use framework'}
                        <ArrowRight size={13} />
                      </button>
                    </div>
                    <span className="framework-pattern-pill">{fw.pattern[lang]}</span>
                    <small className="draft-fit-note">{fw.whenItFits[lang]}</small>
                    <p>{fw.template[lang]}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: PERSONALIZE RESPONSE */}
        {step === 3 && (
          <div className="journey-step-body">
            {data.selectedFramework && (
              <div className="journey-example-bar">
                <span>
                  {isIndo ? 'Kerangka terpilih:' : 'Chosen framework:'} <b>{data.selectedFramework}</b>
                </span>
                <button type="button" className="text-btn" onClick={() => setStep(2)}>
                  {isIndo ? 'Ganti kerangka' : 'Switch framework'}
                </button>
              </div>
            )}

            <div className="journey-field">
              <label>
                {isIndo
                  ? 'Personalisasikan kerangka dengan gaya bahasamu sendiri'
                  : 'Personalize the framework so it sounds genuinely like you'}
              </label>
              <textarea
                className="journey-textarea"
                value={data.humanizedDraft}
                onChange={(e) => updateField('humanizedDraft', e.target.value)}
                placeholder={
                  isIndo
                    ? 'Edit kata-katanya agar terasa tulus, hangat, dan alami sesuai gaya bicaramu...'
                    : 'Adjust the wording until it feels honest, warm, and natural in your own voice...'
                }
              />
            </div>

            <div className="evaluation-result-box">
              <div className="evaluation-tone-row">
                <span className="eyebrow">
                  {isIndo ? 'INDIKATOR LANGSUNG (OTOMATIS)' : 'LIVE INDICATORS (AUTOMATIC)'}
                </span>
                <span className="evaluation-tone-badge">{liveScore.toneLabel}</span>
              </div>
              <div className="score-meters-grid">
                <LiveScoreBar
                  label={isIndo ? 'Skor Empati' : 'Empathy Score'}
                  value={liveScore.empathyScore}
                />
                <LiveScoreBar
                  label={isIndo ? 'Skor Human / Alami' : 'Human Score'}
                  value={liveScore.humanScore}
                />
              </div>
              <div className="evaluation-notes">
                <div>
                  <b>{isIndo ? 'Kelebihan draf' : 'Strengths'}</b>
                  <p>{liveScore.strengths}</p>
                </div>
                <div>
                  <b>{isIndo ? 'Catatan cepat' : 'Quick note'}</b>
                  <p>{liveScore.tip}</p>
                </div>
              </div>
            </div>

            {data.humanizedDraft.trim() && (
              <div className="journey-final-actions">
                <button
                  type="button"
                  className="outline-btn small"
                  onClick={() => onCopyText(data.humanizedDraft)}
                >
                  <Copy size={13} />
                  {isIndo ? 'Salin pesan' : 'Copy'}
                </button>
                <button
                  type="button"
                  className="outline-btn small"
                  onClick={() => onSaveDraft(data.humanizedDraft)}
                >
                  <Bookmark size={13} />
                  {isIndo ? 'Simpan ke Koleksi' : 'Save'}
                </button>
              </div>
            )}

            <div className="journey-reflection">
              <Lightbulb size={18} />
              <div>
                <b>{isIndo ? 'Saran untuk merespons' : 'Tips for delivering your response'}</b>
                <ul className="delivery-tips-list">
                  {deliveryTips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: REFLECTION */}
        {step === 4 && (
          <div className="journey-step-body">
            <div className="journey-reflection">
              <Lightbulb size={20} />
              <p>
                {isIndo
                  ? 'Tidak ada komunikasi yang harus sempurna. Yang terpenting adalah kejujuran, rasa hormat, dan apa yang kamu pelajari dari proses ini.'
                  : 'Thoughtful communication is not about perfection—it is about clarity, care, and what you notice along the way.'}
              </p>
            </div>
            <div className="journey-field">
              <label>
                {isIndo
                  ? 'Refleksi pribadi: apa yang paling kamu pelajari?'
                  : 'Personal reflection: what became clearer?'}
              </label>
              <textarea
                className="journey-textarea"
                value={data.reflection}
                onChange={(e) => updateField('reflection', e.target.value)}
                placeholder={
                  isIndo
                    ? 'Contoh: Aku sadar sebelumnya aku langsung mengira ia marah, padahal aku belum menanyakan kabarnya...'
                    : 'Example: I noticed I jumped to assuming they were upset before checking in...'
                }
              />
            </div>
          </div>
        )}

        <div className="modal-footer">
          <button type="button" className="text-btn" onClick={onClose}>
            {isIndo ? 'Tutup' : 'Close'}
          </button>
          <div>
            {step > 0 && (
              <button type="button" className="outline-btn" onClick={() => setStep((s) => s - 1)}>
                {isIndo ? 'Kembali' : 'Back'}
              </button>
            )}
            <button
              type="button"
              className="primary-btn"
              onClick={() => (step === 4 ? handleFinish() : setStep((s) => s + 1))}
            >
              {step === 4 ? (
                <>
                  <Check size={14} />
                  {isIndo ? 'Selesaikan Perjalanan' : 'Complete Journey'}
                </>
              ) : (
                <>
                  {isIndo ? 'Lanjutkan' : 'Continue'}
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
