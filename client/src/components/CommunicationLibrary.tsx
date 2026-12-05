import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  Clock3,
  Globe2,
  Lightbulb,
  MessageCircle,
  MessageSquareText,
  Quote,
  RotateCcw,
  XCircle
} from 'lucide-react';
import type { Lang } from '../data/scenarios';
import { LIBRARY_MODULES } from '../data/libraryModules';
import { getNextRecommendedModuleId } from '../utils/libraryProgress';
import { NaraMascotIcon } from './NaraMascotIcon';

interface CommunicationLibraryProps {
  lang: Lang;
  completedIds: string[];
  requestedModuleId?: { id: string; token: number } | null;
  onCompleteModule: (moduleId: string) => void;
  onOpenNaraPractice: () => void;
  onScrollTop: () => void;
}

const moduleIcons = [MessageCircle, Brain, MessageSquareText, Globe2];

export function CommunicationLibrary({
  lang,
  completedIds,
  requestedModuleId,
  onCompleteModule,
  onOpenNaraPractice,
  onScrollTop
}: CommunicationLibraryProps) {
  const isIndo = lang === 'id';
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    if (requestedModuleId?.id) {
      const exists = LIBRARY_MODULES.some((m) => m.id === requestedModuleId.id);
      if (exists) {
        setActiveModuleId(requestedModuleId.id);
        setStepIndex(0);
        onScrollTop();
      }
    }
  }, [requestedModuleId, onScrollTop]);

  const openModule = (moduleId: string) => {
    setActiveModuleId(moduleId);
    setStepIndex(0);
    onScrollTop();
  };

  const closeModule = () => {
    setActiveModuleId(null);
    setStepIndex(0);
    onScrollTop();
  };

  const allModuleIds = LIBRARY_MODULES.map((m) => m.id);
  const recommendedId = getNextRecommendedModuleId(allModuleIds, completedIds);
  const completedCount = completedIds.filter((id) => allModuleIds.includes(id)).length;
  const activeModule = activeModuleId
    ? LIBRARY_MODULES.find((m) => m.id === activeModuleId) || null
    : null;

  if (!activeModule) {
    return (
      <section className="page-content">
        <div className="page-title-row">
          <div>
            <div className="eyebrow">COMMUNICATION LIBRARY</div>
            <h1>{isIndo ? 'Belajar sesuai ritmemu' : 'Learn at your own pace'}</h1>
            <p className="subheading">
              {isIndo
                ? 'Kumpulan panduan bertahap dan latihan singkat untuk membangun komunikasi yang lebih jernih dan empatik.'
                : 'Step-by-step interactive guides and mini exercises for clearer, warmer communication.'}
            </p>
          </div>
        </div>

        <div className="library-feature">
          <div className="library-feature-icon">
            <BookOpen size={27} />
          </div>
          <div className="library-feature-body">
            <div className="eyebrow light">NARA LEARNING PATH</div>
            <h2>
              {isIndo
                ? 'Dasar komunikasi yang penuh perhatian'
                : 'The foundations of thoughtful communication'}
            </h2>
            <p>
              {isIndo
                ? 'Pelajari mendengarkan aktif, memisahkan fakta dan asumsi, menetapkan batasan yang baik, serta berkomunikasi bijak di ruang digital secara bertahap.'
                : 'Explore active listening, facts vs assumptions, clear boundaries, and thoughtful digital messaging one bite-sized step at a time.'}
            </p>
            <div className="library-meta-row">
              <span className="library-meta">
                {LIBRARY_MODULES.length} {isIndo ? 'modul' : 'modules'} · ~22{' '}
                {isIndo ? 'menit' : 'minutes'} · {completedCount}/{LIBRARY_MODULES.length}{' '}
                {isIndo ? 'selesai' : 'completed'}
              </span>
              <div className="library-banner-track" aria-hidden="true">
                <i
                  style={{
                    width: `${(completedCount / LIBRARY_MODULES.length) * 100}%`
                  }}
                />
              </div>
            </div>
          </div>
          <button
            type="button"
            className="primary-btn"
            onClick={() => openModule(recommendedId)}
          >
            {completedCount > 0 && completedCount < LIBRARY_MODULES.length
              ? isIndo
                ? 'Lanjutkan modul'
                : 'Continue path'
              : isIndo
              ? 'Jelajahi'
              : 'Explore'}
            <ArrowRight size={15} />
          </button>
        </div>

        <div className="section-heading">
          <div>
            <h2>{isIndo ? 'Materi pilihan' : 'Featured resources'}</h2>
            <p>
              {isIndo
                ? 'Pilih modul untuk membacanya per sub-bagian lengkap dengan latihan singkat.'
                : 'Pick any module to read step by step with an interactive quick check.'}
            </p>
          </div>
        </div>

        <div className="library-grid">
          {LIBRARY_MODULES.map((mod, i) => {
            const Icon = moduleIcons[i] || BookOpen;
            const isDone = completedIds.includes(mod.id);
            return (
              <article
                className={`library-card ${isDone ? 'is-completed' : ''}`}
                key={mod.id}
              >
                <div className="library-card-head">
                  <div className={`library-card-icon lc-${i}`}>
                    <Icon size={21} />
                  </div>
                  <span className="library-card-num">{mod.number}</span>
                </div>

                <div className="library-card-meta-line">
                  <span className="library-card-tag">{mod.category}</span>
                  {isDone && (
                    <span className="library-done-label">
                      <CheckCircle2 size={12} />
                      {isIndo ? 'Selesai' : 'Done'}
                    </span>
                  )}
                </div>

                <h3>
                  {mod.number}. {mod.title[lang]}
                </h3>
                <p>{mod.shortDesc[lang]}</p>

                <div className="library-card-foot">
                  <span>
                    <Clock3 size={13} />
                    {mod.duration[lang]}
                  </span>
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => openModule(mod.id)}
                  >
                    {isDone
                      ? isIndo
                        ? 'Baca ulang'
                        : 'Review'
                      : isIndo
                      ? 'Mulai baca'
                      : 'Read module'}
                    <ArrowRight size={13} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  const steps = activeModule.steps[lang];
  const safeStepIndex = Math.min(stepIndex, steps.length - 1);
  const currentStep = steps[safeStepIndex];
  const isFirstStep = safeStepIndex === 0;
  const isLastStep = safeStepIndex === steps.length - 1;
  const isModuleCompleted = completedIds.includes(activeModule.id);
  const activeIdxInList = LIBRARY_MODULES.findIndex((m) => m.id === activeModule.id);
  const nextModule =
    activeIdxInList >= 0 && activeIdxInList < LIBRARY_MODULES.length - 1
      ? LIBRARY_MODULES[activeIdxInList + 1]
      : null;

  const selectedQuizChoice = quizAnswers[activeModule.id];
  const hasQuizAnswered = typeof selectedQuizChoice === 'number';
  const isQuizCorrect =
    hasQuizAnswered && currentStep.quiz
      ? selectedQuizChoice === currentStep.quiz.correctIndex
      : false;

  const goStep = (nextIdx: number) => {
    const bounded = Math.max(0, Math.min(steps.length - 1, nextIdx));
    setStepIndex(bounded);
    onScrollTop();
  };

  const handleFinishModule = (advanceNext: boolean) => {
    onCompleteModule(activeModule.id);
    if (advanceNext && nextModule) {
      openModule(nextModule.id);
    } else if (!advanceNext) {
      closeModule();
    }
  };

  return (
    <section className="page-content library-reader-page">
      <div className="library-reader-topbar">
        <button type="button" className="outline-btn small" onClick={closeModule}>
          <ArrowLeft size={14} />
          {isIndo ? 'Semua materi' : 'All modules'}
        </button>

        <div className="library-reader-crumb">
          <span>
            {activeModule.number} · {activeModule.category} · {activeModule.duration[lang]}
          </span>
          {isModuleCompleted && (
            <span className="library-done-label">
              <CheckCircle2 size={13} />
              {isIndo ? 'Modul selesai' : 'Module completed'}
            </span>
          )}
        </div>
      </div>

      <header className="library-reader-header">
        <div className="library-reader-title-row">
          <div>
            <h1>
              {activeModule.number}. {activeModule.title[lang]}
            </h1>
            <p>{activeModule.shortDesc[lang]}</p>
          </div>
          <span className="library-step-counter">
            {isIndo ? 'Bagian' : 'Step'} {safeStepIndex + 1} / {steps.length}
          </span>
        </div>

        <div className="library-reader-progress" aria-hidden="true">
          <i style={{ width: `${((safeStepIndex + 1) / steps.length) * 100}%` }} />
        </div>

        <div
          className="library-stepper-row"
          role="tablist"
          aria-label={isIndo ? 'Sub-bagian materi' : 'Module sections'}
        >
          {steps.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={idx === safeStepIndex}
              className={`library-step-tab ${
                idx === safeStepIndex ? 'active' : idx < safeStepIndex ? 'visited' : ''
              }`}
              onClick={() => goStep(idx)}
            >
              {s.tabLabel}
            </button>
          ))}
        </div>
      </header>

      <article className="panel library-reader-stage">
        <h2>{currentStep.title}</h2>

        {currentStep.paragraphs && currentStep.paragraphs.length > 0 && (
          <div className="library-prose">
            {currentStep.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        )}

        {currentStep.quoteText && (
          <div className="library-quote-box">
            <Quote size={16} />
            <div>
              {currentStep.quoteLabel && <b>{currentStep.quoteLabel}</b>}
              <p>{currentStep.quoteText}</p>
            </div>
          </div>
        )}

        {currentStep.comparison && (
          <div className="library-compare-wrap">
            <div className="library-compare-grid">
              <div className="library-compare-card is-bad">
                <span className="library-compare-label">
                  <XCircle size={15} />
                  {currentStep.comparison.badLabel}
                </span>
                <p>{currentStep.comparison.badText}</p>
              </div>
              <div className="library-compare-card is-good">
                <span className="library-compare-label">
                  <CheckCircle2 size={15} />
                  {currentStep.comparison.goodLabel}
                </span>
                <p>{currentStep.comparison.goodText}</p>
              </div>
            </div>
            {currentStep.comparison.note && (
              <p className="library-compare-note">{currentStep.comparison.note}</p>
            )}
          </div>
        )}

        {currentStep.breakdownItems && currentStep.breakdownItems.length > 0 && (
          <div className="library-breakdown-wrap">
            {currentStep.breakdownTitle && (
              <b className="library-list-title">{currentStep.breakdownTitle}</b>
            )}
            <div
              className={`library-breakdown-grid cols-${Math.min(
                currentStep.breakdownItems.length,
                3
              )}`}
            >
              {currentStep.breakdownItems.map((item) => (
                <div className="library-breakdown-card" key={item.label}>
                  <b>{item.label}</b>
                  <p>{item.description}</p>
                  {item.example && (
                    <div className="library-breakdown-example">{item.example}</div>
                  )}
                  {item.extraNote && (
                    <small className="library-breakdown-note">{item.extraNote}</small>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {currentStep.listItems && currentStep.listItems.length > 0 && (
          <div className="library-list-block">
            {currentStep.listTitle && (
              <b className="library-list-title">{currentStep.listTitle}</b>
            )}
            {currentStep.ordered ? (
              <ol className="library-ordered-list">
                {currentStep.listItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            ) : (
              <ul className="library-bullet-list">
                {currentStep.listItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {currentStep.secondarySection && (
          <div className="library-secondary-block">
            <h3>{currentStep.secondarySection.title}</h3>
            {currentStep.secondarySection.paragraphs?.map((p) => (
              <p className="library-secondary-p" key={p}>
                {p}
              </p>
            ))}
            {currentStep.secondarySection.listTitle && (
              <b className="library-list-title">{currentStep.secondarySection.listTitle}</b>
            )}
            {currentStep.secondarySection.listItems && (
              <ul className="library-bullet-list">
                {currentStep.secondarySection.listItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {currentStep.secondarySection.quoteText && (
              <div className="library-quote-box">
                <Quote size={16} />
                <div>
                  {currentStep.secondarySection.quoteLabel && (
                    <b>{currentStep.secondarySection.quoteLabel}</b>
                  )}
                  <p>{currentStep.secondarySection.quoteText}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {currentStep.takeawayText && (
          <div className="library-takeaway-box">
            <Lightbulb size={17} />
            <div>
              {currentStep.takeawayLabel && <b>{currentStep.takeawayLabel}</b>}
              <p>{currentStep.takeawayText}</p>
            </div>
          </div>
        )}

        {currentStep.quiz && (
          <div className="library-quiz-block">
            {currentStep.quiz.scenario && (
              <div className="library-quote-box">
                <MessageCircle size={16} />
                <div>
                  <b>{isIndo ? 'Situasi' : 'Scenario'}</b>
                  <p>{currentStep.quiz.scenario}</p>
                </div>
              </div>
            )}
            <h3 className="library-quiz-question">{currentStep.quiz.question}</h3>
            <div className="library-quiz-options">
              {currentStep.quiz.options.map((opt, idx) => {
                const isSelected = selectedQuizChoice === idx;
                const isRightChoice = idx === currentStep.quiz!.correctIndex;
                let stateClass = '';
                if (hasQuizAnswered) {
                  if (isSelected && isRightChoice) stateClass = 'is-correct';
                  else if (isSelected && !isRightChoice) stateClass = 'is-wrong';
                  else if (isRightChoice) stateClass = 'is-correct-hint';
                }
                return (
                  <button
                    key={opt.letter}
                    type="button"
                    className={`library-quiz-option ${stateClass} ${
                      isSelected ? 'selected' : ''
                    }`}
                    onClick={() =>
                      setQuizAnswers((prev) => ({
                        ...prev,
                        [activeModule.id]: idx
                      }))
                    }
                  >
                    <span className="library-quiz-letter">{opt.letter}</span>
                    <span className="library-quiz-text">{opt.text}</span>
                    {hasQuizAnswered && isSelected && (
                      <span className="library-quiz-status">
                        {isRightChoice ? (
                          <CheckCircle2 size={16} />
                        ) : (
                          <XCircle size={16} />
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {hasQuizAnswered && (
              <div
                className={`library-quiz-feedback ${
                  isQuizCorrect ? 'is-correct' : 'is-wrong'
                }`}
              >
                <div className="library-quiz-feedback-head">
                  <span className="library-quiz-feedback-title">
                    {isQuizCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                    <b>
                      {isQuizCorrect
                        ? isIndo
                          ? 'Tepat sekali!'
                          : 'Spot on!'
                        : isIndo
                        ? 'Belum paling tepat'
                        : 'Not quite'}
                    </b>
                  </span>
                  {!isQuizCorrect && (
                    <button
                      type="button"
                      className="text-btn"
                      onClick={() =>
                        setQuizAnswers((prev) => {
                          const copy = { ...prev };
                          delete copy[activeModule.id];
                          return copy;
                        })
                      }
                    >
                      <RotateCcw size={12} />
                      {isIndo ? 'Coba lagi' : 'Try again'}
                    </button>
                  )}
                </div>
                <p>{currentStep.quiz.explanation}</p>
              </div>
            )}
          </div>
        )}

        {currentStep.conclusion && (
          <div className="library-conclusion-wrap">
            <p className="library-conclusion-text">{currentStep.conclusion.text}</p>
            <div className="library-insight-card">
              <div className="library-insight-head">
                <NaraMascotIcon size={17} />
                <span>NARA INSIGHT</span>
              </div>
              <blockquote>{currentStep.conclusion.insight}</blockquote>
            </div>

            <div className="library-finish-actions">
              <button
                type="button"
                className="primary-btn"
                onClick={() => handleFinishModule(Boolean(nextModule))}
              >
                <Check size={15} />
                {nextModule
                  ? isIndo
                    ? 'Selesai & lanjut modul berikutnya'
                    : 'Complete & next module'
                  : isModuleCompleted
                  ? isIndo
                    ? 'Kembali ke semua materi'
                    : 'Back to all modules'
                  : isIndo
                  ? 'Tandai selesai & kembali'
                  : 'Mark complete & return'}
              </button>

              {!isModuleCompleted && nextModule && (
                <button
                  type="button"
                  className="outline-btn"
                  onClick={() => onCompleteModule(activeModule.id)}
                >
                  <CheckCircle2 size={15} />
                  {isIndo ? 'Tandai modul selesai' : 'Mark as completed'}
                </button>
              )}

              <button
                type="button"
                className="outline-btn"
                onClick={onOpenNaraPractice}
              >
                <NaraMascotIcon size={15} />
                {isIndo ? 'Praktikkan di Tanya NARA' : 'Practice in Ask NARA'}
              </button>
            </div>
          </div>
        )}

        <footer className="library-reader-footer">
          <button
            type="button"
            className="outline-btn"
            disabled={isFirstStep}
            onClick={() => goStep(safeStepIndex - 1)}
          >
            <ArrowLeft size={15} />
            {isIndo ? 'Sebelumnya' : 'Previous'}
          </button>

          <span className="library-step-dots" aria-hidden="true">
            {steps.map((s, idx) => (
              <i
                key={s.id}
                className={idx === safeStepIndex ? 'active' : idx < safeStepIndex ? 'done' : ''}
              />
            ))}
          </span>

          {!isLastStep ? (
            <button
              type="button"
              className="primary-btn"
              onClick={() => {
                if (safeStepIndex === steps.length - 2) {
                  onCompleteModule(activeModule.id);
                }
                goStep(safeStepIndex + 1);
              }}
            >
              {isIndo ? 'Lanjut' : 'Next'}
              <ArrowRight size={15} />
            </button>
          ) : (
            <button type="button" className="outline-btn" onClick={closeModule}>
              {isIndo ? 'Daftar modul' : 'Module list'}
            </button>
          )}
        </footer>
      </article>
    </section>
  );
}
