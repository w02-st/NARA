import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock3,
  Compass,
  Copy,
  Lightbulb,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  Users
} from 'lucide-react';
import {
  scenarioData,
  type Lang,
  type ReplyToneKind,
  type ScenarioCategory,
  type ScenarioChoice,
  type ScenarioItem
} from '../data/scenarios';

interface ChatTurn {
  id: string;
  sender: 'partner' | 'user';
  text: string;
  label?: string;
}

interface CustomAnalysis {
  partnerReaction: string;
  toneLabel: string;
  analysis: string;
  alternatives: Array<{ label: string; text: string }>;
}

interface ScenarioExplorerProps {
  lang: Lang;
  aiLanguage: string;
  completedIds: string[];
  onCompleteScenario: (scenarioId: string) => void;
  onSaveMessage: (text: string) => void;
  onCopyText: (text: string) => void;
}

const categories: Array<{ id: 'all' | ScenarioCategory; en: string; idLabel: string }> = [
  { id: 'all', en: 'All scenarios', idLabel: 'Semua skenario' },
  { id: 'Friendship', en: 'Friendship', idLabel: 'Pertemanan' },
  { id: 'Work', en: 'Work & Critique', idLabel: 'Kritik & Kerja' },
  { id: 'Group', en: 'Group & Digital', idLabel: 'Kelompok & Digital' },
  { id: 'Opinion', en: 'Opinions', idLabel: 'Perbedaan Pendapat' },
  { id: 'Support', en: 'Support', idLabel: 'Dukungan Empati' }
];

export function ScenarioExplorer({
  lang,
  aiLanguage,
  completedIds,
  onCompleteScenario,
  onSaveMessage,
  onCopyText
}: ScenarioExplorerProps) {
  const isIndo = lang === 'id';
  const [filter, setFilter] = useState<'all' | ScenarioCategory>('all');
  const [activeScenario, setActiveScenario] = useState<ScenarioItem | null>(null);
  const [roundIdx, setRoundIdx] = useState<0 | 1>(0);
  const [chatLog, setChatLog] = useState<ChatTurn[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<ScenarioChoice | null>(null);
  const [customInput, setCustomInput] = useState('');
  const [customResult, setCustomResult] = useState<CustomAnalysis | null>(null);
  const [deepAiNote, setDeepAiNote] = useState<CustomAnalysis | null>(null);
  const [aiError, setAiError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [finished, setFinished] = useState(false);

  const visibleScenarios =
    filter === 'all' ? scenarioData : scenarioData.filter((s) => s.category === filter);

  const startScenario = (item: ScenarioItem) => {
    setActiveScenario(item);
    setRoundIdx(0);
    setChatLog([
      {
        id: `${item.id}-open`,
        sender: 'partner',
        text: item.openingMessage[lang]
      }
    ]);
    setSelectedChoice(null);
    setCustomInput('');
    setCustomResult(null);
    setDeepAiNote(null);
    setAiError('');
    setFinished(false);
  };

  const resetRound = () => {
    if (!activeScenario) return;
    // Revert back to the latest partner message before current round's reply
    const baseLength = roundIdx === 0 ? 1 : 3;
    setChatLog((prev) => prev.slice(0, baseLength));
    setSelectedChoice(null);
    setCustomResult(null);
    setDeepAiNote(null);
    setAiError('');
    setFinished(false);
  };

  const choosePreset = (choice: ScenarioChoice) => {
    if (!activeScenario || selectedChoice || customResult) return;
    setSelectedChoice(choice);
    setDeepAiNote(null);
    setAiError('');
    setChatLog((prev) => [
      ...prev,
      {
        id: `${choice.id}-user`,
        sender: 'user',
        text: choice.replyText[lang],
        label: choice.styleLabel[lang]
      },
      {
        id: `${choice.id}-partner`,
        sender: 'partner',
        text: choice.partnerReaction[lang]
      }
    ]);
  };

  const requestGeminiFeedback = async (replyText: string, asCustom: boolean) => {
    if (!activeScenario || !replyText.trim() || aiLoading) return;
    setAiLoading(true);
    setAiError('');
    const latestPartnerMsg =
      [...chatLog].reverse().find((m) => m.sender === 'partner')?.text ||
      activeScenario.openingMessage[lang];

    try {
      const response = await fetch('/api/scenario-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioTitle: activeScenario.title[lang],
          scenarioContext: activeScenario.contextSummary[lang],
          partnerMessage: latestPartnerMsg,
          userReply: replyText.trim(),
          language:
            aiLanguage === 'Follow my language'
              ? isIndo
                ? 'Indonesian'
                : 'English'
              : aiLanguage
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || (isIndo ? 'Gagal menganalisis balasan.' : 'Could not analyze reply.'));
      }
      const parsed: CustomAnalysis = {
        partnerReaction: data.partnerReaction || '',
        toneLabel: data.toneLabel || (isIndo ? 'Analisis AI' : 'AI Feedback'),
        analysis: data.analysis || '',
        alternatives: Array.isArray(data.alternatives) ? data.alternatives : []
      };

      if (asCustom) {
        setCustomResult(parsed);
        setChatLog((prev) => [
          ...prev,
          {
            id: `custom-user-${Date.now()}`,
            sender: 'user',
            text: replyText.trim(),
            label: parsed.toneLabel
          },
          {
            id: `custom-partner-${Date.now()}`,
            sender: 'partner',
            text: parsed.partnerReaction
          }
        ]);
        setCustomInput('');
      } else {
        setDeepAiNote(parsed);
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : isIndo ? 'Gagal menghubungi Gemini.' : 'Could not reach Gemini.');
    } finally {
      setAiLoading(false);
    }
  };

  const advanceRound = () => {
    if (!activeScenario) return;
    if (roundIdx === 0) {
      setRoundIdx(1);
      setSelectedChoice(null);
      setCustomResult(null);
      setDeepAiNote(null);
      setAiError('');
    } else {
      setFinished(true);
      onCompleteScenario(activeScenario.id);
    }
  };

  const renderToneIcon = (kind: ReplyToneKind) => {
    if (kind === 'balanced') return <CheckCircle2 size={15} />;
    if (kind === 'caution') return <AlertTriangle size={15} />;
    return <Compass size={15} />;
  };

  if (activeScenario) {
    const currentRound = activeScenario.rounds[roundIdx];
    const hasAnswered = Boolean(selectedChoice || customResult);

    return (
      <section className="page-content">
        <div className="scenario-sim-topbar">
          <button className="outline-btn small" onClick={() => setActiveScenario(null)}>
            <ArrowLeft size={14} />
            {isIndo ? 'Semua skenario' : 'All scenarios'}
          </button>
          <div className="scenario-sim-meta">
            <span>{activeScenario.categoryLabel[lang]}</span>
            <span aria-hidden="true">·</span>
            <span>{activeScenario.partnerName} ({activeScenario.partnerRole[lang]})</span>
            <span aria-hidden="true">·</span>
            <span>
              {isIndo ? `Ronde ${roundIdx + 1} / 2` : `Round ${roundIdx + 1} / 2`}
            </span>
          </div>
          <button className="outline-btn small" onClick={() => startScenario(activeScenario)}>
            <RotateCcw size={13} />
            {isIndo ? 'Ulangi' : 'Restart'}
          </button>
        </div>

        <div className="scenario-sim-header">
          <h1>{activeScenario.title[lang]}</h1>
          <p>{activeScenario.contextSummary[lang]}</p>
        </div>

        <div className="scenario-sim-grid">
          <div className="panel scenario-chat-stage">
            <div className="scenario-chat-head">
              <div className="scenario-partner-avatar">
                {activeScenario.partnerName.slice(0, 1)}
              </div>
              <div>
                <b>{activeScenario.partnerName}</b>
                <small>{activeScenario.partnerRole[lang]}</small>
              </div>
              <span className="scenario-turn-tag">
                {finished
                  ? isIndo
                    ? 'Simulasi selesai'
                    : 'Simulation complete'
                  : isIndo
                  ? `Ronde ${roundIdx + 1} dari 2`
                  : `Round ${roundIdx + 1} of 2`}
              </span>
            </div>

            <div className="scenario-chat-thread">
              {chatLog.map((msg) => (
                <div
                  key={msg.id}
                  className={`scenario-bubble-row ${msg.sender === 'user' ? 'is-user' : 'is-partner'}`}
                >
                  <div className="scenario-bubble">
                    <div className="scenario-bubble-author">
                      <span>{msg.sender === 'user' ? (isIndo ? 'Kamu' : 'You') : activeScenario.partnerName}</span>
                      {msg.label && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{msg.label}</span>
                        </>
                      )}
                    </div>
                    <p>{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>

            {!hasAnswered && !finished && (
              <div className="scenario-custom-box">
                <label htmlFor="custom-scenario-reply">
                  {isIndo
                    ? 'Atau tulis balasanmu sendiri (dianalisis Gemini AI)'
                    : 'Or write your own custom reply (analyzed by Gemini AI)'}
                </label>
                <div className="scenario-custom-row">
                  <textarea
                    id="custom-scenario-reply"
                    rows={2}
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder={
                      isIndo
                        ? 'Ketik cara kamu membalas pesan di atas...'
                        : 'Type how you would reply to the message above...'
                    }
                  />
                  <button
                    className="primary-btn"
                    disabled={aiLoading || !customInput.trim()}
                    onClick={() => requestGeminiFeedback(customInput, true)}
                  >
                    <Send size={14} />
                    {aiLoading ? (isIndo ? 'Menganalisis...' : 'Analyzing...') : isIndo ? 'Kirim' : 'Send'}
                  </button>
                </div>
              </div>
            )}

            {aiError && (
              <div className="scenario-ai-alert">
                <AlertTriangle size={15} />
                <span>{aiError}</span>
              </div>
            )}
          </div>

          <div className="panel scenario-deck">
            {!hasAnswered && !finished && (
              <>
                <div className="eyebrow">
                  <MessageCircle size={13} />
                  {currentRound.promptLabel[lang]}
                </div>
                <p className="scenario-deck-hint">
                  {isIndo
                    ? 'Pilih salah satu opsi balasan di bawah untuk melihat reaksi lawan bicara, analisis dampak, dan alternatifnya.'
                    : 'Pick a reply option below to see how they react, explore the tone analysis, and compare alternatives.'}
                </p>
                <div className="scenario-choices-list">
                  {currentRound.choices.map((choice, idx) => (
                    <button
                      key={choice.id}
                      className="scenario-choice-card"
                      onClick={() => choosePreset(choice)}
                    >
                      <div className="scenario-choice-head">
                        <span>{isIndo ? `Opsi ${idx + 1}` : `Option ${idx + 1}`}</span>
                        <ArrowRight size={14} />
                      </div>
                      <p>{choice.replyText[lang]}</p>
                    </button>
                  ))}
                </div>
              </>
            )}

            {hasAnswered && !finished && (
              <div className="scenario-analysis-view">
                {selectedChoice && (
                  <>
                    <div className={`tone-banner tone-${selectedChoice.toneKind}`}>
                      {renderToneIcon(selectedChoice.toneKind)}
                      <b>{selectedChoice.styleLabel[lang]}</b>
                    </div>

                    <div className="analysis-block">
                      <h3>{isIndo ? 'Analisis Dampak Komunikasi' : 'Communication Impact Analysis'}</h3>
                      <p>{selectedChoice.analysis[lang]}</p>
                      <div className="analysis-points">
                        <div>
                          <b>{isIndo ? 'Yang berjalan baik' : 'What worked'}</b>
                          <p>{selectedChoice.whatWorked[lang]}</p>
                        </div>
                        <div>
                          <b>{isIndo ? 'Hal yang perlu diperhatikan' : 'What to watch'}</b>
                          <p>{selectedChoice.watchOut[lang]}</p>
                        </div>
                      </div>
                    </div>

                    <div className="analysis-alternatives">
                      <h4>{isIndo ? 'Alternatif Cara Menyampaikan' : 'Alternative Ways to Say It'}</h4>
                      {selectedChoice.alternatives.map((alt) => (
                        <div className="alt-card" key={alt.label.en}>
                          <div className="alt-card-head">
                            <b>{alt.label[lang]}</b>
                            <div>
                              <button
                                className="text-btn"
                                onClick={() => onCopyText(alt.text[lang])}
                              >
                                <Copy size={12} />
                                {isIndo ? 'Salin' : 'Copy'}
                              </button>
                              <button
                                className="text-btn"
                                onClick={() => onSaveMessage(alt.text[lang])}
                              >
                                <Bookmark size={12} />
                                {isIndo ? 'Simpan' : 'Save'}
                              </button>
                            </div>
                          </div>
                          <p>{alt.text[lang]}</p>
                        </div>
                      ))}
                    </div>

                    {!deepAiNote && (
                      <button
                        className="outline-btn full"
                        disabled={aiLoading}
                        onClick={() => requestGeminiFeedback(selectedChoice.replyText[lang], false)}
                      >
                        <Sparkles size={14} />
                        {aiLoading
                          ? isIndo
                            ? 'Meminta masukan Gemini...'
                            : 'Asking Gemini...'
                          : isIndo
                          ? 'Minta analisis lanjutan dari Gemini AI'
                          : 'Ask Gemini AI for deeper coaching'}
                      </button>
                    )}

                    {deepAiNote && (
                      <div className="analysis-block ai-coaching-box">
                        <div className="eyebrow">
                          <Sparkles size={12} />
                          GEMINI COACHING · {deepAiNote.toneLabel}
                        </div>
                        <p>{deepAiNote.analysis}</p>
                      </div>
                    )}
                  </>
                )}

                {customResult && (
                  <>
                    <div className="tone-banner tone-balanced">
                      <Sparkles size={15} />
                      <b>{customResult.toneLabel}</b>
                    </div>
                    <div className="analysis-block">
                      <h3>{isIndo ? 'Analisis Gemini untuk Balasanmu' : 'Gemini Analysis of Your Reply'}</h3>
                      <p>{customResult.analysis}</p>
                    </div>
                    {customResult.alternatives.length > 0 && (
                      <div className="analysis-alternatives">
                        <h4>{isIndo ? 'Alternatif dari NARA' : 'Alternatives from NARA'}</h4>
                        {customResult.alternatives.map((alt, i) => (
                          <div className="alt-card" key={`${alt.label}-${i}`}>
                            <div className="alt-card-head">
                              <b>{alt.label}</b>
                              <div>
                                <button className="text-btn" onClick={() => onCopyText(alt.text)}>
                                  <Copy size={12} />
                                  {isIndo ? 'Salin' : 'Copy'}
                                </button>
                                <button className="text-btn" onClick={() => onSaveMessage(alt.text)}>
                                  <Bookmark size={12} />
                                  {isIndo ? 'Simpan' : 'Save'}
                                </button>
                              </div>
                            </div>
                            <p>{alt.text}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                <div className="scenario-deck-actions">
                  <button className="outline-btn" onClick={resetRound}>
                    <RotateCcw size={13} />
                    {isIndo ? 'Coba opsi lain' : 'Try another choice'}
                  </button>
                  <button className="primary-btn" onClick={advanceRound}>
                    {roundIdx === 0
                      ? isIndo
                        ? 'Lanjut ke Ronde 2'
                        : 'Continue to Round 2'
                      : isIndo
                      ? 'Selesaikan Skenario'
                      : 'Complete Scenario'}
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}

            {finished && (
              <div className="scenario-complete-card">
                <div className="complete-badge">
                  <CheckCircle2 size={24} />
                </div>
                <div className="eyebrow">{isIndo ? 'LATIHAN SELESAI' : 'PRACTICE COMPLETE'}</div>
                <h3>{isIndo ? 'Pelajaran Utama Skenario Ini' : 'Key Communication Takeaway'}</h3>
                <p>{activeScenario.takeaway[lang]}</p>
                <div className="scenario-deck-actions">
                  <button className="outline-btn" onClick={() => startScenario(activeScenario)}>
                    <RotateCcw size={13} />
                    {isIndo ? 'Mainkan ulang' : 'Play again'}
                  </button>
                  <button className="primary-btn" onClick={() => setActiveScenario(null)}>
                    {isIndo ? 'Pilih skenario lain' : 'Explore another scenario'}
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-content">
      <div className="page-title-row">
        <div>
          <div className="eyebrow">SCENARIO EXPLORER</div>
          <h1>{isIndo ? 'Jelajahi skenario interaktif' : 'Explore interactive scenarios'}</h1>
          <p className="subheading">
            {isIndo
              ? 'Berlatih menghadapi situasi komunikasi nyata tanpa harus membagikan pengalaman pribadimu—pilih respons, lihat reaksi chat, dan pelajari alternatifnya.'
              : 'Practice everyday communication without sharing personal history—pick a reply, see the chat reaction, and explore stronger alternatives.'}
          </p>
        </div>
      </div>

      <div className="filter-row">
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`filter-chip ${filter === cat.id ? 'active' : ''}`}
            onClick={() => setFilter(cat.id)}
          >
            {isIndo ? cat.idLabel : cat.en}
          </button>
        ))}
      </div>

      <div className="scenario-grid">
        {visibleScenarios.map((item, i) => {
          const isDone = completedIds.includes(item.id);
          return (
            <div className="scenario-card" key={item.id}>
              <div className={`scenario-art art-${i % 4}`}>
                {item.category === 'Group' ? (
                  <Users size={30} />
                ) : item.category === 'Support' ? (
                  <Lightbulb size={30} />
                ) : (
                  <MessageCircle size={30} />
                )}
                <span>{item.categoryLabel[lang]}</span>
              </div>
              <div className="scenario-info">
                <div className="scenario-meta">
                  <span>
                    {item.partnerName} · {item.partnerRole[lang]}
                  </span>
                  <span>
                    <Clock3 size={12} />
                    {item.time[lang]}
                  </span>
                </div>
                <h3>{item.title[lang]}</h3>
                <p>{item.desc[lang]}</p>
                <div className="scenario-card-foot">
                  <button className="text-btn" onClick={() => startScenario(item)}>
                    {isIndo ? 'Mainkan simulasi' : 'Start simulation'}
                    <ArrowRight size={14} />
                  </button>
                  {isDone && (
                    <span className="scenario-done-text">
                      <CheckCircle2 size={13} />
                      {isIndo ? 'Selesai' : 'Practiced'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
