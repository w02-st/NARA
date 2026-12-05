import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  Eye,
  Gauge,
  HeartHandshake,
  Lightbulb,
  MessageCircle,
  RefreshCw,
  Sparkles,
  XCircle
} from 'lucide-react';
import type { Lang } from '../data/scenarios';
import {
  empathyExercisesByLang,
  type EmpathyExerciseCase,
  type EmpathyLabType
} from '../data/empathyExercises';

interface EmpathyLabProps {
  lang: Lang;
  aiLanguage: string;
  onCompletePractice: (practiceKey: string) => void;
  onOpenScoreWithDraft?: (draft: string, contextNote: string) => void;
}

const labTabs: Array<{
  type: EmpathyLabType;
  icon: typeof HeartHandshake;
  tag: { en: string; id: string };
  mechanicLabel: { en: string; id: string };
  title: { en: string; id: string };
  desc: { en: string; id: string };
}> = [
  {
    type: 'choose-response',
    icon: HeartHandshake,
    tag: { en: 'DIALOGUE REACTION', id: 'REAKSI DIALOG' },
    mechanicLabel: { en: 'Pick a reply & see how they react', id: 'Pilih balasan & lihat reaksi lawan bicara' },
    title: { en: 'Choose the Thoughtful Response', id: 'Pilih Respons Terbaik' },
    desc: {
      en: 'Test different reply styles in realistic chats and observe how the other person responds.',
      id: 'Uji berbagai gaya balasan di situasi nyata dan lihat langsung reaksi emosional lawan bicara.'
    }
  },
  {
    type: 'beyond-words',
    icon: Eye,
    tag: { en: 'SUBTEXT DECODER', id: 'DETEKSI TERSIRAT' },
    mechanicLabel: { en: 'Multi-select grounded vs false clues', id: 'Pilih banyak sinyal wajar vs asumsi' },
    title: { en: 'Look Beyond the Words', id: 'Baca di Balik Kata' },
    desc: {
      en: 'Decode possible unspoken feelings and separate grounded clues from hasty assumptions.',
      id: 'Pilah kemungkinan perasaan yang masuk akal dari tebakan berlebihan di balik ucapan singkat.'
    }
  },
  {
    type: 'active-listening',
    icon: MessageCircle,
    tag: { en: '2-PART BUILDER', id: 'SUSUN 2 BAGIAN' },
    mechanicLabel: { en: 'Pair Validation + Open Question', id: 'Gabungkan Validasi + Tanya Terbuka' },
    title: { en: 'Active Listening Practice', id: 'Latihan Mendengarkan Aktif' },
    desc: {
      en: 'Build a two-part listening reply: first validate feelings, then ask an open question.',
      id: 'Rangkai respons dua tahap: validasi perasaan lebih dulu lalu lanjutkan dengan pertanyaan terbuka.'
    }
  },
  {
    type: 'spot-assumptions',
    icon: Brain,
    tag: { en: 'FACT CLASSIFIER', id: 'PILAH FAKTA' },
    mechanicLabel: { en: 'Classify Fact / Assumption / Unknown', id: 'Kelompokkan Fakta / Asumsi / Belum Tahu' },
    title: { en: 'Spot the Assumptions', id: 'Kenali Asumsi' },
    desc: {
      en: 'Classify statements into observable Facts, Assumptions, or Unknowns before reacting.',
      id: 'Latih kejernihan berpikir dengan membedakan Fakta, Asumsi, dan Hal yang Belum Diketahui.'
    }
  }
];

function buildFallbackValidationParts(exercise: EmpathyExerciseCase) {
  return exercise.options.map((opt, idx) => ({
    id: `v-${opt.id || idx}`,
    label: opt.label,
    text: opt.text,
    isBest: Boolean(opt.isBest),
    feedback: opt.feedback
  }));
}

export function EmpathyLab({
  lang,
  aiLanguage,
  onCompletePractice,
  onOpenScoreWithDraft
}: EmpathyLabProps) {
  const isIndo = lang === 'id';
  const [selectedLab, setSelectedLab] = useState<EmpathyLabType | null>(null);
  const [caseIndexByTab, setCaseIndexByTab] = useState<Record<EmpathyLabType, number>>({
    'choose-response': 0,
    'beyond-words': 0,
    'active-listening': 0,
    'spot-assumptions': 0
  });
  const [aiCasesByTab, setAiCasesByTab] = useState<Partial<Record<EmpathyLabType, EmpathyExerciseCase[]>>>({});
  const [seenTitles, setSeenTitles] = useState<string[]>([]);

  // Lab 1: choose-response state
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  // Lab 2: beyond-words multi-select decoder state
  const [selectedClues, setSelectedClues] = useState<string[]>([]);
  const [cluesChecked, setCluesChecked] = useState(false);

  // Lab 3: active-listening 2-part builder state
  const [pickedValidationId, setPickedValidationId] = useState<string | null>(null);
  const [pickedQuestionId, setPickedQuestionId] = useState<string | null>(null);
  const [listeningChecked, setListeningChecked] = useState(false);

  // Lab 4: spot-assumptions classifier state
  const [assumptionGuesses, setAssumptionGuesses] = useState<Record<string, 'fact' | 'assumption' | 'unknown'>>({});
  const [assumptionsChecked, setAssumptionsChecked] = useState(false);

  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState('');
  const [completedCount, setCompletedCount] = useState(0);

  const dailyFeaturedLab: EmpathyLabType = useMemo(() => {
    const dayIdx = new Date().getDate() % labTabs.length;
    return labTabs[dayIdx].type;
  }, []);

  const currentTabMeta = selectedLab ? labTabs.find((t) => t.type === selectedLab)! : null;

  const casePool = useMemo(() => {
    if (!selectedLab) return [];
    const builtIn = empathyExercisesByLang[lang][selectedLab];
    const generated = aiCasesByTab[selectedLab] || [];
    return [...generated, ...builtIn];
  }, [lang, selectedLab, aiCasesByTab]);

  const currentIndex = selectedLab && casePool.length ? caseIndexByTab[selectedLab] % casePool.length : 0;
  const activeCase = selectedLab && casePool.length ? casePool[currentIndex] : null;

  const resetInteractionState = () => {
    setSelectedOptionId(null);
    setSelectedClues([]);
    setCluesChecked(false);
    setPickedValidationId(null);
    setPickedQuestionId(null);
    setListeningChecked(false);
    setAssumptionGuesses({});
    setAssumptionsChecked(false);
    setGenError('');
  };

  const enterLab = (type: EmpathyLabType) => {
    setSelectedLab(type);
    resetInteractionState();
  };

  const handleBackToLobby = () => {
    setSelectedLab(null);
    resetInteractionState();
  };

  const handleNextCase = () => {
    if (!selectedLab || !casePool.length) return;
    if (activeCase?.title) {
      setSeenTitles((prev) => (prev.includes(activeCase.title) ? prev : [...prev, activeCase.title]));
    }
    setCaseIndexByTab((prev) => ({
      ...prev,
      [selectedLab]: (prev[selectedLab] + 1) % casePool.length
    }));
    resetInteractionState();
  };

  const handleGenerateFreshAiCase = async () => {
    if (!selectedLab || genLoading) return;
    setGenLoading(true);
    setGenError('');
    const seen = Array.from(new Set([...seenTitles, ...casePool.map((c) => c.title)]));
    try {
      const response = await fetch('/api/empathy-practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          labType: selectedLab,
          language:
            aiLanguage === 'Follow my language'
              ? isIndo
                ? 'Indonesian'
                : 'English'
              : aiLanguage,
          seenPrompts: seen
        })
      });
      const raw = await response.text();
      let resData: Partial<EmpathyExerciseCase> & { error?: string } = {};
      try {
        resData = raw ? JSON.parse(raw) : {};
      } catch {
        resData = {};
      }
      if (!response.ok) {
        throw new Error(
          resData.error ||
            (isIndo ? 'Gagal membuat studi kasus baru dari AI.' : 'Could not generate a fresh AI case.')
        );
      }
      if (!resData.title || !Array.isArray(resData.options) || resData.options.length === 0) {
        throw new Error(isIndo ? 'Format soal AI tidak lengkap. Coba lagi.' : 'Incomplete AI exercise returned.');
      }

      const normalizedOptions = resData.options.map((opt, idx) => {
        const rawCat = String(opt.category || opt.label || '').toLowerCase();
        const normalizedCat: 'fact' | 'assumption' | 'unknown' | undefined =
          rawCat.includes('fact') || rawCat.includes('fakta')
            ? 'fact'
            : rawCat.includes('assumption') || rawCat.includes('asumsi')
            ? 'assumption'
            : rawCat.includes('unknown') || rawCat.includes('belum')
            ? 'unknown'
            : undefined;
        const scoreEmpathy = Number(opt.empathyScore) || 70;
        return {
          id: opt.id || `opt-${idx}`,
          label: opt.label || `${isIndo ? 'Opsi' : 'Option'} ${idx + 1}`,
          text: opt.text || '',
          empathyScore: scoreEmpathy,
          humanScore: Number(opt.humanScore) || 70,
          feedback: opt.feedback || '',
          isBest: Boolean(opt.isBest),
          grounded: Boolean(opt.isBest) || scoreEmpathy >= 75,
          partnerReaction: opt.partnerReaction,
          category: normalizedCat
        };
      });

      const newCase: EmpathyExerciseCase = {
        id: `ai-${Date.now()}`,
        labType: selectedLab,
        title: resData.title,
        context: resData.context || '',
        quote: resData.quote || '',
        partnerName: resData.partnerName || (isIndo ? 'Teman' : 'Partner'),
        options: normalizedOptions
      };

      setAiCasesByTab((prev) => ({
        ...prev,
        [selectedLab]: [newCase, ...(prev[selectedLab] || [])]
      }));
      setCaseIndexByTab((prev) => ({ ...prev, [selectedLab]: 0 }));
      setSeenTitles((prev) => [...prev, newCase.title]);
      resetInteractionState();
    } catch (err) {
      setGenError(
        err instanceof Error
          ? err.message
          : isIndo
          ? 'Gagal terhubung ke Gemini.'
          : 'Could not reach Gemini.'
      );
    } finally {
      setGenLoading(false);
    }
  };

  const categoryLabel = (cat: 'fact' | 'assumption' | 'unknown') => {
    if (isIndo) {
      if (cat === 'fact') return 'Fakta';
      if (cat === 'assumption') return 'Asumsi';
      return 'Belum Diketahui';
    }
    if (cat === 'fact') return 'Fact';
    if (cat === 'assumption') return 'Assumption';
    return 'Unknown';
  };

  // LOBBY VIEW (Pick an interactive game)
  if (!selectedLab || !activeCase || !currentTabMeta) {
    const featuredMeta = labTabs.find((l) => l.type === dailyFeaturedLab) || labTabs[0];
    return (
      <section className="page-content">
        <div className="page-title-row">
          <div>
            <div className="eyebrow">EMPATHY LAB · INTERACTIVE TRAINING</div>
            <h1>{isIndo ? 'Berlatih melihat sudut pandang lain' : 'Practice seeing another perspective'}</h1>
            <p className="subheading">
              {isIndo
                ? 'Pilih jenis latihan empati di bawah ini. Setiap modul membuka ruang studi kasus interaktif dengan mekanik yang berbeda.'
                : 'Choose an empathy module below. Each opens a dedicated interactive case studio tailored to that skill.'}
            </p>
          </div>
          <div className="empathy-session-pill">
            <Sparkles size={14} />
            <span>
              {completedCount} {isIndo ? 'latihan selesai' : 'completed'}
            </span>
          </div>
        </div>

        <div className="empathy-lobby-grid">
          {labTabs.map((tab, i) => {
            const Icon = tab.icon;
            const totalCases = (aiCasesByTab[tab.type]?.length || 0) + empathyExercisesByLang[lang][tab.type].length;
            return (
              <button
                key={tab.type}
                type="button"
                className="empathy-lobby-card"
                onClick={() => enterLab(tab.type)}
              >
                <div className="empathy-lobby-top">
                  <div className={`feature-icon f-${i}`}>
                    <Icon size={21} />
                  </div>
                  <span className="eyebrow">{tab.tag[lang]}</span>
                </div>
                <h3>{tab.title[lang]}</h3>
                <p>{tab.desc[lang]}</p>
                <div className="empathy-lobby-meta">
                  <span>{tab.mechanicLabel[lang]}</span>
                </div>
                <div className="empathy-lobby-foot">
                  <span>
                    {totalCases} {isIndo ? 'studi kasus siap' : 'cases ready'}
                  </span>
                  <b>
                    {isIndo ? 'Mulai latihan' : 'Start practice'} <ArrowRight size={14} />
                  </b>
                </div>
              </button>
            );
          })}
        </div>

        <div className="panel challenge-panel">
          <div className="challenge-icon">
            <Lightbulb size={21} />
          </div>
          <div>
            <div className="eyebrow">{isIndo ? 'LATIHAN HARIAN' : 'DAILY PRACTICE'}</div>
            <h2>{featuredMeta.title[lang]}</h2>
            <p>
              {isIndo
                ? 'Luangkan 2 menit untuk melatih kepekaan emosi lewat studi kasus terbaru hari ini—studi kasus selalu bisa diperbarui agar tidak membosankan.'
                : 'Spend 2 minutes practicing emotional attunement with today’s rotating case—refresh or generate new cases anytime.'}
            </p>
          </div>
          <button type="button" className="primary-btn" onClick={() => enterLab(featuredMeta.type)}>
            {isIndo ? 'Buka latihan hari ini' : 'Start today’s practice'} <ArrowRight size={15} />
          </button>
        </div>
      </section>
    );
  }

  // DEDICATED EXERCISE VIEW
  const selectedOption = activeCase.options.find((o) => o.id === selectedOptionId);

  const toggleClue = (id: string) => {
    setCluesChecked(false);
    setSelectedClues((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCheckClues = () => {
    setCluesChecked(true);
    setCompletedCount((c) => c + 1);
    onCompletePractice(`beyond-words-${activeCase.id}`);
  };

  const validationList = activeCase.validationParts?.length
    ? activeCase.validationParts
    : buildFallbackValidationParts(activeCase);
  const questionList = activeCase.questionParts || [];
  const chosenValidation = validationList.find((v) => v.id === pickedValidationId);
  const chosenQuestion = questionList.find((q) => q.id === pickedQuestionId);
  const assembledListeningReply = [chosenValidation?.text, chosenQuestion?.text].filter(Boolean).join(' ');

  const handleCheckListening = () => {
    setListeningChecked(true);
    setCompletedCount((c) => c + 1);
    onCompletePractice(`active-listening-${activeCase.id}`);
  };

  const allAssumptionsPicked = activeCase.options.every((opt) => Boolean(assumptionGuesses[opt.id]));
  const correctAssumptionsCount = activeCase.options.filter(
    (opt) => assumptionGuesses[opt.id] === opt.category
  ).length;

  const groundedCorrectCount = activeCase.options.filter(
    (opt) => Boolean(opt.grounded ?? opt.isBest) === selectedClues.includes(opt.id)
  ).length;

  return (
    <section className="page-content">
      <div className="scenario-sim-topbar">
        <button type="button" className="outline-btn small" onClick={handleBackToLobby}>
          <ArrowLeft size={14} />
          {isIndo ? 'Kembali ke Empathy Lab' : 'Back to Empathy Lab'}
        </button>

        <div className="empathy-stage-actions">
          <span className="empathy-case-counter">
            {isIndo ? 'Studi kasus' : 'Case'} {currentIndex + 1} / {casePool.length}
          </span>
          <button type="button" className="outline-btn small" onClick={handleNextCase}>
            <RefreshCw size={13} />
            {isIndo ? 'Ganti Studi Kasus' : 'Next Case'}
          </button>
          <button
            type="button"
            className="primary-btn small"
            disabled={genLoading}
            onClick={handleGenerateFreshAiCase}
          >
            <Sparkles size={13} />
            {genLoading
              ? isIndo
                ? 'Membuat soal baru...'
                : 'Generating...'
              : isIndo
              ? 'Buat Soal Baru (AI)'
              : 'New AI Case'}
          </button>
        </div>
      </div>

      {genError && (
        <div className="scenario-ai-alert" style={{ marginBottom: 14 }}>
          <AlertTriangle size={15} />
          <span>{genError}</span>
        </div>
      )}

      <div className="panel empathy-focused-stage">
        <div className="empathy-stage-head">
          <div>
            <span className="eyebrow">
              {currentTabMeta.tag[lang]} · {currentTabMeta.title[lang].toUpperCase()}
            </span>
            <h2>{activeCase.title}</h2>
          </div>
          <div className="empathy-session-pill">
            <Sparkles size={13} />
            <span>{currentTabMeta.mechanicLabel[lang]}</span>
          </div>
        </div>

        <p className="empathy-case-context">{activeCase.context}</p>

        <div className="empathy-quote-box">
          <div className="scenario-partner-avatar">{activeCase.partnerName.slice(0, 1).toUpperCase()}</div>
          <div>
            <b>{activeCase.partnerName}</b>
            <p>“{activeCase.quote}”</p>
          </div>
        </div>

        {/* MECHANIC 1: CHOOSE THE THOUGHTFUL RESPONSE -> Dialogue Reaction Simulator */}
        {selectedLab === 'choose-response' && (
          <div className="empathy-choices-section">
            {!selectedOption ? (
              <>
                <div className="assumption-prompt-label">
                  {isIndo
                    ? 'Pilih cara merespons dan lihat bagaimana reaksi lawan bicaramu:'
                    : 'Choose a reply to see how the other person reacts:'}
                </div>
                <div className="empathy-option-list">
                  {activeCase.options.map((opt, idx) => (
                    <button
                      key={opt.id}
                      type="button"
                      className="empathy-option-card"
                      onClick={() => {
                        setSelectedOptionId(opt.id);
                        setCompletedCount((c) => c + 1);
                        onCompletePractice(`choose-response-${activeCase.id}`);
                      }}
                    >
                      <div className="empathy-option-top">
                        <b>{`${isIndo ? 'Pilihan' : 'Option'} ${String.fromCharCode(65 + idx)}`}</b>
                        <span className="empathy-mini-scores">
                          {isIndo ? 'Pilih & lihat reaksi →' : 'Choose & see reaction →'}
                        </span>
                      </div>
                      <p>{opt.text}</p>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="empathy-reaction-stage">
                <div className="empathy-reaction-thread">
                  <div className="scenario-bubble-row is-user">
                    <div className="scenario-bubble">
                      <div className="scenario-bubble-author">
                        {isIndo ? 'Respons Pilihanmu' : 'Your Selected Reply'} · {selectedOption.label}
                      </div>
                      <p>{selectedOption.text}</p>
                    </div>
                  </div>
                  <div className="scenario-bubble-row">
                    <div className="scenario-bubble">
                      <div className="scenario-bubble-author">
                        {activeCase.partnerName} ({isIndo ? 'Reaksi' : 'Reaction'})
                      </div>
                      <p>
                        {selectedOption.partnerReaction ||
                          (selectedOption.isBest
                            ? isIndo
                              ? 'Terima kasih sudah mendengarkan dengan hangat—aku merasa lebih lega menceritakannya.'
                              : 'Thanks for hearing me out—I feel much more understood talking about it.'
                            : isIndo
                            ? 'Oh, oke... ya sudah deh.'
                            : 'Oh, okay... never mind then.')}
                      </p>
                    </div>
                  </div>
                </div>

                <div className={`empathy-feedback-card ${selectedOption.isBest ? 'best' : ''}`}>
                  <div className="empathy-feedback-head">
                    <b>{selectedOption.label}</b>
                    {selectedOption.isBest && (
                      <span className="scenario-done-text">
                        <CheckCircle2 size={14} />
                        {isIndo ? 'Paling Empatik & Alami' : 'Most Balanced'}
                      </span>
                    )}
                  </div>
                  <p>{selectedOption.feedback}</p>
                </div>

                <div className="empathy-reaction-actions">
                  <button
                    type="button"
                    className="outline-btn small"
                    onClick={() => setSelectedOptionId(null)}
                  >
                    {isIndo ? 'Coba opsi lain di kasus ini' : 'Try another option'}
                  </button>
                  {onOpenScoreWithDraft && (
                    <button
                      type="button"
                      className="outline-btn small"
                      onClick={() =>
                        onOpenScoreWithDraft(
                          selectedOption.text,
                          `${activeCase.title}: "${activeCase.quote}"`
                        )
                      }
                    >
                      <Gauge size={13} />
                      {isIndo ? 'Ubah & cek di Skor Empati & Human' : 'Edit in Empathy & Human Score'}
                    </button>
                  )}
                  <button type="button" className="primary-btn small" onClick={handleNextCase}>
                    {isIndo ? 'Lanjut Studi Kasus Berikutnya' : 'Next Case'}
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* MECHANIC 2: LOOK BEYOND THE WORDS -> Multi-Select Grounded Clues Decoder */}
        {selectedLab === 'beyond-words' && (
          <div className="empathy-choices-section">
            <div className="assumption-prompt-label">
              {isIndo
                ? 'Centang SEMUA kemungkinan perasaan atau kebutuhan yang masuk akal & membumi (hindari menuduh niat buruk):'
                : 'Select ALL grounded, plausible unspoken feelings or needs (avoid mind-reading hostile intent):'}
            </div>

            <div className="empathy-decoder-grid">
              {activeCase.options.map((opt) => {
                const picked = selectedClues.includes(opt.id);
                const isGrounded = Boolean(opt.grounded ?? opt.isBest);
                const statusClass = cluesChecked
                  ? isGrounded
                    ? 'clue-grounded'
                    : picked
                    ? 'clue-overreach'
                    : ''
                  : picked
                  ? 'selected'
                  : '';

                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`empathy-option-card empathy-clue-card ${statusClass}`}
                    onClick={() => toggleClue(opt.id)}
                  >
                    <div className="empathy-option-top">
                      <b>{opt.label}</b>
                      <span className="clue-check-badge">
                        {cluesChecked ? (
                          isGrounded ? (
                            <CheckCircle2 size={15} />
                          ) : (
                            <XCircle size={15} />
                          )
                        ) : picked ? (
                          <CheckCircle2 size={15} />
                        ) : null}
                      </span>
                    </div>
                    <p>{opt.text}</p>
                    {cluesChecked && <small className="clue-feedback-line">{opt.feedback}</small>}
                  </button>
                );
              })}
            </div>

            <div className="empathy-check-row">
              <button
                type="button"
                className="primary-btn"
                disabled={selectedClues.length === 0}
                onClick={handleCheckClues}
              >
                <Eye size={15} />
                {isIndo ? 'Periksa Pembacaan Situasi' : 'Check My Reading'}
              </button>
              {cluesChecked && (
                <>
                  <span className="assumption-score-pill">
                    {isIndo ? 'Ketepatan:' : 'Accuracy:'} {groundedCorrectCount} / {activeCase.options.length}
                  </span>
                  <button type="button" className="outline-btn small" onClick={handleNextCase}>
                    {isIndo ? 'Studi Kasus Berikutnya' : 'Next Case'}
                    <ArrowRight size={13} />
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* MECHANIC 3: ACTIVE LISTENING PRACTICE -> 2-Part Reflective Builder */}
        {selectedLab === 'active-listening' && (
          <div className="empathy-listening-builder">
            <div className="listening-step-block">
              <div className="assumption-prompt-label">
                {isIndo
                  ? 'Langkah 1 — Pilih kalimat Validasi / Refleksi Perasaan:'
                  : 'Step 1 — Choose a Reflective Validation opener:'}
              </div>
              <div className="empathy-option-list">
                {validationList.map((part, idx) => (
                  <button
                    key={part.id}
                    type="button"
                    className={`empathy-option-card ${pickedValidationId === part.id ? 'selected' : ''}`}
                    onClick={() => {
                      setPickedValidationId(part.id);
                      setListeningChecked(false);
                    }}
                  >
                    <div className="empathy-option-top">
                      <b>
                        {listeningChecked
                          ? part.label
                          : `${isIndo ? 'Kalimat Pembuka' : 'Opener'} ${idx + 1}`}
                      </b>
                    </div>
                    <p>{part.text}</p>
                  </button>
                ))}
              </div>
            </div>

            {questionList.length > 0 && (
              <div className="listening-step-block">
                <div className="assumption-prompt-label">
                  {isIndo
                    ? 'Langkah 2 — Padukan dengan Kalimat Lanjutan:'
                    : 'Step 2 — Pair it with a Follow-Up Question:'}
                </div>
                <div className="empathy-option-list">
                  {questionList.map((part, idx) => (
                    <button
                      key={part.id}
                      type="button"
                      className={`empathy-option-card ${pickedQuestionId === part.id ? 'selected' : ''}`}
                      onClick={() => {
                        setPickedQuestionId(part.id);
                        setListeningChecked(false);
                      }}
                    >
                      <div className="empathy-option-top">
                        <b>
                          {listeningChecked
                            ? part.label
                            : `${isIndo ? 'Kalimat Lanjutan' : 'Follow-up'} ${idx + 1}`}
                        </b>
                      </div>
                      <p>{part.text}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {assembledListeningReply && (
              <div className="listening-preview-box">
                <div className="eyebrow">
                  {isIndo ? 'RANGKAIAN RESPONSMU' : 'YOUR ASSEMBLED LISTENING REPLY'}
                </div>
                <p>“{assembledListeningReply}”</p>
              </div>
            )}

            <div className="empathy-check-row">
              <button
                type="button"
                className="primary-btn"
                disabled={!pickedValidationId || (questionList.length > 0 && !pickedQuestionId)}
                onClick={handleCheckListening}
              >
                <MessageCircle size={15} />
                {isIndo ? 'Uji Kombinasi Mendengarkan' : 'Test Listening Combination'}
              </button>
              {listeningChecked && onOpenScoreWithDraft && assembledListeningReply && (
                <button
                  type="button"
                  className="outline-btn small"
                  onClick={() =>
                    onOpenScoreWithDraft(
                      assembledListeningReply,
                      `${activeCase.title}: "${activeCase.quote}"`
                    )
                  }
                >
                  <Gauge size={13} />
                  {isIndo ? 'Cek di Skor Empati & Human' : 'Open in Score Checker'}
                </button>
              )}
            </div>

            {listeningChecked && chosenValidation && (
              <div
                className={`empathy-feedback-card ${
                  chosenValidation.isBest && (!chosenQuestion || chosenQuestion.isBest) ? 'best' : ''
                }`}
              >
                <div className="empathy-feedback-head">
                  <b>
                    {chosenValidation.isBest && (!chosenQuestion || chosenQuestion.isBest)
                      ? isIndo
                        ? 'Kombinasi Mendengarkan Sangat Kuat'
                        : 'Strong Reflective Combination'
                      : isIndo
                      ? 'Masih Bisa Lebih Hangat & Terbuka'
                      : 'Room to Listen More Openly'}
                  </b>
                  {chosenValidation.isBest && (!chosenQuestion || chosenQuestion.isBest) && (
                    <span className="scenario-done-text">
                      <CheckCircle2 size={14} />
                      {isIndo ? 'Seimbang' : 'Well-paired'}
                    </span>
                  )}
                </div>
                <p>
                  <b>{isIndo ? `Bagian Pembuka (${chosenValidation.label}): ` : `Opener (${chosenValidation.label}): `}</b>
                  {chosenValidation.feedback}
                </p>
                {chosenQuestion && (
                  <p>
                    <b>{isIndo ? `Bagian Lanjutan (${chosenQuestion.label}): ` : `Follow-up (${chosenQuestion.label}): `}</b>
                    {chosenQuestion.feedback}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* MECHANIC 4: SPOT THE ASSUMPTIONS -> Fact / Assumption / Unknown Classifier */}
        {selectedLab === 'spot-assumptions' && (
          <div className="assumption-list">
            <div className="assumption-prompt-label">
              {isIndo
                ? 'Kelompokkan setiap pernyataan di bawah ini ke dalam Fakta, Asumsi, atau Belum Diketahui:'
                : 'Classify each statement below as Fact, Assumption, or Unknown:'}
            </div>
            {activeCase.options.map((item) => {
              const chosenCat = assumptionGuesses[item.id];
              const isCorrect = assumptionsChecked && chosenCat === item.category;
              const isWrong = assumptionsChecked && chosenCat !== item.category;
              return (
                <div
                  key={item.id}
                  className={`assumption-item ${isCorrect ? 'is-correct' : ''} ${isWrong ? 'is-wrong' : ''}`}
                >
                  <p>{item.text}</p>
                  <div className="assumption-btn-row">
                    {(['fact', 'assumption', 'unknown'] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`filter-chip ${chosenCat === cat ? 'active' : ''}`}
                        onClick={() => {
                          setAssumptionsChecked(false);
                          setAssumptionGuesses((prev) => ({ ...prev, [item.id]: cat }));
                        }}
                      >
                        {categoryLabel(cat)}
                      </button>
                    ))}
                  </div>
                  {assumptionsChecked && (
                    <div className="assumption-feedback">
                      <b>
                        {isCorrect
                          ? isIndo
                            ? '✓ Tepat'
                            : '✓ Accurate'
                          : `${isIndo ? 'Jawaban tepat:' : 'Best classification:'} ${
                              item.category ? categoryLabel(item.category) : ''
                            }`}
                      </b>
                      <span>{item.feedback}</span>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="empathy-check-row">
              <button
                type="button"
                className="primary-btn"
                disabled={!allAssumptionsPicked}
                onClick={() => {
                  setAssumptionsChecked(true);
                  setCompletedCount((c) => c + 1);
                  onCompletePractice(`spot-assumptions-${activeCase.id}`);
                }}
              >
                <CheckCircle2 size={15} />
                {isIndo ? 'Periksa Jawaban' : 'Check Classification'}
              </button>
              {assumptionsChecked && (
                <>
                  <span className="assumption-score-pill">
                    {isIndo ? 'Akurasi:' : 'Accuracy:'} {correctAssumptionsCount} / {activeCase.options.length}
                  </span>
                  <button type="button" className="outline-btn small" onClick={handleNextCase}>
                    {isIndo ? 'Studi Kasus Berikutnya' : 'Next Case'}
                    <ArrowRight size={13} />
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
