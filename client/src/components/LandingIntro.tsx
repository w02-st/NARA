import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import type { AppLang, StoredAccount } from '../utils/onboardingFlow';

interface LandingIntroProps {
  lang: AppLang;
  dark: boolean;
  accounts: StoredAccount[];
  onChangeLang: (lang: AppLang) => void;
  onStart: () => void;
  onSelectSavedAccount: (account: StoredAccount) => void;
}

const LANDING_COPY = {
  id: {
    startBtn: 'Mulai',
    startNowBtn: 'Mulai Sekarang',
    eyebrow: 'KECERDASAN BUATAN. KONEKSI MANUSIA.',
    headlineLead: 'AI yang membawa kita ',
    headlineAccent: 'lebih dekat.',
    subcopy:
      'NARA membantumu memahami maksud pesan yang rumit, melatih kepekaan empati, dan menyusun balasan hangat yang tetap terdengar seperti dirimu.',
    tagline: 'Satu percakapan. Pemahaman lebih utuh.',
    savedPrefix: 'Atau lanjutkan dengan akun tersimpan:',
    footerMotto: 'Teknologi mereda. Koneksi tetap ada.',
    exploreCue: 'JELAJAHI NARA',
    featuresEyebrow: 'APA YANG ADA DI DALAM NARA',
    featuresHeading: 'Ruang tenang untuk memahami pesan sebelum menekan kirim.',
    featuresSub:
      'Semua fitur dirancang agar kamu tidak perlu menebak-nebak saat menghadapi percakapan yang penting atau sensitif.',
    highlights: [
      {
        num: '01',
        tag: 'PANDUAN BERTAHAP',
        title: 'Tanya NARA',
        desc: 'Tempel pesan curhat atau situasi yang membingungkan. NARA menganalisa maksud emosionalnya terlebih dahulu, menanyakan konteks hubunganmu satu per satu dengan pilihan ringkas, lalu menyiapkan opsi kerangka balasan yang bisa terus dilanjutkan.',
        points: [
          'Membaca situasi terlebih dulu sebelum menyarankan balasan',
          'Pertanyaan pilihan satu per satu sesuai konteks hubungan & gaya bicaramu',
          'Draf siap disunting, disalin, dan dilanjutkan ke balasan berikutnya'
        ]
      },
      {
        num: '02',
        tag: 'KOREKSI NADA & EMPATI',
        title: 'Skor Empati & Human',
        desc: 'Cek apakah draf pesanmu terasa hangat, tulus, dan natural sebelum dikirim. NARA menyoroti kalimat yang berisiko terdengar kaku, defensif, atau terlalu menggurui.'
      },
      {
        num: '03',
        tag: 'LATIHAN PERCAKAPAN NYATA',
        title: 'Simulasi Skenario & Empathy Lab',
        desc: 'Berlatih merespons percakapan sulit lewat simulasi chat interaktif dan latihan melihat sudut pandang lawan bicara tanpa tekanan situasi nyata.'
      }
    ],
    closingTitle: 'Siap memulai dengan ritmemu sendiri?',
    closingDesc: 'Preferensi bahasa, nama panggilan, dan akun tersimpan hanya di browser perangkat ini.',
    privacyNote: 'Privasi terjaga secara lokal di perangkatmu.'
  },
  en: {
    startBtn: 'Get Started',
    startNowBtn: 'Start Now',
    eyebrow: 'ARTIFICIAL INTELLIGENCE. HUMAN CONNECTION.',
    headlineLead: 'AI that brings us ',
    headlineAccent: 'closer.',
    subcopy:
      'NARA helps you unpack sensitive messages, practice perspective-taking, and shape warm replies that still sound genuinely like you.',
    tagline: 'One conversation. Deeper understanding.',
    savedPrefix: 'Or continue with a saved account:',
    footerMotto: 'Technology fades. Connection stays.',
    exploreCue: 'EXPLORE NARA',
    featuresEyebrow: 'INSIDE NARA',
    featuresHeading: 'A calm space to think through a message before hitting send.',
    featuresSub:
      'Every tool is built to replace guesswork with clarity during delicate or meaningful conversations.',
    highlights: [
      {
        num: '01',
        tag: 'STEP-BY-STEP GUIDANCE',
        title: 'Ask NARA',
        desc: 'Paste a personal message or tricky situation. NARA unpacks the emotional context first, asks concise one-at-a-time questions about your relationship and goal, then drafts adaptable reply frameworks you can refine and continue across turns.',
        points: [
          'Understands the received message before jumping to reply drafts',
          'Short single-question prompts tailored to your relationship and tone',
          'Editable drafts built to carry forward into follow-up replies'
        ]
      },
      {
        num: '02',
        tag: 'TONE & WARMTH CHECK',
        title: 'Empathy & Human Score',
        desc: 'Evaluate how warm, grounded, and natural your draft reads before sending, with concrete notes on phrasing that may sound stiff or overly prescriptive.'
      },
      {
        num: '03',
        tag: 'INTERACTIVE PRACTICE',
        title: 'Scenario Explorer & Empathy Lab',
        desc: 'Rehearse tricky chats through interactive multi-turn simulations and perspective-taking exercises without real-world pressure.'
      }
    ],
    closingTitle: 'Ready to begin at your own pace?',
    closingDesc: 'Your language preference, display name, and saved profiles stay local to this browser.',
    privacyNote: 'Your preferences remain private on this device.'
  }
} as const;

export function LandingIntro({
  lang,
  dark,
  accounts,
  onChangeLang,
  onStart,
  onSelectSavedAccount
}: LandingIntroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const featuresRef = useRef<HTMLElement>(null);
  const c = LANDING_COPY[lang];

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = heroRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery?.matches ?? false;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let phase = 0;

    // Precompute deterministic particle jitter so the mesh stays silky without per-frame allocations
    const COLS = 104;
    const ROWS = 21;
    const TOTAL = COLS * ROWS;
    const uArr = new Float32Array(TOTAL);
    const vArr = new Float32Array(TOTAL);
    const jitterY = new Float32Array(TOTAL);
    const jitterX = new Float32Array(TOTAL);
    const sizeArr = new Float32Array(TOTAL);
    const toneMix = new Float32Array(TOTAL);

    let seed = 4219;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let r = 0; r < ROWS; r++) {
      const vNorm = r / (ROWS - 1);
      for (let col = 0; col < COLS; col++) {
        const idx = r * COLS + col;
        const uNorm = col / (COLS - 1);
        uArr[idx] = uNorm;
        vArr[idx] = vNorm;
        jitterX[idx] = (nextRand() - 0.5) * 0.011;
        jitterY[idx] = (nextRand() - 0.5) * 0.036;
        sizeArr[idx] = 0.85 + nextRand() * 1.35;
        toneMix[idx] = nextRand();
      }
    }

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(320, Math.round(rect.width));
      height = Math.max(460, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    const drawFrame = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Atmospheric Arctic glow tucked beneath the rising right-side ribbon crest
      const glowX = width * 0.74;
      const glowY = height * 0.46;
      const glow = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, Math.max(width, height) * 0.58);
      if (dark) {
        glow.addColorStop(0, 'rgba(67, 165, 255, 0.16)');
        glow.addColorStop(0.45, 'rgba(104, 212, 237, 0.07)');
        glow.addColorStop(1, 'rgba(7, 20, 38, 0)');
      } else {
        glow.addColorStop(0, 'rgba(22, 117, 209, 0.11)');
        glow.addColorStop(0.5, 'rgba(35, 139, 167, 0.04)');
        glow.addColorStop(1, 'rgba(242, 246, 251, 0)');
      }
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      const isCompact = width < 720;

      const evalPoint = (u: number, v: number, jx: number, jy: number) => {
        const uu = u + jx;
        const rise = Math.pow(Math.max(0, uu), 1.45);
        const baselineY = (isCompact ? 0.93 : 0.89) - rise * (isCompact ? 0.58 : 0.82);

        const wave1 = Math.sin(uu * 6.8 - t * 0.85 + v * 3.1) * (0.078 + v * 0.052);
        const wave2 = Math.cos(uu * 11.6 + t * 0.55 - v * 4.1) * 0.038;
        const ribbonSpread = (v - 0.5) * (0.17 + Math.sin(uu * 4.4 + t * 0.45) * 0.08 + rise * 0.11);

        const x = (uu * 1.1 - 0.05) * width;
        const y = (baselineY + wave1 + wave2 + ribbonSpread + jy) * height;
        return { x, y };
      };

      ctx.lineWidth = 0.75;
      for (let r = 0; r < ROWS; r += 3) {
        const v = r / (ROWS - 1);
        const alpha = dark ? 0.06 + (1 - Math.abs(v - 0.5) * 2) * 0.075 : 0.05 + (1 - Math.abs(v - 0.5) * 2) * 0.05;
        ctx.strokeStyle = dark
          ? `rgba(114, 198, 242, ${alpha.toFixed(3)})`
          : `rgba(22, 117, 209, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        for (let col = 0; col < COLS; col += 2) {
          const u = col / (COLS - 1);
          const { x, y } = evalPoint(u, v, 0, 0);
          if (col === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      for (let i = 0; i < TOTAL; i++) {
        const u = uArr[i];
        const v = vArr[i];
        const { x, y } = evalPoint(u, v, jitterX[i], jitterY[i]);

        if (x < -10 || x > width + 10 || y < -10 || y > height + 10) continue;

        const ribbonEnvelope = 0.35 + 0.65 * Math.sin(v * Math.PI);
        const rightFocus = 0.42 + 0.58 * Math.min(1, u * 1.18);
        const shimmer = 0.72 + 0.28 * Math.sin(u * 14 - t * 1.3 + v * 9);
        const crestBoost = 0.85 + 0.3 * Math.exp(-Math.pow((v - 0.25) * 4, 2));
        const alpha = Math.min(0.95, ribbonEnvelope * rightFocus * shimmer * crestBoost * (dark ? 0.85 : 0.6));

        const mix = toneMix[i];
        if (dark) {
          if (mix > 0.7) {
            ctx.fillStyle = `rgba(235, 246, 255, ${alpha.toFixed(3)})`;
          } else if (mix > 0.32) {
            ctx.fillStyle = `rgba(114, 198, 242, ${alpha.toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(67, 165, 255, ${(alpha * 0.92).toFixed(3)})`;
          }
        } else {
          if (mix > 0.65) {
            ctx.fillStyle = `rgba(22, 117, 209, ${alpha.toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(35, 139, 167, ${(alpha * 0.9).toFixed(3)})`;
          }
        }

        const sz = sizeArr[i];
        ctx.fillRect(x, y, sz, sz);
      }

      canvas.dataset.waveReady = 'true';
    };

    resize();
    drawFrame(0);

    let lastTs = performance.now();
    const tick = (now: number) => {
      if (!document.hidden && !reducedMotion && now - lastTs >= 38) {
        const dt = Math.min(0.06, (now - lastTs) / 1000);
        phase += dt * 0.75;
        drawFrame(phase);
        lastTs = now;
      }
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    const onResize = () => {
      resize();
      drawFrame(phase);
    };
    const onMotionChange = (ev: MediaQueryListEvent) => {
      reducedMotion = ev.matches;
      if (reducedMotion && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
        drawFrame(phase);
      } else if (!reducedMotion && !rafId) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('resize', onResize);
    motionQuery?.addEventListener?.('change', onMotionChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      motionQuery?.removeEventListener?.('change', onMotionChange);
    };
  }, [dark]);

  const scrollToFeatures = () => {
    featuresRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollTopAndStart = () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    onStart();
  };

  const featured = c.highlights[0];
  const secondaryHighlights = c.highlights.slice(1);

  return (
    <div className="landing-page">
      <section ref={heroRef} className="landing-hero">
        <canvas
          ref={canvasRef}
          className="landing-wave-canvas"
          data-testid="landing-wave-canvas"
          aria-hidden="true"
        />

        <header className="landing-topbar">
          <div className="landing-brand">
            <div className="brand-mark landing-brand-mark">
              <img
                src="/assets/aistudio/file_00000000b03882118fef863f303f86df_ca630384.png"
                alt="Logo NARA"
                className="brand-logo-img"
              />
            </div>
            <span className="landing-brand-name">NARA</span>
          </div>

          <div className="landing-topbar-actions">
            <div
              className="landing-lang-switch"
              role="group"
              aria-label={lang === 'id' ? 'Pilihan bahasa' : 'Language selector'}
            >
              <button
                type="button"
                className={lang === 'id' ? 'active' : ''}
                onClick={() => onChangeLang('id')}
                aria-pressed={lang === 'id'}
              >
                ID
              </button>
              <button
                type="button"
                className={lang === 'en' ? 'active' : ''}
                onClick={() => onChangeLang('en')}
                aria-pressed={lang === 'en'}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              className="landing-nav-cta"
              onClick={scrollTopAndStart}
            >
              <span>{c.startBtn}</span>
              <ArrowUpRight size={15} />
            </button>
          </div>
        </header>

        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <p className="landing-eyebrow">{c.eyebrow}</p>
            <h1 className="landing-headline">
              {c.headlineLead}
              <span>{c.headlineAccent}</span>
            </h1>
            <p className="landing-subcopy">{c.subcopy}</p>

            <div className="landing-cta-row">
              <button
                type="button"
                className="landing-primary-cta"
                onClick={scrollTopAndStart}
              >
                <span>{c.startBtn}</span>
                <ArrowRight size={16} />
              </button>
              <span className="landing-cta-tagline">{c.tagline}</span>
            </div>

            {accounts.length > 0 && (
              <div className="landing-saved-accounts">
                <span>{c.savedPrefix}</span>
                <div className="landing-saved-list">
                  {accounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      className="saved-account-pill"
                      onClick={() => onSelectSavedAccount(acc)}
                    >
                      <span className="avatar tiny">{acc.name.slice(0, 1).toUpperCase()}</span>
                      <span>{acc.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="landing-hero-foot">
          <span className="landing-motto">{c.footerMotto}</span>
          <button
            type="button"
            className="landing-explore-cue"
            onClick={scrollToFeatures}
          >
            <span>{c.exploreCue}</span>
            <ArrowDown size={14} />
          </button>
        </div>
      </section>

      <section
        id="nara-highlights"
        ref={featuresRef}
        className="landing-features-section"
        aria-labelledby="nara-highlights-heading"
      >
        <div className="landing-features-container">
          <div className="landing-features-head">
            <p className="landing-eyebrow">{c.featuresEyebrow}</p>
            <h2 id="nara-highlights-heading">{c.featuresHeading}</h2>
            <p>{c.featuresSub}</p>
          </div>

          <div className="landing-bento">
            <article className="landing-feature-featured">
              <div className="landing-feature-meta">
                <span className="landing-feature-num">{featured.num}</span>
                <span className="landing-feature-tag">{featured.tag}</span>
              </div>
              <div className="landing-feature-split">
                <div>
                  <h3>{featured.title}</h3>
                  <p>{featured.desc}</p>
                </div>
                <ul className="landing-feature-points">
                  {featured.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
            </article>

            <div className="landing-feature-pair">
              {secondaryHighlights.map((item) => (
                <article key={item.num} className="landing-feature-card">
                  <div className="landing-feature-meta">
                    <span className="landing-feature-num">{item.num}</span>
                    <span className="landing-feature-tag">{item.tag}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </article>
              ))}
            </div>
          </div>

          <footer className="landing-bottom-footer">
            <div className="landing-bottom-copy">
              <b>{c.closingTitle}</b>
              <p>
                <ShieldCheck size={14} />
                <span>{c.closingDesc}</span>
              </p>
            </div>
            <button
              type="button"
              className="landing-primary-cta"
              onClick={scrollTopAndStart}
            >
              <span>{c.startNowBtn}</span>
              <ArrowRight size={16} />
            </button>
          </footer>
        </div>
      </section>
    </div>
  );
}
