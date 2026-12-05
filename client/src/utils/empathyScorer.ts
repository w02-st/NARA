import type { Lang } from '../data/scenarios';

export interface LiveScoreReport {
  empathyScore: number;
  humanScore: number;
  toneLabel: string;
  strengths: string;
  tip: string;
}

const idWarmWords = [
  'aku', 'kamu', 'maaf', 'paham', 'mengerti', 'wajar', 'terima kasih', 'makasih',
  'peduli', 'hargai', 'dengerin', 'mendengarkan', 'gimana', 'nggak apa-apa', 'tidak apa-apa',
  'santai', 'nyaman', 'perasaan', 'kabar', 'capek', 'berat', 'semoga', 'kapan pun',
  'boleh', 'kalau berkenan', 'kalau boleh', 'ngobrol', 'bareng', 'bantu', 'dukungan'
];

const enWarmWords = [
  'i ', 'you', 'feel', 'understand', 'makes sense', 'appreciate', 'thank', 'care',
  'listen', 'hear', 'sorry', 'no pressure', 'comfortable', 'whenever', 'ready',
  'how are', 'hope', 'support', 'together', 'wonder', 'respect', 'fair', 'check in'
];

const idHarshWords = [
  'lebay', 'salah kamu', 'salahmu', 'selalu', 'tidak pernah', 'nggak pernah', 'egois',
  'malas', 'bodoh', 'harusnya kamu', 'pokoknya', 'terserah', 'bodo amat', 'jangan banyak alasan',
  'drama', 'cengeng', 'norak', 'nyusahin', 'kamu tuh'
];

const enHarshWords = [
  'overreacting', 'your fault', 'always', 'never', 'selfish', 'lazy', 'stupid',
  'whatever', 'stop complaining', 'grow up', 'ridiculous', 'you always', 'you never',
  'drama', 'calm down', 'not my problem'
];

const idRoboticWords = [
  'dengan hormat', 'sehubungan dengan', 'turut prihatin', 'atas perhatiannya',
  'individu', 'evaluasi objektif', 'demikian disampaikan', 'mohon dimaklumi',
  'secara profesional', 'kami sampaikan', 'anda diharapkan'
];

const enRoboticWords = [
  'dear ', 'per our', 'regret to inform', 'kindly be advised', 'please be informed',
  'hereby', 'objective evaluation', 'professional trajectory', 'in accordance with',
  'thank you for your understanding', 'sincerely'
];

function countMatches(text: string, list: string[]): number {
  let count = 0;
  for (const token of list) {
    if (text.includes(token)) count += 1;
  }
  return count;
}

export function evaluateMessageLive(draft: string, lang: Lang): LiveScoreReport {
  const clean = draft.trim();
  if (!clean) {
    return {
      empathyScore: 0,
      humanScore: 0,
      toneLabel: lang === 'id' ? 'Belum ada teks' : 'Empty draft',
      strengths:
        lang === 'id'
          ? 'Mulai tulis pesanmu untuk melihat indikator empati dan kealamiannya.'
          : 'Start typing your message to see live empathy and human warmth indicators.',
      tip:
        lang === 'id'
          ? 'Gunakan bahasa sehari-hari yang jujur dan sisakan ruang untuk sudut pandang lawan bicara.'
          : 'Use natural everyday wording and leave room for the other person’s perspective.'
    };
  }

  const lower = ` ${clean.toLowerCase()} `;
  const words = clean.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const hasQuestion = clean.includes('?');
  const hasExclamationSpam = (clean.match(/!/g) || []).length >= 3;
  const isAllCaps = clean.length > 10 && clean === clean.toUpperCase();

  const warmHits = countMatches(lower, lang === 'id' ? idWarmWords : enWarmWords);
  const harshHits = countMatches(lower, lang === 'id' ? idHarshWords : enHarshWords);
  const roboticHits = countMatches(lower, lang === 'id' ? idRoboticWords : enRoboticWords);

  // Empathy score calculation
  let empathy = 54;
  empathy += Math.min(26, warmHits * 7);
  if (hasQuestion) empathy += 9;
  if (wordCount >= 10 && wordCount <= 85) empathy += 7;
  if (wordCount < 5) empathy -= 16;
  empathy -= harshHits * 18;
  empathy -= roboticHits * 8;
  if (hasExclamationSpam || isAllCaps) empathy -= 14;
  empathy = Math.max(12, Math.min(98, Math.round(empathy)));

  // Human / Naturalness score calculation
  let human = 58;
  const hasContractionOrCasual =
    lang === 'id'
      ? /\b(aku|kamu|nggak|gak|aja|kok|nih|ya|sih|kayaknya|gimana|soalnya|bareng)\b/i.test(lower)
      : /\b(i'm|don't|can't|won't|hey|honestly|really|just|kind of|hope|totally)\b/i.test(lower);

  if (hasContractionOrCasual) human += 16;
  if (wordCount >= 8 && wordCount <= 75) human += 12;
  if (wordCount > 120) human -= 10;
  if (wordCount < 4) human -= 14;
  human += Math.min(12, warmHits * 3);
  human -= roboticHits * 20;
  human -= harshHits * 10;
  if (hasExclamationSpam || isAllCaps) human -= 12;
  human = Math.max(15, Math.min(98, Math.round(human)));

  let toneLabel = '';
  let strengths = '';
  let tip = '';

  if (lang === 'id') {
    if (harshHits > 0 || isAllCaps) {
      toneLabel = 'Berisiko Terdengar Menyerang';
      strengths = 'Pesanmu langsung menyampaikan inti pikiranmu tanpa bertele-tele.';
      tip = 'Ganti kata yang menyalahkan atau menyamaratakan ("selalu", "salahmu") dengan sudut pandang "aku merasa...".';
    } else if (roboticHits > 0) {
      toneLabel = 'Formal / Kaku';
      strengths = 'Bahasa terlihat sopan dan terstruktur rapi.';
      tip = 'Ubah frasa yang terlalu kaku menjadi sapaan sehari-hari ("Hai", "aku", "kamu") agar terasa lebih dekat dan manusiawi.';
    } else if (empathy >= 78 && human >= 78) {
      toneLabel = 'Hangat & Alami';
      strengths = 'Kalimatmu terasa tulus, mudah diterima, dan memberi ruang nyaman bagi lawan bicara.';
      tip = hasQuestion
        ? 'Nada dan keterbukaannya sudah seimbang. Kamu bisa langsung menyesuaikannya sedikit dengan kebiasaan bahasamu.'
        : 'Sudah hangat! Menambahkan satu pertanyaan lembut di akhir bisa makin mengundang dialog.';
    } else if (wordCount < 7) {
      toneLabel = 'Singkat / Ringkas';
      strengths = 'Pesanmu padat dan langsung ke inti.';
      tip = 'Tambahkan satu kalimat pengakuan perasaan atau konteks singkat agar tidak terkesan dingin atau terburu-buru.';
    } else {
      toneLabel = 'Cukup Jelas & Tenang';
      strengths = 'Pesanmu sudah cukup jelas dan tidak terdengar menghakimi.';
      tip = hasQuestion
        ? 'Coba tambahkan sedikit validasi atau kepedulian personal supaya terasa makin hangat.'
        : 'Tambahkan sapaan ringan atau pertanyaan terbuka agar obrolan terasa dua arah.';
    }
  } else {
    if (harshHits > 0 || isAllCaps) {
      toneLabel = 'May Feel Confrontational';
      strengths = 'Your message is direct about what is bothering you.';
      tip = 'Replace blaming words ("always", "your fault") with calm "I feel / I noticed" phrasing.';
    } else if (roboticHits > 0) {
      toneLabel = 'Stiff / Formal';
      strengths = 'The structure is polite and clear.';
      tip = 'Swap stiff corporate phrases for natural conversational words so it sounds genuinely like you.';
    } else if (empathy >= 78 && human >= 78) {
      toneLabel = 'Warm & Natural';
      strengths = 'Your wording feels genuine, respectful, and inviting without sounding scripted.';
      tip = hasQuestion
        ? 'Great balance of care and natural tone—ready after any small personal touch.'
        : 'Already warm! Adding a gentle open question at the end can invite easier dialogue.';
    } else if (wordCount < 7) {
      toneLabel = 'Very Brief';
      strengths = 'Short and easy to read quickly.';
      tip = 'Adding one warm acknowledgment sentence can prevent the message from feeling abrupt.';
    } else {
      toneLabel = 'Clear & Calm';
      strengths = 'Your draft is respectful and easy to follow.';
      tip = hasQuestion
        ? 'A small note of care or personal context could make it feel even warmer.'
        : 'Consider ending with a low-pressure open question to keep conversation two-way.';
    }
  }

  return {
    empathyScore: empathy,
    humanScore: human,
    toneLabel,
    strengths,
    tip
  };
}
