import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Copy,
  Gauge,
  Lightbulb,
  Sparkles,
  Trash2
} from 'lucide-react';
import type { Lang } from '../data/scenarios';
import { evaluateMessageLive } from '../utils/empathyScorer';

interface ScoreCheckerProps {
  lang: Lang;
  aiLanguage: string;
  prefill?: { draft: string; context: string; id: number } | null;
  onSaveMessage: (text: string) => void;
  onCopyText: (text: string) => void;
}

interface AiDeepEval {
  empathyScore: number;
  humanScore: number;
  toneLabel: string;
  strengths: string;
  improvementTip: string;
  refinedDraft: string;
}

export function ScoreChecker({
  lang,
  aiLanguage,
  prefill,
  onSaveMessage,
  onCopyText
}: ScoreCheckerProps) {
  const isIndo = lang === 'id';
  const [draft, setDraft] = useState(prefill?.draft || '');
  const [contextNote, setContextNote] = useState(prefill?.context || '');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiEval, setAiEval] = useState<AiDeepEval | null>(null);

  useEffect(() => {
    if (prefill) {
      setDraft(prefill.draft);
      setContextNote(prefill.context);
      setAiEval(null);
      setAiError('');
    }
  }, [prefill]);

  const liveReport = useMemo(() => evaluateMessageLive(draft, lang), [draft, lang]);

  const activeEmpathy = aiEval ? aiEval.empathyScore : liveReport.empathyScore;
  const activeHuman = aiEval ? aiEval.humanScore : liveReport.humanScore;
  const activeTone = aiEval ? aiEval.toneLabel : liveReport.toneLabel;
  const activeStrengths = aiEval ? aiEval.strengths : liveReport.strengths;
  const activeTip = aiEval ? aiEval.improvementTip : liveReport.tip;

  const sampleDrafts = isIndo
    ? [
        {
          label: 'Contoh kaku/formal',
          text: 'Dengan hormat, saya turut prihatin atas kondisi yang Anda alami. Mohon dimaklumi bahwa saya belum dapat membantu saat ini.'
        },
        {
          label: 'Contoh berisiko menyalahkan',
          text: 'Kenapa kamu selalu lupa kabari sih? Harusnya kamu pikirin dong kalau aku juga nungguin dari tadi!'
        },
        {
          label: 'Contoh hangat & alami',
          text: 'Hai, tadi aku sempat nungguin kabarmu. Aku paham mungkin lagi padat banget ya hari ini. Kalau nanti udah sempat, kabari aja biar kita atur ulang waktunya.'
        }
      ]
    : [
        {
          label: 'Formal / stiff example',
          text: 'Dear colleague, kindly be advised that I regret to inform you I cannot assist per our current schedule.'
        },
        {
          label: 'Blaming example',
          text: 'Why do you always forget to text back? You never think about how long I have been waiting!'
        },
        {
          label: 'Warm & human example',
          text: 'Hey, I waited to hear back earlier and just wanted to check in. Totally get it if today got chaotic—let me know whenever you are free so we can reschedule.'
        }
      ];

  const runAiDeepCheck = async () => {
    if (!draft.trim() || aiLoading) return;
    setAiLoading(true);
    setAiError('');
    try {
      const response = await fetch('/api/evaluate-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          draft,
          situation: contextNote || (isIndo ? 'Pemeriksaan draf pesan' : 'Message draft check'),
          language:
            aiLanguage === 'Follow my language'
              ? isIndo
                ? 'Indonesian'
                : 'English'
              : aiLanguage
        })
      });
      const raw = await response.text();
      let resData: Partial<AiDeepEval> & { error?: string } = {};
      try {
        resData = raw ? JSON.parse(raw) : {};
      } catch {
        resData = {};
      }
      if (!response.ok) {
        throw new Error(
          resData.error || (isIndo ? 'Gagal menganalisis pesan dengan AI.' : 'Could not analyze with AI.')
        );
      }
      setAiEval({
        empathyScore: resData.empathyScore ?? liveReport.empathyScore,
        humanScore: resData.humanScore ?? liveReport.humanScore,
        toneLabel: resData.toneLabel || liveReport.toneLabel,
        strengths: resData.strengths || liveReport.strengths,
        improvementTip: resData.improvementTip || liveReport.tip,
        refinedDraft: resData.refinedDraft || ''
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

  return (
    <section className="page-content">
      <div className="page-title-row">
        <div>
          <div className="eyebrow">
            <Gauge size={13} /> {isIndo ? 'ALAT UKUR PESAN LANGSUNG' : 'INSTANT MESSAGE CHECKER'}
          </div>
          <h1>{isIndo ? 'Skor Empati & Human' : 'Empathy & Human Score'}</h1>
          <p className="subheading">
            {isIndo
              ? 'Periksa pesan yang kamu tulis secara langsung tanpa perlu bertanya ke AI. Indikator empati dan kealamiannya langsung muncul saat kamu mengetik.'
              : 'Check any message you wrote directly without asking AI first. Live empathy and human warmth indicators update automatically as you type.'}
          </p>
        </div>
      </div>

      <div className="score-checker-grid">
        <div className="panel score-editor-panel">
          <div className="panel-head">
            <div>
              <h2>{isIndo ? 'Tulis atau tempel pesanmu' : 'Write or paste your message'}</h2>
              <p>
                {isIndo
                  ? 'Bandingkan apakah kalimatmu sudah terdengar hangat, jelas, dan alami seperti suaramu sendiri.'
                  : 'See whether your wording reads warm, clear, and naturally like your own voice.'}
              </p>
            </div>
            <Gauge size={19} />
          </div>

          <div className="score-sample-row">
            <span>{isIndo ? 'Coba contoh cepat:' : 'Try a quick sample:'}</span>
            <div>
              {sampleDrafts.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  className="filter-chip"
                  onClick={() => {
                    setDraft(sample.text);
                    setAiEval(null);
                    setAiError('');
                  }}
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          <div className="journey-field">
            <label>{isIndo ? 'Konteks singkat (opsional)' : 'Brief context (optional)'}</label>
            <input
              value={contextNote}
              onChange={(e) => {
                setContextNote(e.target.value);
                setAiEval(null);
              }}
              placeholder={
                isIndo
                  ? 'Misal: Menolak ajakan teman saat jadwal lagi padat'
                  : 'e.g. Declining a friend’s request while busy'
              }
            />
          </div>

          <div className="journey-field">
            <label>{isIndo ? 'Draf pesan yang ingin diperiksa' : 'Draft message to check'}</label>
            <textarea
              className="journey-textarea score-checker-textarea"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setAiEval(null);
                setAiError('');
              }}
              placeholder={
                isIndo
                  ? 'Ketik atau tempel pesanmu di sini—skor otomatis langsung diperbarui...'
                  : 'Type or paste your message here—scores update automatically...'
              }
            />
          </div>

          <div className="score-checker-actions">
            <button
              type="button"
              className="primary-btn small"
              disabled={aiLoading || !draft.trim()}
              onClick={runAiDeepCheck}
            >
              <Sparkles size={14} />
              {aiLoading
                ? isIndo
                  ? 'Menghaluskan dengan AI...'
                  : 'Polishing with AI...'
                : isIndo
                ? 'Saran Alternatif AI (Opsional)'
                : 'Optional AI Polish'}
            </button>
            {draft.trim() && (
              <>
                <button type="button" className="outline-btn small" onClick={() => onCopyText(draft)}>
                  <Copy size={13} />
                  {isIndo ? 'Salin' : 'Copy'}
                </button>
                <button type="button" className="outline-btn small" onClick={() => onSaveMessage(draft)}>
                  <Bookmark size={13} />
                  {isIndo ? 'Simpan' : 'Save'}
                </button>
                <button
                  type="button"
                  className="outline-btn small"
                  onClick={() => {
                    setDraft('');
                    setAiEval(null);
                    setAiError('');
                  }}
                >
                  <Trash2 size={13} />
                  {isIndo ? 'Bersihkan' : 'Clear'}
                </button>
              </>
            )}
          </div>

          {aiError && (
            <div className="scenario-ai-alert">
              <AlertTriangle size={15} />
              <span>{aiError}</span>
            </div>
          )}
        </div>

        <div className="panel score-indicator-panel">
          <div className="evaluation-tone-row">
            <span className="eyebrow">
              {aiEval
                ? isIndo
                  ? 'ANALISIS MENDALAM AI'
                  : 'AI DEEP EVALUATION'
                : isIndo
                ? 'INDIKATOR LANGSUNG (OTOMATIS)'
                : 'LIVE INDICATOR (AUTOMATIC)'}
            </span>
            <span className="evaluation-tone-badge">{activeTone}</span>
          </div>

          <div className="score-meters-grid">
            <LiveScoreBar
              label={isIndo ? 'Skor Empati' : 'Empathy Score'}
              value={activeEmpathy}
              hint={
                isIndo
                  ? 'Kehangatan, validasi perasaan, & rasa hormat'
                  : 'Warmth, validation, and respect'
              }
            />
            <LiveScoreBar
              label={isIndo ? 'Skor Human / Alami' : 'Human Score'}
              value={activeHuman}
              hint={
                isIndo
                  ? 'Alami seperti ucapan manusia, tidak kaku/template'
                  : 'Natural human phrasing, not robotic'
              }
            />
          </div>

          <div className="evaluation-notes">
            <div>
              <b>{isIndo ? 'Yang sudah baik' : 'What works well'}</b>
              <p>{activeStrengths}</p>
            </div>
            <div>
              <b>{isIndo ? 'Saran cepat' : 'Quick suggestion'}</b>
              <p>{activeTip}</p>
            </div>
          </div>

          {aiEval?.refinedDraft && (
            <div className="alt-card">
              <div className="alt-card-head">
                <b>{isIndo ? 'Alternatif lebih hangat & human' : 'Warmer & more human alternative'}</b>
                <div>
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => {
                      setDraft(aiEval.refinedDraft);
                      setAiEval(null);
                    }}
                  >
                    {isIndo ? 'Pakai ke editor' : 'Use in editor'}
                  </button>
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => onCopyText(aiEval.refinedDraft)}
                  >
                    <Copy size={12} />
                    {isIndo ? 'Salin' : 'Copy'}
                  </button>
                </div>
              </div>
              <p>{aiEval.refinedDraft}</p>
            </div>
          )}

          <div className="empathy-daily-tip">
            <Lightbulb size={16} />
            <div>
              <b>{isIndo ? 'Cara membaca indikator' : 'How to read these indicators'}</b>
              <p>
                {isIndo
                  ? 'Skor Empati melihat seberapa peduli dan tidak menghakimi pesanmu, sedangkan Skor Human mengukur apakah nadanya alami dan tidak terdengar seperti template.'
                  : 'Empathy Score tracks care and non-judgment; Human Score checks whether your phrasing sounds natural rather than scripted.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LiveScoreBar({
  label,
  value,
  hint
}: {
  label: string;
  value: number;
  hint?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const tone = clamped === 0 ? 'empty' : clamped >= 78 ? 'good' : clamped >= 50 ? 'mid' : 'low';
  return (
    <div className="score-meter-card">
      <div className="score-meter-head">
        <span>{label}</span>
        <b className={`score-val ${tone}`}>{clamped}/100</b>
      </div>
      <div className="score-meter-track">
        <i className={tone} style={{ width: `${clamped}%` }} />
      </div>
      {hint && <small className="score-meter-hint">{hint}</small>}
    </div>
  );
}
