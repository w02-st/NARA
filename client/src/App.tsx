import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Activity, AlertTriangle, ArrowRight, ArrowUpRight, BookOpen, Brain, Check, ChevronDown,
  ChevronRight, Compass, Globe2, HeartHandshake,
  Lightbulb, LogOut, Menu, MessageCircle, MessageSquareText,
  Plus, RefreshCw, Settings2, ShieldCheck, Sparkles, Trash2,
  UserPlus, Users, WandSparkles, X, Bookmark, Clock3, Home, Route,
  PanelLeftClose, PanelLeftOpen, Sun, Moon, Quote, CheckCircle2, ChevronUp, Gauge
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ScenarioExplorer } from './components/ScenarioExplorer';
import { JourneyModal, type JourneyDraftData } from './components/JourneyModal';
import { EmpathyLab } from './components/EmpathyLab';
import { ScoreChecker } from './components/ScoreChecker';
import { TanyaNaraWorkspace, type NaraWorkspaceMode, type SimpleChatMessage } from './components/TanyaNaraWorkspace';
import { LandingIntro } from './components/LandingIntro';
import { CommunicationLibrary } from './components/CommunicationLibrary';
import { NaraMascotIcon } from './components/NaraMascotIcon';
import { LIBRARY_MODULES } from './data/libraryModules';
import { markLibraryModuleCompleted, parseCompletedLibraryStorage } from './utils/libraryProgress';

import {
  getNextOnboardStage,
  getPrevOnboardStage,
  ONBOARD_STAGE_ORDER,
  removeAccountFromList,
  resolveInitialSession,
  type OnboardStage,
  type StoredAccount
} from './utils/onboardingFlow';

type Lang = 'en' | 'id';
type Section = 'overview' | 'journey' | 'nara' | 'score' | 'empathy' | 'scenarios' | 'library' | 'progress' | 'community' | 'profile';
type Message = SimpleChatMessage;
type LocalAccount = StoredAccount;

const ALLOWED_SECTIONS: readonly Section[] = ['overview','journey','nara','score','empathy','scenarios','library','progress','community','profile'];
const PROFILES_KEY = 'nara-profiles';
const ACTIVE_PROFILE_KEY = 'nara-active-profile';
const LIBRARY_PROGRESS_KEY = 'nara-completed-library';

const copy = {
  en: {
    nav: ['Overview','My Journey','Ask NARA','Empathy & Human Score','Empathy Lab','Scenario Explorer','Communication Library','My Progress','Community'],
    welcome: 'Good to see you again', subtitle: 'Every conversation is a chance to understand a little more.', daily: 'TODAY’S INSIGHT', insight: 'Understanding starts with curiosity, not assumptions.', insightText: 'Before you respond, pause and ask what the other person might need. You do not have to agree to show that you are listening.', quick: 'Quick actions', journey: 'Your journey', journeyText: 'Small steps make thoughtful communication a habit.', continue: 'Continue journey', explore: 'Explore scenarios', recent: 'Recent activity', recommended: 'Picked for your growth', viewAll: 'View all', ask: 'Ask NARA anything…', send: 'Send', newChat: 'New conversation', history: 'Recent conversations', tools: 'Context & tools', mode: 'Choose a mode', modes: ['Guided Response','Ask NARA','Improve My Message','Understand a Situation','Communication Reflection'], modesDesc: ['Build a thoughtful reply, step by step.','Talk through a communication question.','Make your draft clearer and more natural.','Separate facts from assumptions.','Reflect on a conversation and what you learned.'], placeholder: 'Type a message or describe what is happening…', attach: 'Attach image', privacy: 'Please remove names and personal details before sharing screenshots.', welcomeAI: 'What would you like to work through?', welcomeAIText: 'Share a situation, paste a message, or ask a question. For reply help, NARA will guide you step by step.', choose: 'Try a starting point', prompt1: 'Help me respond with empathy', prompt2: 'I am not sure how to interpret this message', prompt3: 'Can you improve this draft?', language: 'Language', interface: 'Interface', aiLanguage: 'AI response language', follow: 'Follow my language', id: 'Bahasa Indonesia', en: 'English', saved: 'Saved to My Collection', copied: 'Copied', thinking: 'NARA is thinking…', you: 'You', assistant: 'NARA', welcomeTitle: 'Welcome to NARA', welcomeDesc: 'A thoughtful space to understand more and connect better.', getStarted: 'Enter workspace', skip: 'Skip for now', name: 'What should NARA call you?', context: 'Where do you communicate most?', tone: 'Your preferred tone', goal: 'What would you like to improve?', finish: 'Let’s begin', back: 'Back', next: 'Continue', overview: 'Your communication space',    stages: ['Situation','Understanding','Response Frameworks','Personalize Response','Reflection'], stagesDesc: ['Describe what is happening.','Explore facts, needs & perspectives with AI help or review.','Choose a response framework to follow.','Personalize the words and check scores.','Reflect on what you learned.'], start: 'Start a new journey', scenarioTitle: 'Explore a situation', scenarioDesc: 'Practice with a guided scenario or bring something from your own day.', own: 'My own situation', guided: 'NARA scenarios', libraryTitle: 'Learn at your own pace', empathyTitle: 'Practice seeing another perspective', progressTitle: 'Growth over time', communityTitle: 'A thoughtful community', profileTitle: 'Settings & Profile', save: 'Save', clear: 'Clear', uploadHint: 'Add an image (PNG, JPG, WEBP)', empty: 'Nothing here yet', askTitle: 'Ask NARA', contextTitle: 'Conversation context', goalLabel: 'Communication goal', toneLabel: 'Tone', relationship: 'Relationship', chooseGoal: 'Choose a goal', chooseTone: 'Choose a tone', chooseRelation: 'Choose a relationship', showTools: 'Show context', hideTools: 'Hide context', imageAdded: 'Image attached. Add a message to send it to NARA.', error: 'Something went wrong. Please try again.', noApi: 'Gemini is not connected yet. Add your API key in the server .env file.', aiPowered: 'Powered by Google Gemini', prototype: 'Prototype workspace', collection: 'My Collection', settings: 'Settings', signout: 'Reset onboarding', menu: 'Menu', close: 'Close', feature: 'Explore feature', startHere: 'Start here', viewJourney: 'View journey', dailyChallenge: 'Daily practice', complete: 'Complete', minutes: 'min', search: 'Search', archive: 'Archive', noHistory: 'Your conversations will appear here.', messageCount: 'messages', disclaimer: 'NARA offers communication support, not professional counselling or a substitute for trusted people in your life.'
  },
  id: {
    nav: ['Overview','Perjalanan Saya','Tanya NARA','Skor Empati & Human','Empathy Lab','Jelajahi Skenario','Perpustakaan Komunikasi','Progres Saya','Komunitas'],
    welcome: 'Senang melihatmu kembali', subtitle: 'Setiap percakapan adalah kesempatan untuk lebih memahami.', daily: 'INSIGHT HARI INI', insight: 'Pemahaman dimulai dari rasa ingin tahu, bukan asumsi.', insightText: 'Sebelum merespons, berhentilah sejenak dan pikirkan apa yang mungkin dibutuhkan orang lain. Kamu tidak harus selalu setuju untuk menunjukkan bahwa kamu mendengarkan.', quick: 'Aksi cepat', journey: 'Perjalananmu', journeyText: 'Langkah kecil dapat membentuk kebiasaan komunikasi yang penuh perhatian.', continue: 'Lanjutkan perjalanan', explore: 'Jelajahi skenario', recent: 'Aktivitas terbaru', recommended: 'Rekomendasi untukmu', viewAll: 'Lihat semua', ask: 'Tanyakan apa saja kepada NARA…', send: 'Kirim', newChat: 'Percakapan baru', history: 'Percakapan terbaru', tools: 'Konteks & alat', mode: 'Pilih mode', modes: ['Panduan Merespons','Tanya NARA','Perbaiki Pesan Saya','Pahami Situasi','Refleksi Komunikasi'], modesDesc: ['Susun balasan langkah demi langkah.','Diskusikan pertanyaan seputar komunikasi.','Buat draf lebih jelas dan alami.','Pisahkan fakta dari asumsi.','Refleksikan percakapan dan pembelajaranmu.'], placeholder: 'Tulis pesan atau ceritakan situasinya…', attach: 'Lampirkan gambar', privacy: 'Hapus nama dan detail pribadi sebelum membagikan tangkapan layar.', welcomeAI: 'Apa yang ingin kamu diskusikan?', welcomeAIText: 'Ceritakan situasi, tempel pesan, atau ajukan pertanyaan. Untuk bantuan membalas, NARA akan memandumu satu per satu.', choose: 'Mulai dari sini', prompt1: 'Bantu saya merespons dengan empati', prompt2: 'Saya belum yakin bagaimana memahami pesan ini', prompt3: 'Bisakah kamu memperbaiki draf ini?', language: 'Bahasa', interface: 'Antarmuka', aiLanguage: 'Bahasa respons AI', follow: 'Ikuti bahasa saya', id: 'Bahasa Indonesia', en: 'English', saved: 'Disimpan ke Koleksi Saya', copied: 'Disalin', thinking: 'NARA sedang berpikir…', you: 'Kamu', assistant: 'NARA', welcomeTitle: 'Selamat datang di NARA', welcomeDesc: 'Ruang untuk memahami lebih banyak dan membangun hubungan yang lebih baik.', getStarted: 'Masuk ke workspace', skip: 'Lewati dulu', name: 'NARA sebaiknya memanggilmu siapa?', context: 'Dalam konteks apa kamu paling sering berkomunikasi?', tone: 'Gaya komunikasi pilihanmu', goal: 'Apa yang ingin kamu tingkatkan?', finish: 'Mari mulai', back: 'Kembali', next: 'Lanjutkan', overview: 'Ruang komunikasimu', stages: ['Situasi','Pemahaman','Respons','Personalisasi Respons','Refleksi'], stagesDesc: ['Ceritakan apa yang sedang terjadi.','Tulis pemahamanmu & gunakan Bantuan AI untuk menggali atau memeriksanya.','Langsung pilih kerangka respon yang tepat.','Sesuaikan kata-kata & cek Skor Empati/Human.','Refleksikan hal yang kamu pelajari.'], start: 'Mulai perjalanan baru', scenarioTitle: 'Jelajahi situasi', scenarioDesc: 'Berlatih dengan skenario panduan atau ceritakan pengalamanmu sendiri.', own: 'Situasi saya sendiri', guided: 'Skenario NARA', libraryTitle: 'Belajar sesuai ritmemu', empathyTitle: 'Berlatih melihat sudut pandang lain', progressTitle: 'Perkembangan dari waktu ke waktu', communityTitle: 'Komunitas yang suportif', profileTitle: 'Pengaturan & Profil', save: 'Simpan', clear: 'Hapus', uploadHint: 'Tambahkan gambar (PNG, JPG, WEBP)', empty: 'Belum ada konten', askTitle: 'Tanya NARA', contextTitle: 'Konteks percakapan', goalLabel: 'Tujuan komunikasi', toneLabel: 'Nada bicara', relationship: 'Hubungan', chooseGoal: 'Pilih tujuan', chooseTone: 'Pilih nada', chooseRelation: 'Pilih hubungan', showTools: 'Tampilkan konteks', hideTools: 'Sembunyikan konteks', imageAdded: 'Gambar terlampir. Tambahkan pesan untuk mengirimkannya ke NARA.', error: 'Terjadi kesalahan. Silakan coba lagi.', noApi: 'Gemini belum terhubung. Tambahkan API key di file .env server.', aiPowered: 'Didukung Google Gemini', prototype: 'Workspace prototipe', collection: 'Koleksi Saya', settings: 'Pengaturan', signout: 'Atur ulang onboarding', menu: 'Menu', close: 'Tutup', feature: 'Jelajahi fitur', startHere: 'Mulai di sini', viewJourney: 'Lihat perjalanan', dailyChallenge: 'Latihan harian', complete: 'Selesai', minutes: 'mnt', search: 'Cari', archive: 'Arsipkan', noHistory: 'Percakapanmu akan muncul di sini.', messageCount: 'pesan', disclaimer: 'NARA membantu komunikasi, bukan konseling profesional atau pengganti orang tepercaya dalam hidupmu.'
  }
} as const;

type AppIcon = LucideIcon | typeof NaraMascotIcon;
const navIcons: AppIcon[] = [Home, Route, NaraMascotIcon, Gauge, HeartHandshake, Compass, BookOpen, Activity, Users];
const quickIcons: AppIcon[] = [NaraMascotIcon, Route, HeartHandshake, Compass];
const quickSections: Section[] = ['nara','journey','empathy','scenarios'];
const quickLabels = { en: ['Ask NARA','Continue journey','Practice empathy','Explore scenarios'], id: ['Tanya NARA','Lanjutkan perjalanan','Latih empati','Jelajahi skenario'] };
const toneOptions = ['Warm & Empathetic','Casual & Natural','Calm & Thoughtful','Direct & Clear','Supportive & Reassuring','Professional & Polite'];
const localizedOption = (value: string, lang: Lang) => {
  if (lang === 'en') return value;
  const labels: Record<string,string> = {
    'Personal & Friendship':'Pribadi & Pertemanan','Family & Relationships':'Keluarga & Relasi','Academic Communication':'Komunikasi Akademik','Professional Communication':'Komunikasi Profesional','Social & Digital Communication':'Sosial & Digital','General Communication':'Komunikasi Umum',
    'Warm & Empathetic':'Hangat & Empatik','Casual & Natural':'Santai & Alami','Calm & Thoughtful':'Tenang & Penuh Pertimbangan','Direct & Clear':'Langsung & Jelas','Supportive & Reassuring':'Suportif & Menenangkan','Professional & Polite':'Profesional & Sopan',
    'Understanding Others':'Memahami Orang Lain','Expressing Empathy':'Menunjukkan Empati','Building Confidence':'Membangun Kepercayaan Diri','Improving Responses':'Memperbaiki Respons','Active Listening':'Mendengarkan Aktif','Digital Communication':'Komunikasi Digital',
    'Understand better':'Memahami lebih baik','Show care':'Menunjukkan kepedulian','Offer support':'Memberi dukungan','Ask for information':'Meminta informasi','Set a boundary':'Menetapkan batasan','Resolve misunderstanding':'Menyelesaikan kesalahpahaman','Express my perspective':'Menyampaikan sudut pandang',
    'Friend':'Teman','Family':'Keluarga','Classmate':'Teman sekelas','Colleague':'Rekan kerja','Partner':'Pasangan','Other':'Lainnya'
  };
  return labels[value] || value;
};
const overviewLessonIcons: LucideIcon[] = [MessageCircle, Brain, MessageSquareText, Globe2];

function App() {
  const urlParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const autostart = urlParams.get('autostart') === '1';

  const initialSession = useMemo(
    () =>
      resolveInitialSession({
        profilesRaw: localStorage.getItem(PROFILES_KEY),
        activeProfileId: localStorage.getItem(ACTIVE_PROFILE_KEY),
        onboardedFlag: localStorage.getItem('nara-onboarded'),
        legacyName: localStorage.getItem('nara-name'),
        legacyLang: localStorage.getItem('nara-lang'),
        autostart,
        requestedSection: urlParams.get('section'),
        allowedSections: ALLOWED_SECTIONS
      }),
    [autostart, urlParams]
  );

  const [accounts, setAccounts] = useState<LocalAccount[]>(initialSession.accounts);
  const [activeAccountId, setActiveAccountId] = useState<string>(initialSession.activeAccountId);
  const activeAccount = useMemo(
    () => accounts.find(a => a.id === activeAccountId) || null,
    [accounts, activeAccountId]
  );

  const [lang, setLang] = useState<Lang>(() => {
    const qLang = urlParams.get('lang');
    if (qLang === 'id' || qLang === 'en') return qLang;
    if (activeAccount?.lang) return activeAccount.lang;
    const savedLang = localStorage.getItem('nara-lang');
    if (savedLang === 'id' || savedLang === 'en') return savedLang;
    return 'id';
  });
  const t = copy[lang];
  const [section, setSection] = useState<Section>(initialSession.initialSection as Section);
  const [mobileNav, setMobileNav] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(true);
  const [name, setName] = useState(() => activeAccount?.name || '');
  const [onboarding, setOnboarding] = useState(initialSession.shouldShowOnboarding);
  const [addingAccount, setAddingAccount] = useState(false);
  const [onboardStage, setOnboardStage] = useState<OnboardStage>('intro');
  const [context, setContext] = useState(activeAccount?.context || 'Personal & Friendship');
  const [tone, setTone] = useState(activeAccount?.tone || 'Warm & Empathetic');
  const [goal, setGoal] = useState(activeAccount?.goal || 'Understanding Others');
  const [aiLanguage, setAiLanguage] = useState(activeAccount?.aiLanguage || 'Follow my language');
  const [messages, setMessages] = useState<Message[]>([]);
  const [mode, setMode] = useState<NaraWorkspaceMode>('Guided Response');
  const [naraResetToken, setNaraResetToken] = useState(0);
  const [scorePrefill, setScorePrefill] = useState<{ draft: string; context: string; id: number } | null>(null);
  const [history, setHistory] = useState<Array<{ id: string; title: string; messages: Message[] }>>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [journeyStep, setJourneyStep] = useState(0);
  const [journeyModal, setJourneyModal] = useState(false);
  const [completedJourneys, setCompletedJourneys] = useState<Array<{ id: string; title: string; reflection: string; date: number }>>([]);
  const [completedScenarios, setCompletedScenarios] = useState<string[]>([]);
  const [completedEmpathy, setCompletedEmpathy] = useState<string[]>([]);
  const [completedLibrary, setCompletedLibrary] = useState<string[]>(() =>
    parseCompletedLibraryStorage(localStorage.getItem(LIBRARY_PROGRESS_KEY))
  );
  const [libraryLaunchRequest, setLibraryLaunchRequest] = useState<{ id: string; token: number } | null>(null);
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [topMenuOpen, setTopMenuOpen] = useState(false);
  const [deleteAccountConfirm, setDeleteAccountConfirm] = useState(false);
  const [toast, setToast] = useState('');
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const topMenuRef = useRef<HTMLDivElement>(null);
  const pageScrollRef = useRef<HTMLDivElement>(null);
  const isIndo = lang === 'id';

  useEffect(() => { localStorage.setItem('nara-lang', lang); document.documentElement.lang = lang; }, [lang]);
  useEffect(() => {
    if (accounts.length > 0) {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(accounts));
    } else {
      localStorage.removeItem(PROFILES_KEY);
    }
  }, [accounts]);
  useEffect(() => {
    if (!onboarding && activeAccountId) {
      localStorage.setItem(ACTIVE_PROFILE_KEY, activeAccountId);
    }
  }, [activeAccountId, onboarding]);
  useEffect(() => {
    if (onboarding || !activeAccountId) return;
    setAccounts(prev => prev.map(acc => acc.id === activeAccountId ? { ...acc, name: name || acc.name, context, tone, goal, lang, aiLanguage } : acc));
  }, [name, context, tone, goal, lang, aiLanguage, activeAccountId, onboarding]);
  useEffect(() => {
    if (completedLibrary.length > 0) {
      localStorage.setItem(LIBRARY_PROGRESS_KEY, JSON.stringify(completedLibrary));
    } else {
      localStorage.removeItem(LIBRARY_PROGRESS_KEY);
    }
  }, [completedLibrary]);
  useEffect(() => {
    if (!accountMenuOpen && !topMenuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (accountMenuOpen && accountMenuRef.current && !accountMenuRef.current.contains(target)) {
        setAccountMenuOpen(false);
      }
      if (topMenuOpen && topMenuRef.current && !topMenuRef.current.contains(target)) {
        setTopMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false);
        setTopMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [accountMenuOpen, topMenuOpen]);
  useEffect(() => { if (toast) { const timer = window.setTimeout(() => setToast(''), 2200); return () => clearTimeout(timer); } }, [toast]);
  const nav = useMemo(() => t.nav.map((label, i) => ({ label, section: (['overview','journey','nara','score','empathy','scenarios','library','progress','community'] as Section[])[i], Icon: navIcons[i] })), [t]);
  const changeSection = (s: Section) => {
    setSection(s);
    if (s !== 'library') setLibraryLaunchRequest(null);
    setMobileNav(false);
    setAccountMenuOpen(false);
    setTopMenuOpen(false);
    setDeleteAccountConfirm(false);
    pageScrollRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  };
  const newConversation = () => {
    if (messages.length) {
      setHistory(h => [{ id: crypto.randomUUID(), title: messages.find(m => m.role === 'user')?.text.slice(0, 42) || 'New conversation', messages }, ...h]);
    }
    setMessages([]);
    setMode('Guided Response');
    setNaraResetToken(prev => prev + 1);
    changeSection('nara');
  };
  const saveMessage = (text: string) => { setSaved(prev => prev.includes(text) ? prev : [text, ...prev]); setToast(t.saved); };
  const copyText = async (text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setToast(t.copied);
        return;
      }
      throw new Error('Clipboard API unavailable');
    } catch {
      try {
        const el = document.createElement('textarea');
        el.value = text;
        el.setAttribute('readonly', '');
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(el);
        if (copied) {
          setToast(t.copied);
          return;
        }
      } catch {
        // ignore fallback failure
      }
      setToast(isIndo ? 'Tidak dapat menyalin.' : 'Could not copy.');
    }
  };
  const applyAccount = (acc: LocalAccount) => {
    setActiveAccountId(acc.id);
    setName(acc.name);
    setContext(acc.context);
    setTone(acc.tone);
    setGoal(acc.goal);
    setLang(acc.lang);
    setAiLanguage(acc.aiLanguage);
    localStorage.setItem('nara-name', acc.name);
    localStorage.setItem(ACTIVE_PROFILE_KEY, acc.id);
    localStorage.setItem('nara-onboarded', 'yes');
  };
  const switchAccount = (acc: LocalAccount) => {
    applyAccount(acc);
    setMessages([]);
    setHistory([]);
    setNaraResetToken(prev => prev + 1);
    setAccountMenuOpen(false);
    setTopMenuOpen(false);
    setMobileNav(false);
    setOnboarding(false);
    setAddingAccount(false);
    setSection('overview');
    setToast(acc.lang === 'id' ? `Beralih ke akun ${acc.name}` : `Switched to ${acc.name}`);
  };
  const startAddAccount = () => {
    setAccountMenuOpen(false);
    setTopMenuOpen(false);
    setMobileNav(false);
    setAddingAccount(true);
    setName('');
    setContext('Personal & Friendship');
    setTone('Warm & Empathetic');
    setGoal('Understanding Others');
    setOnboardStage('language');
    setOnboarding(true);
  };
  const cancelAddAccount = () => {
    if (activeAccount) {
      applyAccount(activeAccount);
    }
    setAddingAccount(false);
    setOnboarding(false);
  };
  const signOutAccount = () => {
    localStorage.removeItem('nara-onboarded');
    localStorage.removeItem(ACTIVE_PROFILE_KEY);
    setMessages([]);
    setHistory([]);
    setNaraResetToken(prev => prev + 1);
    setAccountMenuOpen(false);
    setTopMenuOpen(false);
    setDeleteAccountConfirm(false);
    setMobileNav(false);
    setAddingAccount(false);
    setName('');
    setSection('overview');
    setOnboardStage('intro');
    setOnboarding(true);
    setToast(isIndo ? 'Kamu telah keluar dari sesi ini.' : 'You signed out of this session.');
  };
  const deleteActiveAccount = () => {
    const targetId = activeAccount?.id || activeAccountId;
    const deletedName = activeAccount?.name || name.trim();
    const { remainingAccounts, nextActiveAccount, requiresOnboarding } = removeAccountFromList(accounts, targetId);

    setAccounts(remainingAccounts);
    setDeleteAccountConfirm(false);
    setAccountMenuOpen(false);
    setTopMenuOpen(false);
    setMobileNav(false);
    setMessages([]);
    setHistory([]);
    setNaraResetToken(prev => prev + 1);

    if (requiresOnboarding || !nextActiveAccount) {
      localStorage.removeItem(PROFILES_KEY);
      localStorage.removeItem(ACTIVE_PROFILE_KEY);
      localStorage.removeItem(LIBRARY_PROGRESS_KEY);
      localStorage.removeItem('nara-onboarded');
      localStorage.removeItem('nara-name');
      setActiveAccountId('');
      setName('');
      setContext('Personal & Friendship');
      setTone('Warm & Empathetic');
      setGoal('Understanding Others');
      setAiLanguage('Follow my language');
      setSaved([]);
      setCompletedJourneys([]);
      setCompletedScenarios([]);
      setCompletedEmpathy([]);
      setCompletedLibrary([]);
      setLibraryLaunchRequest(null);
      setJourneyStep(0);
      setAddingAccount(false);
      setSection('overview');
      setOnboardStage('intro');
      setOnboarding(true);
      setToast(
        isIndo
          ? `Akun${deletedName ? ` ${deletedName}` : ''} berhasil dihapus.`
          : `Account${deletedName ? ` ${deletedName}` : ''} deleted.`
      );
      return;
    }

    applyAccount(nextActiveAccount);
    setSection('overview');
    setToast(
      isIndo
        ? `Akun${deletedName ? ` ${deletedName}` : ''} dihapus. Beralih ke ${nextActiveAccount.name}.`
        : `Account${deletedName ? ` ${deletedName}` : ''} deleted. Switched to ${nextActiveAccount.name}.`
    );
  };
  const finishOnboarding = () => {
    const cleanName = name.trim() || (isIndo ? 'Teman' : 'Friend');
    setName(cleanName);
    localStorage.setItem('nara-name', cleanName);
    localStorage.setItem('nara-onboarded', 'yes');
    if (addingAccount || !activeAccountId || accounts.length === 0) {
      const existing = accounts.find(a => a.name.toLowerCase() === cleanName.toLowerCase());
      if (addingAccount || !existing) {
        const created: LocalAccount = { id: crypto.randomUUID(), name: cleanName, context, tone, goal, lang, aiLanguage };
        setAccounts(prev => [created, ...prev]);
        setActiveAccountId(created.id);
        localStorage.setItem(ACTIVE_PROFILE_KEY, created.id);
        setMessages([]);
        setHistory([]);
      } else {
        const updated: LocalAccount = { ...existing, name: cleanName, context, tone, goal, lang, aiLanguage };
        setAccounts(prev => prev.map(a => a.id === existing.id ? updated : a));
        setActiveAccountId(existing.id);
        localStorage.setItem(ACTIVE_PROFILE_KEY, existing.id);
      }
      setToast(isIndo ? `Masuk sebagai ${cleanName}` : `Signed in as ${cleanName}`);
    } else if (activeAccountId) {
      setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, name: cleanName, context, tone, goal, lang, aiLanguage } : a));
    }
    setAddingAccount(false);
    setOnboarding(false);
    setSection('overview');
  };
  const startJourney = () => { setJourneyStep(0); setJourneyModal(true); };
  const openInNaraChat = (prompt: string) => {
    setMode('Ask NARA');
    setMessages(prev => [...prev, { id: crypto.randomUUID(), role: 'user', text: prompt, timestamp: Date.now() }]);
    changeSection('nara');
  };
  const handleCompleteJourney = (entry: JourneyDraftData) => {
    setCompletedJourneys((prev) => [
      {
        id: crypto.randomUUID(),
        title: entry.situation.trim().slice(0, 60) || (isIndo ? 'Perjalanan Komunikasi' : 'Communication Journey'),
        reflection: entry.reflection.trim() || entry.humanizedDraft.trim(),
        date: Date.now()
      },
      ...prev
    ]);
    setJourneyModal(false);
    setToast(isIndo ? 'Perjalanan & refleksi tersimpan!' : 'Journey & reflection saved!');
  };
  const handleCompleteScenario = (scenarioId: string) => {
    setCompletedScenarios((prev) => (prev.includes(scenarioId) ? prev : [...prev, scenarioId]));
    setToast(isIndo ? 'Simulasi skenario selesai!' : 'Scenario simulation complete!');
  };
  const handleCompleteEmpathy = (practiceKey: string) => {
    setCompletedEmpathy((prev) => (prev.includes(practiceKey) ? prev : [...prev, practiceKey]));
  };
  const handleCompleteLibraryModule = (moduleId: string) => {
    setCompletedLibrary((prev) => {
      const alreadyDone = prev.includes(moduleId);
      const next = markLibraryModuleCompleted(prev, moduleId);
      if (!alreadyDone) {
        setToast(isIndo ? 'Modul ditandai selesai!' : 'Module marked as completed!');
      }
      return next;
    });
  };
  const scrollPageToTop = useCallback(() => {
    pageScrollRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, []);

  const onboardSetupIndex = Math.max(0, ONBOARD_STAGE_ORDER.indexOf(onboardStage) - 1);
  const displayName = name.trim() || (isIndo ? 'Teman' : 'Friend');

  const renderOnboardingCard = () => (
    <div className="onboarding-modal onboarding-card">
      <div className="onboard-brand">
        <div className="brand-mark">
          <img
            src="/assets/aistudio/file_00000000b03882118fef863f303f86df_ca630384.png"
            alt="Logo NARA"
            className="brand-logo-img"
          />
        </div>
        <b>NARA</b>
        {onboardStage === 'intro' ? (
          <div className="onboard-lang-mini" role="group" aria-label={t.language}>
            <button type="button" className={lang === 'id' ? 'active' : ''} onClick={() => setLang('id')}>ID</button>
            <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
          </div>
        ) : (
          <span className="onboard-progress">{onboardSetupIndex + 1} / 5</span>
        )}
      </div>

      {onboardStage !== 'intro' && (
        <div className="onboard-progress-bar">
          <i style={{ width: `${(onboardSetupIndex + 1) * 20}%` }} />
        </div>
      )}

      {onboardStage === 'intro' ? (
        <div className="onboard-intro-body">
          <div className="eyebrow">
            <Sparkles size={13} />
            {isIndo ? 'RUANG KOMUNIKASI MANUSIA' : 'HUMAN COMMUNICATION SPACE'}
          </div>
          <h1>
            {isIndo
              ? 'Pahami pesan lebih dalam, balas dengan lebih manusiawi.'
              : 'Understand messages deeply, reply in your own voice.'}
          </h1>
          <p>
            {isIndo
              ? 'NARA membantu kamu memahami maksud chat curhat, berlatih empati, dan menyusun balasan yang hangat tanpa terasa kaku.'
              : 'NARA helps you unpack sensitive messages, practice empathy, and craft warm replies that still sound like you.'}
          </p>

          <ul className="intro-feature-list">
            <li>
              <span>01</span>
              <span>{isIndo ? 'Analisa curhat dulu, baru susun kerangka balasan bertahap.' : 'Read the situation first, then shape thoughtful reply frameworks.'}</span>
            </li>
            <li>
              <span>02</span>
              <span>{isIndo ? 'Cek Skor Empati & kealamian pesan sebelum dikirim.' : 'Check Empathy & Human Score before sending any reply.'}</span>
            </li>
            <li>
              <span>03</span>
              <span>{isIndo ? 'Latihan skenario & perspektif dalam situasi nyata.' : 'Practice real conversations and perspective-taking calmly.'}</span>
            </li>
          </ul>

          {!addingAccount && accounts.length > 0 && (
            <div className="onboard-saved-accounts">
              <span>{isIndo ? 'Atau lanjutkan dengan akun tersimpan:' : 'Or continue with a saved account:'}</span>
              <div>
                {accounts.map(acc => (
                  <button key={acc.id} type="button" className="saved-account-pill" onClick={() => switchAccount(acc)}>
                    <span className="avatar tiny">{acc.name.slice(0, 1).toUpperCase()}</span>
                    <span>{acc.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="onboard-footer intro-footer">
            <button type="button" className="primary-btn full-mobile" onClick={() => setOnboardStage('language')}>
              {isIndo ? 'Mulai' : 'Get Started'}
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      ) : onboardStage === 'language' ? (
        <>
          <div className="eyebrow">01 · {isIndo ? 'PILIH BAHASA' : 'CHOOSE LANGUAGE'}</div>
          <h1>{isIndo ? 'Bahasa apa yang ingin kamu gunakan?' : 'Which language would you like to use?'}</h1>
          <p>{isIndo ? 'Bahasa ini dipakai untuk menu aplikasi dan panduan NARA.' : 'This sets your app interface and NARA guidance language.'}</p>

          <div className="lang-choice-grid">
            <button
              type="button"
              className={`lang-choice-card ${lang === 'id' ? 'chosen' : ''}`}
              onClick={() => setLang('id')}
            >
              <div>
                <b>Bahasa Indonesia</b>
                <small>Menu, latihan, dan respons NARA dalam Bahasa Indonesia.</small>
              </div>
              {lang === 'id' && <Check size={16} />}
            </button>
            <button
              type="button"
              className={`lang-choice-card ${lang === 'en' ? 'chosen' : ''}`}
              onClick={() => setLang('en')}
            >
              <div>
                <b>English</b>
                <small>Menus, exercises, and NARA guidance in English.</small>
              </div>
              {lang === 'en' && <Check size={16} />}
            </button>
          </div>

          <div className="onboard-footer">
            {addingAccount ? (
              <button type="button" className="text-btn" onClick={cancelAddAccount}>{isIndo ? 'Batal' : 'Cancel'}</button>
            ) : (
              <button type="button" className="text-btn" onClick={() => setOnboardStage('intro')}>{t.back}</button>
            )}
            <button type="button" className="primary-btn" onClick={() => setOnboardStage(getNextOnboardStage('language'))}>
              {t.next} <ArrowRight size={15} />
            </button>
          </div>
        </>
      ) : onboardStage === 'name' ? (
        <>
          <div className="eyebrow">02 · {isIndo ? 'NAMA PANGGILAN' : 'YOUR NAME'}</div>
          <h1>{t.name}</h1>
          <p>{isIndo ? 'Nama ini hanya disimpan di browser perangkatmu.' : 'Stored locally in this browser only.'}</p>
          <label className="onboard-label" htmlFor="onboard-name-input">{isIndo ? 'Nama panggilan' : 'Nickname'}</label>
          <input
            id="onboard-name-input"
            className="onboard-input"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                setOnboardStage(getNextOnboardStage('name'));
              }
            }}
            placeholder={isIndo ? 'Ketik nama panggilanmu...' : 'Type your name or nickname...'}
            autoFocus
          />
          <div className="onboard-note">
            <ShieldCheck size={15} />
            {isIndo ? 'Nama panggilan saja sudah cukup. Disimpan di browser ini.' : 'A first name or nickname is enough. Stored in this browser.'}
          </div>
          <div className="onboard-footer">
            <button type="button" className="text-btn" onClick={() => setOnboardStage(getPrevOnboardStage('name', addingAccount))}>
              {t.back}
            </button>
            <div className="onboard-footer-right">
              <button type="button" className="text-btn" onClick={() => setOnboardStage(getNextOnboardStage('name'))}>
                {t.skip}
              </button>
              <button type="button" className="primary-btn" onClick={() => setOnboardStage(getNextOnboardStage('name'))}>
                {t.next} <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </>
      ) : onboardStage === 'context' ? (
        <>
          <div className="eyebrow">03 · {isIndo ? 'KONTEKS KOMUNIKASI' : 'COMMUNICATION CONTEXT'}</div>
          <h1>{t.context}</h1>
          <p>{isIndo ? 'Pilih konteks yang paling sering kamu hadapi.' : 'Choose the context that feels most relevant.'}</p>
          <div className="onboard-options">
            {[
              'Personal & Friendship',
              'Family & Relationships',
              'Academic Communication',
              'Professional Communication',
              'Social & Digital Communication',
              'General Communication'
            ].map(v => (
              <button type="button" className={context === v ? 'chosen' : ''} key={v} onClick={() => setContext(v)}>
                <span>{localizedOption(v, lang)}</span>
                {context === v && <Check size={16} />}
              </button>
            ))}
          </div>
          <div className="onboard-footer">
            <button type="button" className="text-btn" onClick={() => setOnboardStage(getPrevOnboardStage('context', addingAccount))}>
              {t.back}
            </button>
            <button type="button" className="primary-btn" onClick={() => setOnboardStage(getNextOnboardStage('context'))}>
              {t.next} <ArrowRight size={15} />
            </button>
          </div>
        </>
      ) : onboardStage === 'tone' ? (
        <>
          <div className="eyebrow">04 · {isIndo ? 'GAYA KOMUNIKASI' : 'COMMUNICATION STYLE'}</div>
          <h1>{t.tone}</h1>
          <p>{isIndo ? 'Pilih nada atau gaya bicara yang paling nyaman untukmu.' : 'Choose the tone that feels most natural for your replies.'}</p>
          <div className="onboard-options">
            {toneOptions.map(v => (
              <button type="button" className={tone === v ? 'chosen' : ''} key={v} onClick={() => setTone(v)}>
                <span>{localizedOption(v, lang)}</span>
                {tone === v && <Check size={16} />}
              </button>
            ))}
          </div>
          <div className="onboard-footer">
            <button type="button" className="text-btn" onClick={() => setOnboardStage(getPrevOnboardStage('tone', addingAccount))}>
              {t.back}
            </button>
            <button type="button" className="primary-btn" onClick={() => setOnboardStage(getNextOnboardStage('tone'))}>
              {t.next} <ArrowRight size={15} />
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="eyebrow">05 · {isIndo ? 'FOKUS & TUJUAN' : 'COMMUNICATION FOCUS'}</div>
          <h1>{t.goal}</h1>
          <p>{isIndo ? 'Pilih fokus utama yang ingin kamu latih. Kamu bisa mengubahnya kapan saja di Pengaturan.' : 'Pick your main focus area. You can always adjust this later in Settings.'}</p>
          <div className="onboard-options">
            {[
              'Understanding Others',
              'Expressing Empathy',
              'Building Confidence',
              'Improving Responses',
              'Active Listening',
              'Digital Communication'
            ].map(v => (
              <button type="button" className={goal === v ? 'chosen' : ''} key={v} onClick={() => setGoal(v)}>
                <span>{localizedOption(v, lang)}</span>
                {goal === v && <Check size={16} />}
              </button>
            ))}
          </div>
          <div className="onboard-footer">
            <button type="button" className="text-btn" onClick={() => setOnboardStage(getPrevOnboardStage('goal', addingAccount))}>
              {t.back}
            </button>
            <button type="button" className="primary-btn" onClick={finishOnboarding}>
              {t.finish} <ArrowRight size={15} />
            </button>
          </div>
        </>
      )}
    </div>
  );

  if (onboarding && !addingAccount && section !== 'profile') {
    return (
      <div className={`app onboarding-only ${dark ? 'theme-dark' : 'theme-light'}`}>
        {onboardStage === 'intro' ? (
          <LandingIntro
            lang={lang}
            dark={dark}
            accounts={accounts}
            onChangeLang={setLang}
            onStart={() => setOnboardStage('language')}
            onSelectSavedAccount={switchAccount}
          />
        ) : (
          <div className="onboarding-stage">
            {renderOnboardingCard()}
          </div>
        )}
        {toast && <div className="toast"><CheckCircle2 size={16} />{toast}</div>}
      </div>
    );
  }

  return <div className={`app ${dark ? 'theme-dark' : 'theme-light'}`}>
    <aside className={`sidebar ${mobileNav ? 'mobile-open' : ''} ${collapsed ? 'collapsed' : ''}`}>
      <div className="brand-row"><div className="brand-mark"><img src="/assets/aistudio/file_00000000b03882118fef863f303f86df_ca630384.png" alt="Logo NARA" className="brand-logo-img"/></div>{!collapsed && <div className="brand-copy"><b>NARA</b><small>HUMAN COMMUNICATION</small></div>}<button className="icon-btn sidebar-close" onClick={() => setMobileNav(false)} aria-label={t.close}><X size={18}/></button></div>
      {!collapsed && <button className="new-chat-btn" onClick={newConversation}><Plus size={17}/>{t.newChat}</button>}
      <div className="nav-label">{!collapsed && (isIndo ? 'WORKSPACE' : 'WORKSPACE')}</div>
      <nav className="main-nav">{nav.map(({label, section: s, Icon}) => <button key={s} className={`nav-item ${section === s ? 'active' : ''}`} onClick={() => changeSection(s)} title={collapsed ? label : undefined}><Icon size={18}/>{!collapsed && <span>{label}</span>}{!collapsed && s === 'nara' && <span className="nav-spark">✦</span>}</button>)}</nav>
      {!collapsed && <><div className="nav-label history-label">{t.history}</div><div className="history-list">{history.slice(0,4).map(h => <button key={h.id} className="history-item" onClick={() => { setMessages(h.messages); changeSection('nara'); }}><MessageCircle size={14}/><span>{h.title}</span></button>)}{!history.length && <div className="history-empty">{t.noHistory}</div>}</div></>}
      <div className="sidebar-bottom" ref={accountMenuRef}>
        <button className="nav-item" onClick={() => setCollectionOpen(true)}><Bookmark size={18}/>{!collapsed && <span>{t.collection}</span>}</button>
        <button className={`nav-item ${section === 'profile' ? 'active' : ''}`} onClick={() => changeSection('profile')}><Settings2 size={18}/>{!collapsed && <span>{t.settings}</span>}</button>
        <div className="account-menu-wrap">
          {accountMenuOpen && <div className="account-menu-popover" role="menu" aria-label={isIndo ? 'Opsi akun' : 'Account options'}>
            <div className="account-menu-head">
              <span>{isIndo ? 'AKUN DI BROWSER INI' : 'BROWSER ACCOUNTS'}</span>
              <small>{isIndo ? 'Tersimpan lokal' : 'Saved locally'}</small>
            </div>
            <div className="account-menu-list">
              {accounts.map(acc => <button key={acc.id} className={`account-item ${acc.id === activeAccountId ? 'current' : ''}`} onClick={() => switchAccount(acc)} role="menuitem">
                <div className="avatar small">{acc.name.slice(0,1).toUpperCase()}</div>
                <div className="account-item-copy"><b>{acc.name}</b><small>{localizedOption(acc.tone, lang)}</small></div>
                {acc.id === activeAccountId && <Check size={14} className="account-check"/>}
              </button>)}
            </div>
            <div className="account-menu-divider"/>
            <button className="account-menu-action" onClick={startAddAccount} role="menuitem"><UserPlus size={15}/><span>{isIndo ? 'Tambah akun' : 'Add account'}</span></button>
            <button className="account-menu-action danger" onClick={signOutAccount} role="menuitem"><LogOut size={15}/><span>{isIndo ? 'Keluar (Sign out)' : 'Sign out'}</span></button>
          </div>}
          <div className="user-mini">
            <button className="user-mini-trigger" onClick={() => setAccountMenuOpen(o => !o)} aria-expanded={accountMenuOpen} aria-haspopup="menu" title={isIndo ? 'Opsi akun: Sign out atau Tambah akun' : 'Account options: Sign out or Add account'}>
              <div className="avatar">{displayName.slice(0,1).toUpperCase()}</div>
              {!collapsed && <div className="user-mini-copy"><b>{displayName}</b><small>{localizedOption(tone, lang)}</small></div>}
              {!collapsed && <ChevronUp size={14} className={`user-mini-chevron ${accountMenuOpen ? 'open' : ''}`}/>}
            </button>
            <button className="mini-more" onClick={() => setDark(!dark)} aria-label="Toggle theme" title={isIndo ? 'Ganti tema gelap/terang' : 'Toggle dark/light theme'}>{dark ? <Sun size={16}/> : <Moon size={16}/>}</button>
          </div>
        </div>
      </div>
    </aside>
    {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label={t.close}/>}
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)} aria-label={t.menu}><Menu size={20}/></button><button className="icon-btn collapse-btn" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar">{collapsed ? <PanelLeftOpen size={18}/> : <PanelLeftClose size={18}/>}</button><span className="breadcrumb">NARA <ChevronRight size={14}/><b>{nav.find(n => n.section === section)?.label || t.settings}</b></span></div><div className="topbar-right"><span className="gemini-status"><span className="status-dot"/>{t.aiPowered}</span><div className="language-switch"><Globe2 size={15}/><select value={lang} onChange={e => setLang(e.target.value as Lang)} aria-label={t.language}><option value="en">EN</option><option value="id">ID</option></select><ChevronDown size={12}/></div><div className="top-account-wrap" ref={topMenuRef}><button className="avatar top-avatar" onClick={() => setTopMenuOpen(o => !o)} aria-expanded={topMenuOpen} aria-haspopup="menu" title={isIndo ? 'Opsi akun: Sign out atau Tambah akun' : 'Account options: Sign out or Add account'}>{displayName.slice(0,1).toUpperCase()}</button>{topMenuOpen && <div className="account-menu-popover top-popover" role="menu" aria-label={isIndo ? 'Opsi akun' : 'Account options'}>
        <div className="account-menu-head">
          <span>{isIndo ? 'AKUN DI BROWSER INI' : 'BROWSER ACCOUNTS'}</span>
          <small>{isIndo ? 'Tersimpan lokal' : 'Saved locally'}</small>
        </div>
        <div className="account-menu-list">
          {accounts.map(acc => <button key={acc.id} className={`account-item ${acc.id === activeAccountId ? 'current' : ''}`} onClick={() => switchAccount(acc)} role="menuitem">
            <div className="avatar small">{acc.name.slice(0,1).toUpperCase()}</div>
            <div className="account-item-copy"><b>{acc.name}</b><small>{localizedOption(acc.tone, lang)}</small></div>
            {acc.id === activeAccountId && <Check size={14} className="account-check"/>}
          </button>)}
        </div>
        <div className="account-menu-divider"/>
        <button className="account-menu-action" onClick={startAddAccount} role="menuitem"><UserPlus size={15}/><span>{isIndo ? 'Tambah akun' : 'Add account'}</span></button>
        <button className="account-menu-action danger" onClick={signOutAccount} role="menuitem"><LogOut size={15}/><span>{isIndo ? 'Keluar (Sign out)' : 'Sign out'}</span></button>
      </div>}</div></div></header>
      <div ref={pageScrollRef} className={`page-scroll ${section === 'nara' ? 'is-nara' : ''}`}>
        {section === 'overview' && <section className="page-content dashboard-page">
          <div className="welcome-row"><div><div className="eyebrow"><Sparkles size={13}/> {t.overview}</div><h1>{t.welcome}{name.trim() ? <>, <span>{name.trim()}</span></> : null}</h1><p className="subheading">{t.subtitle}</p></div><div className="date-pill"><Clock3 size={14}/>{new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US',{weekday:'long',month:'short',day:'numeric'}).format(new Date())}</div></div>
          <div className="hero-grid"><div className="hero-card"><div className="hero-glow"/><div className="hero-content"><div className="eyebrow light"><span className="tiny-star">✦</span> NARA AI COMPANION</div><h2>{isIndo ? 'Kata-kata yang tepat dimulai dari pemahaman.' : 'The right words begin with understanding.'}</h2><p>{isIndo ? 'Jelajahi situasi, temukan perspektif, dan susun respons yang tetap terasa seperti dirimu.' : 'Explore situations, discover perspectives, and shape responses that still sound like you.'}</p><button className="primary-btn" onClick={() => changeSection('nara')}>{isIndo ? 'Mulai percakapan' : 'Start a conversation'} <ArrowRight size={16}/></button></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orb-core"><NaraMascotIcon size={36}/></div><div className="orbit-node node-a"><MessageCircle size={16}/></div><div className="orbit-node node-b"><HeartHandshake size={16}/></div><div className="orbit-node node-c"><Brain size={16}/></div></div></div>
          <div className="insight-card"><div className="insight-top"><div className="insight-icon"><Lightbulb size={18}/></div><span>{t.daily}</span><button className="icon-btn" onClick={() => setToast(isIndo ? 'Insight baru akan segera hadir.' : 'A new insight will be here soon.')}><RefreshCw size={14}/></button></div><h3>{t.insight}</h3><p>{t.insightText}</p><div className="insight-foot"><span>01 / 07</span><div className="insight-progress"><i/></div></div></div></div>
          <div className="section-heading"><div><h2>{t.quick}</h2><p>{isIndo ? 'Pilih langkah yang sesuai dengan kebutuhanmu.' : 'Choose a next step that fits what you need.'}</p></div></div>
          <div className="quick-grid">{quickSections.map((s,i) => { const Icon = quickIcons[i]; return <button className="quick-card" key={s} onClick={() => changeSection(s)}><div className={`quick-icon qi-${i}`}><Icon size={20}/></div><div><b>{quickLabels[lang][i]}</b><small>{[isIndo?'Diskusikan situasi':'Work through a situation',isIndo?'5 tahap reflektif':'A five-step guided flow',isIndo?'Latihan perspektif':'Perspective practice',isIndo?'Situasi kehidupan nyata':'Real-life practice'][i]}</small></div><ArrowUpRight size={16} className="quick-arrow"/></button>})}</div>
          <div className="two-col-grid"><div className="panel journey-panel"><div className="panel-head"><div><div className="eyebrow">{isIndo?'PERJALANAN SAYA':'MY JOURNEY'}</div><h2>{t.journey}</h2><p>{t.journeyText}</p></div><button className="text-btn" onClick={() => changeSection('journey')}>{t.viewAll} <ArrowRight size={14}/></button></div><div className="journey-progress-row"><div className="progress-ring"><span>{completedJourneys.length}<small>/5</small></span></div><div><b>{completedJourneys.length?(isIndo?`${completedJourneys.length} perjalanan selesai`:`${completedJourneys.length} journey completed`):(isIndo?'Perjalanan pertamamu menunggu':'Your first journey awaits')}</b><small>{isIndo?'Mulai dengan satu situasi pribadi yang nyata.':'Begin with one real situation from your life.'}</small><button className="inline-link" onClick={startJourney}>{t.start} <ArrowRight size={13}/></button></div></div><div className="stage-mini-list">{t.stages.slice(0,4).map((s,i)=><div className="stage-mini" key={s}><span className="stage-num">0{i+1}</span><span>{s}</span><span className="stage-line"/></div>)}</div></div>
          <div className="panel recommendation-panel"><div className="panel-head"><div><div className="eyebrow">{isIndo?'PILIHAN NARA':'NARA PICKS'}</div><h2>{t.recommended}</h2></div><div className="round-icon"><WandSparkles size={17}/></div></div><div className="recommend-list">{LIBRARY_MODULES.slice(0,3).map((mod,i)=>{const Icon=overviewLessonIcons[i]||BookOpen;const isDone=completedLibrary.includes(mod.id);return <button key={mod.id} className="recommend-item" onClick={()=>{setLibraryLaunchRequest({id:mod.id,token:Date.now()});changeSection('library');}}><div className={`recommend-icon rec-${i}`}><Icon size={17}/></div><div><b>{mod.title[lang]}</b><small>{mod.duration[lang]} · {mod.category}{isDone?` · ${isIndo?'Selesai':'Done'}`:''}</small></div><ChevronRight size={16}/></button>})}</div><button className="outline-btn full" onClick={()=>{setLibraryLaunchRequest(null);changeSection('library');}}>{isIndo?'Buka perpustakaan':'Open library'} <ArrowRight size={14}/></button></div></div>
          <div className="bottom-note"><ShieldCheck size={16}/><span>{t.disclaimer}</span></div>
        </section>}

        {section === 'nara' && (
          <TanyaNaraWorkspace
            lang={lang}
            aiLanguage={aiLanguage}
            userName={displayName}
            mode={mode}
            onChangeMode={setMode}
            messages={messages}
            onUpdateMessages={setMessages}
            onNewConversation={newConversation}
            onSaveMessage={saveMessage}
            onCopyText={copyText}
            resetToken={naraResetToken}
          />
        )}

        {section === 'score' && <ScoreChecker lang={lang} aiLanguage={aiLanguage} prefill={scorePrefill} onSaveMessage={saveMessage} onCopyText={copyText} />}

        {section === 'journey' && <PageShell eyebrow="MY JOURNEY" title={t.journey} desc={t.journeyText} action={<button className="primary-btn" onClick={startJourney}><Plus size={16}/>{t.start}</button>}><div className="journey-banner"><div><div className="eyebrow light">A FIVE-STEP PERSONAL FLOW</div><h2>{isIndo?'Pahami situasimu langkah demi langkah':'Work through a real situation step by step'}</h2><p>{isIndo?'Ceritakan situasimu, tulis pemahaman & periksa bersama AI, langsung pilih kerangka respons, lalu personalisasikan & cek Skor Empati/Human-nya sebelum refleksi.':'Describe your situation, explore or review understanding with AI, choose a response framework, personalize & score it, then reflect.'}</p><button className="primary-btn" onClick={startJourney}>{t.start} <ArrowRight size={16}/></button></div><div className="journey-art"><Route size={74}/><span>01—05</span></div></div><div className="journey-stage-grid">{t.stages.map((s,i)=><button className={`journey-stage ${journeyStep>i?'done':''} ${journeyStep===i?'current':''}`} key={s} onClick={()=>{setJourneyStep(i);setJourneyModal(true);}}><div className="stage-top"><span className="stage-num">0{i+1}</span>{journeyStep>i?<CheckCircle2 size={17}/>:<ArrowUpRight size={16}/>}</div><h3>{s}</h3><p>{t.stagesDesc[i]}</p><span className="stage-open">{isIndo?'Buka tahap':'Open stage'} <ChevronRight size={14}/></span></button>)}</div><div className="panel journey-source"><div className="panel-head"><div><h2>{isIndo?'Ingin berlatih dengan skenario terpandu?':'Want guided scenario practice instead?'}</h2><p>{isIndo?'Latih komunikasi lewat simulasi percakapan interaktif tanpa perlu menulis cerita pribadi.':'Practice interactive chat simulations without needing to enter a personal story.'}</p></div></div><div className="source-options single"><button onClick={()=>changeSection('scenarios')}><div className="source-icon"><Compass size={22}/></div><div><b>{isIndo?'Buka Jelajahi Skenario':'Open Scenario Explorer'}</b><small>{isIndo?'Latihan simulasi chat interaktif dengan pilihan respons & analisis langsung.':'Interactive chat-game practice with response choices and instant feedback.'}</small></div><ChevronRight size={17}/></button></div></div></PageShell>}

        {section === 'empathy' && <EmpathyLab lang={lang} aiLanguage={aiLanguage} onCompletePractice={handleCompleteEmpathy} onOpenScoreWithDraft={(draft, ctx) => { setScorePrefill({ draft, context: ctx, id: Date.now() }); changeSection('score'); }} />}

        {section === 'scenarios' && <ScenarioExplorer lang={lang} aiLanguage={aiLanguage} completedIds={completedScenarios} onCompleteScenario={handleCompleteScenario} onSaveMessage={saveMessage} onCopyText={copyText} />}

        {section === 'library' && (
          <CommunicationLibrary
            lang={lang}
            completedIds={completedLibrary}
            requestedModuleId={libraryLaunchRequest}
            onCompleteModule={handleCompleteLibraryModule}
            onOpenNaraPractice={() => changeSection('nara')}
            onScrollTop={scrollPageToTop}
          />
        )}

        {section === 'progress' && <PageShell eyebrow="MY PROGRESS" title={t.progressTitle} desc={isIndo?'Lihat kebiasaan belajar dan refleksi yang sudah kamu bangun.':'Notice the learning habits and reflections you are building.'}><div className="stats-grid stats-grid-5"><Stat icon={Route} label={isIndo?'Perjalanan selesai':'Journeys completed'} value={String(completedJourneys.length)} sub={isIndo?'Mulai kapan saja':'Start whenever you are ready'}/><Stat icon={Compass} label={isIndo?'Skenario dilatih':'Scenarios practiced'} value={String(completedScenarios.length)} sub={isIndo?'Tidak ada target sempurna':'No perfect score needed'}/><Stat icon={HeartHandshake} label={isIndo?'Latihan Empathy Lab':'Empathy Lab practiced'} value={String(completedEmpathy.length)} sub={isIndo?'Latihan perspektif & skor':'Perspective & score practice'}/><Stat icon={BookOpen} label={isIndo?'Modul Perpustakaan':'Library modules'} value={`${completedLibrary.length}/${LIBRARY_MODULES.length}`} sub={isIndo?'Materi yang diselesaikan':'Modules completed'}/><Stat icon={Bookmark} label={isIndo?'Item tersimpan':'Saved items'} value={String(saved.length)} sub={isIndo?'Koleksi pribadimu':'Your personal collection'}/></div><div className="two-col-grid"><div className="panel"><div className="panel-head"><div><h2>{isIndo?'Aktivitas belajarmu':'Your learning activity'}</h2><p>{isIndo?'Progres bukan perlombaan.':'Progress is not a race.'}</p></div><Activity size={19}/></div>{completedJourneys.length||completedScenarios.length||completedEmpathy.length||completedLibrary.length?<div className="recommend-list">{LIBRARY_MODULES.filter(m=>completedLibrary.includes(m.id)).map(m=><div className="saved-item" key={m.id}><BookOpen size={16}/><div><b>{m.number}. {m.title[lang]}</b><p>{m.shortDesc[lang]}</p></div></div>)}{completedJourneys.slice(0,3).map(j=><div className="saved-item" key={j.id}><Route size={16}/><div><b>{j.title}</b><p>{j.reflection}</p></div></div>)}{completedEmpathy.length>0&&<div className="saved-item"><HeartHandshake size={16}/><div><b>{isIndo?`${completedEmpathy.length} latihan Empathy Lab selesai`:`${completedEmpathy.length} Empathy Lab practices completed`}</b><p>{isIndo?'Terus latih kepekaan empati dan gaya bahasa yang alami.':'Keep practicing perspective-taking and natural human replies.'}</p></div></div>}{completedScenarios.length>0&&<div className="saved-item"><Compass size={16}/><div><b>{isIndo?`${completedScenarios.length} skenario komunikasi selesai`:`${completedScenarios.length} communication scenarios completed`}</b><p>{isIndo?'Pengalaman simulasi membantu respons terasa lebih tenang.':'Simulation practice helps responses feel calmer and clearer.'}</p></div></div>}</div>:<div className="empty-activity"><div className="empty-icon"><Activity size={26}/></div><b>{isIndo?'Perjalananmu akan terlihat di sini':'Your journey will appear here'}</b><p>{isIndo?'Coba satu modul di Perpustakaan atau mulai My Journey untuk mencatat langkah pertamamu.':'Try a module in the Library or begin My Journey to record your first step.'}</p><button className="outline-btn" onClick={()=>changeSection('library')}>{t.startHere} <ArrowRight size={14}/></button></div>}</div><div className="panel"><div className="panel-head"><div><h2>{isIndo?'Refleksi terakhir':'Recent reflections'}</h2><p>{isIndo?'Catatan yang kamu simpan.':'Notes you choose to keep.'}</p></div><Quote size={19}/></div>{completedJourneys.length?<div className="recommend-list">{completedJourneys.slice(0,3).map(j=><div className="saved-item" key={j.id}><Quote size={16}/><p>{j.reflection}</p></div>)}</div>:<div className="empty-activity"><div className="empty-icon"><Quote size={25}/></div><b>{t.empty}</b><p>{isIndo?'Refleksi bersifat pribadi dan tetap berada dalam kendalimu.':'Reflections are personal and remain under your control.'}</p></div>}</div></div></PageShell>}

        {section === 'community' && <PageShell eyebrow="NARA COMMUNITY" title={t.communityTitle} desc={isIndo?'Ruang berbagi yang mengutamakan rasa hormat, keamanan, dan pembelajaran.':'A space for sharing that prioritizes respect, safety, and learning.'}><div className="community-banner"><div className="community-symbol"><Users size={34}/></div><div><div className="eyebrow light">GROW TOGETHER</div><h2>{isIndo?'Setiap orang sedang belajar berkomunikasi.':'Everyone is learning how to communicate.'}</h2><p>{isIndo?'Fitur komunitas sedang disiapkan. Untuk saat ini, kamu bisa menjelajahi latihan mandiri dan materi NARA.':'Community features are being prepared. For now, explore NARA’s guided practices and learning resources.'}</p></div></div><div className="community-guidelines"><h2>{isIndo?'Prinsip komunitas NARA':'NARA community principles'}</h2><div className="guideline-grid">{[{icon:HeartHandshake,title:isIndo?'Saling menghormati':'Respect each other',desc:isIndo?'Perbedaan perspektif tetap layak didengarkan.':'Different perspectives deserve to be heard.'},{icon:ShieldCheck,title:isIndo?'Jaga privasi':'Protect privacy',desc:isIndo?'Jangan membagikan informasi pribadi orang lain.':'Do not share another person’s private information.'},{icon:MessageCircle,title:isIndo?'Beri ruang untuk belajar':'Make room to learn',desc:isIndo?'Kritik perilaku dengan baik, bukan menyerang pribadi.':'Discuss behavior constructively, not personal attacks.'}].map((x,i)=>{const Icon=x.icon;return <div className="guideline" key={x.title}><Icon size={20}/><b>{x.title}</b><p>{x.desc}</p></div>})}</div></div></PageShell>}

        {section === 'profile' && <PageShell eyebrow={isIndo ? 'PENGATURAN & PROFIL' : 'SETTINGS & PROFILE'} title={t.profileTitle} desc={isIndo?'Atur profil, preferensi komunikasi, bahasa, dan tema NARA-mu dalam satu tempat.':'Manage your profile, communication preferences, language, and theme in one place.'}><div className="profile-layout"><div className="panel profile-card"><div className="profile-avatar">{displayName.slice(0,1).toUpperCase()}</div><h2>{displayName}</h2><p>{localizedOption(tone,lang)}</p><button className="outline-btn" onClick={()=>{setOnboardStage('language');setOnboarding(true);}}>{isIndo?'Edit onboarding':'Edit onboarding'} <ArrowRight size={14}/></button></div><div className="panel preferences-panel"><div className="panel-head"><div><h2>{isIndo?'Preferensi & tampilan':'Preferences & appearance'}</h2><p>{isIndo?'Preferensi ini membantu NARA menyesuaikan saran.':'These preferences help NARA tailor its suggestions.'}</p></div><Settings2 size={18}/></div><div className="preference-field"><label>{t.name}</label><input value={name} placeholder={isIndo ? 'Ketik namamu...' : 'Your name...'} onChange={e=>setName(e.target.value)} onBlur={()=>localStorage.setItem('nara-name',name)}/></div><div className="preference-field"><label>{t.interface}</label><select value={lang} onChange={e=>setLang(e.target.value as Lang)}><option value="en">English</option><option value="id">Bahasa Indonesia</option></select></div><div className="preference-field"><label>{t.aiLanguage}</label><select value={aiLanguage} onChange={e=>setAiLanguage(e.target.value)}><option>Follow my language</option><option>Indonesian</option><option>English</option></select></div><div className="preference-field"><label>{isIndo?'Tema tampilan':'Theme'}</label><select value={dark?'dark':'light'} onChange={e=>setDark(e.target.value==='dark')}><option value="dark">{isIndo?'Mode Gelap (Arctic Navy)':'Dark Mode (Arctic Navy)'}</option><option value="light">{isIndo?'Mode Terang (Arctic Ice)':'Light Mode (Arctic Ice)'}</option></select></div><div className="preference-field"><label>{t.context}</label><select value={context} onChange={e=>setContext(e.target.value)}>{['Personal & Friendship','Family & Relationships','Academic Communication','Professional Communication','Social & Digital Communication','General Communication'].map(v=><option key={v} value={v}>{localizedOption(v,lang)}</option>)}</select></div><div className="preference-field"><label>{t.tone}</label><select value={tone} onChange={e=>setTone(e.target.value)}>{toneOptions.map(v=><option key={v} value={v}>{localizedOption(v,lang)}</option>)}</select></div><div className="preference-field"><label>{t.goal}</label><select value={goal} onChange={e=>setGoal(e.target.value)}>{['Understanding Others','Expressing Empathy','Building Confidence','Improving Responses','Active Listening','Digital Communication'].map(v=><option key={v} value={v}>{localizedOption(v,lang)}</option>)}</select></div><button className="primary-btn" onClick={()=>{localStorage.setItem('nara-name',name);setToast(isIndo?'Pengaturan disimpan.':'Settings saved.');}}><Check size={15}/>{isIndo?'Simpan pengaturan':'Save settings'}</button></div></div><div className="panel privacy-panel"><ShieldCheck size={20}/><div><b>{isIndo?'Privasi & kontrol':'Privacy & control'}</b><p>{isIndo?'Hindari mengunggah informasi sensitif. Prototipe ini menyimpan preferensi dan koleksi di browser perangkat ini.':'Avoid uploading sensitive information. This prototype stores preferences and saved items in this browser.'}</p></div></div><div className="panel danger-panel"><div className="danger-panel-copy"><AlertTriangle size={20}/><div><b>{isIndo?'Hapus akun':'Delete account'}</b><p>{accounts.length>1?(isIndo?`Hapus akun ${displayName} secara permanen dari browser ini. Akun tersimpan lainnya tetap aman.`:`Permanently delete ${displayName} from this browser. Your other saved accounts will stay available.`):(isIndo?`Hapus akun ${displayName} dan seluruh data lokalnya dari browser ini.`:`Permanently remove ${displayName} and its local data from this browser.`)}</p></div></div>{!deleteAccountConfirm?(<button type="button" className="danger-outline-btn" onClick={()=>setDeleteAccountConfirm(true)}><Trash2 size={15}/>{isIndo?'Hapus akun ini':'Delete this account'}</button>):(<div className="danger-confirm-box" role="alertdialog" aria-label={isIndo?'Konfirmasi hapus akun':'Confirm account deletion'}><span>{isIndo?`Yakin ingin menghapus akun ${displayName}? Tindakan ini tidak dapat dibatalkan.`:`Delete ${displayName}? This action cannot be undone.`}</span><div className="danger-confirm-actions"><button type="button" className="outline-btn small" onClick={()=>setDeleteAccountConfirm(false)}>{isIndo?'Batal':'Cancel'}</button><button type="button" className="danger-solid-btn" onClick={deleteActiveAccount}><Trash2 size={14}/>{isIndo?'Ya, hapus akun':'Yes, delete account'}</button></div></div>)}</div></PageShell>}
      </div>
    </main>
    {onboarding&&<div className="modal-backdrop">{renderOnboardingCard()}</div>}
    {journeyModal&&<JourneyModal lang={lang} aiLanguage={aiLanguage} preferredTone={tone} initialStep={journeyStep} onClose={()=>setJourneyModal(false)} onSaveDraft={saveMessage} onCopyText={copyText} onOpenInNaraChat={openInNaraChat} onCompleteJourney={handleCompleteJourney}/>}
    {collectionOpen&&<div className="drawer-backdrop" onClick={()=>setCollectionOpen(false)}><aside className="collection-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><div className="eyebrow">YOUR SPACE</div><h2>{t.collection}</h2></div><button className="icon-btn" onClick={()=>setCollectionOpen(false)}><X size={18}/></button></div>{saved.length?saved.map((s,i)=><div className="saved-item" key={i}><Bookmark size={16}/><p>{s}</p><button className="icon-btn" onClick={()=>setSaved(prev=>prev.filter(x=>x!==s))}><Trash2 size={15}/></button></div>):<div className="empty-activity"><div className="empty-icon"><Bookmark size={25}/></div><b>{t.empty}</b><p>{isIndo?'Simpan saran NARA untuk menemukannya kembali di sini.':'Save NARA suggestions to find them here later.'}</p></div>}</aside></div>}
    {toast&&<div className="toast"><CheckCircle2 size={16}/>{toast}</div>}
  </div>;
}

function PageShell({eyebrow,title,desc,action,children}:{eyebrow:string;title:string;desc:string;action?:ReactNode;children:ReactNode}) { return <section className="page-content"><div className="page-title-row"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="subheading">{desc}</p></div>{action}</div>{children}</section>; }
function Stat({icon:Icon,label,value,sub}:{icon:LucideIcon;label:string;value:string;sub:string}) {return <div className="stat-card"><div className="stat-top"><span>{label}</span><Icon size={17}/></div><b>{value}</b><small>{sub}</small></div>;}

export default App;
