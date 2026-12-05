import type { Lang } from './scenarios';

export type EmpathyLabType =
  | 'choose-response'
  | 'beyond-words'
  | 'active-listening'
  | 'spot-assumptions';

export interface EmpathyChoiceOption {
  id: string;
  label: string;
  text: string;
  empathyScore: number;
  humanScore: number;
  feedback: string;
  isBest?: boolean;
  partnerReaction?: string;
  grounded?: boolean;
  category?: 'fact' | 'assumption' | 'unknown';
}

export interface ListeningBuilderPart {
  id: string;
  label: string;
  text: string;
  isBest: boolean;
  feedback: string;
}

export interface EmpathyExerciseCase {
  id: string;
  labType: EmpathyLabType;
  title: string;
  context: string;
  quote: string;
  partnerName: string;
  options: EmpathyChoiceOption[];
  validationParts?: ListeningBuilderPart[];
  questionParts?: ListeningBuilderPart[];
}

export interface JourneyExampleSituation {
  id: string;
  label: { en: string; id: string };
  relationship: { en: string; id: string };
  goal: { en: string; id: string };
  situation: { en: string; id: string };
  facts: { en: string; id: string };
  perspectives: { en: string; id: string };
}

export interface ResponseFramework {
  id: string;
  name: { en: string; id: string };
  pattern: { en: string; id: string };
  whenItFits: { en: string; id: string };
  template: { en: string; id: string };
}

export const journeyExamplePool: JourneyExampleSituation[] = [
  {
    id: 'distant-friend',
    label: { en: 'Friend becoming distant', id: 'Teman mulai menjauh' },
    relationship: { en: 'Close Friend', id: 'Teman Dekat' },
    goal: {
      en: 'Check in warmly without sounding accusatory',
      id: 'Menanyakan kabar dengan hangat tanpa terdengar menuduh'
    },
    situation: {
      en: 'A close friend has seemed distant for the past two weeks—replying with short messages and canceling plans twice.',
      id: 'Seorang teman dekat mulai menjauh dua minggu terakhir. Chat dariku hanya dibalas singkat dan ajakan ketemu dibatalkan dua kali.'
    },
    facts: {
      en: 'Short replies for 2 weeks and 2 canceled plans.',
      id: 'Balasan singkat selama 2 minggu dan dua kali batal bertemu.'
    },
    perspectives: {
      en: 'They might be overwhelmed with personal responsibilities, or unsure how to bring something up.',
      id: 'Mungkin ia sedang kelelahan atau sibuk, atau ada sesuatu yang mengganjal namun belum terucap.'
    }
  },
  {
    id: 'group-credit',
    label: { en: 'Teammate taking full credit', id: 'Rekan tim mengklaim hasil kerja' },
    relationship: { en: 'Work / Study Teammate', id: 'Rekan Tim / Kuliah' },
    goal: {
      en: 'Clarify contributions calmly without creating a public fight',
      id: 'Meluruskan kontribusi dengan tenang tanpa memicu konflik terbuka'
    },
    situation: {
      en: 'During a team presentation, a teammate presented the slides we built together as if it was solely their own work.',
      id: 'Saat presentasi kelompok, seorang rekan mempresentasikan materi yang kami kerjakan bersama seolah-olah itu hasil kerjanya sendiri.'
    },
    facts: {
      en: 'They said "I prepared this analysis myself" while showing slides we co-authored.',
      id: 'Ia menyebut "analisis ini saya siapkan sendiri" saat menampilkan slide yang kami buat bersama.'
    },
    perspectives: {
      en: 'They may have misspoken out of nervousness, or felt pressured to impress—while I need fair recognition and clear teamwork.',
      id: 'Mungkin ia gugup sehingga salah bicara atau ingin terlihat menonjol, sementara aku butuh pengakuan yang adil dan kerja sama yang jelas.'
    }
  },
  {
    id: 'family-expectation',
    label: { en: 'Family criticizing life choices', id: 'Keluarga mengkritik pilihan hidup' },
    relationship: { en: 'Parent / Family Member', id: 'Orang Tua / Keluarga' },
    goal: {
      en: 'Show respect while setting a clear personal boundary',
      id: 'Tetap menghormati namun memberi batasan yang jelas'
    },
    situation: {
      en: 'At a family dinner, an older relative kept comparing my career path to my cousin and asking when I will "get a real job."',
      id: 'Saat makan malam keluarga, seorang kerabat terus membandingkan jalur karierku dengan sepupu dan menanyakan kapan aku "kerja yang benar".'
    },
    facts: {
      en: 'They brought up my cousin’s salary twice and called my current path unstable.',
      id: 'Ia membandingkan gaji sepupu dua kali dan menyebut pilihanku sekarang tidak stabil.'
    },
    perspectives: {
      en: 'Their comments likely come from worry about security, even though the comparison feels invalidating to me.',
      id: 'Komentarnya mungkin lahir dari rasa khawatir soal masa depanku, meski cara membandingkannya terasa meremehkan.'
    }
  },
  {
    id: 'partner-silent',
    label: { en: 'Partner going quiet after tension', id: 'Pasangan diam setelah salah paham' },
    relationship: { en: 'Partner', id: 'Pasangan' },
    goal: {
      en: 'Reopen dialogue gently without pressuring an instant fix',
      id: 'Membuka obrolan kembali dengan lembut tanpa memaksa cepat selesai'
    },
    situation: {
      en: 'After a small disagreement yesterday about weekend plans, my partner said "It’s fine, forget it" and has been quiet since.',
      id: 'Setelah beda pendapat kecil kemarin soal rencana akhir pekan, pasanganku bilang "Ya udah nggak apa-apa, lupain aja" lalu jadi pendiam sejak tadi pagi.'
    },
    facts: {
      en: 'Said "forget it" and gave brief replies this morning.',
      id: 'Mengucapkan "lupain aja" dan hanya membalas seperlunya sejak pagi.'
    },
    perspectives: {
      en: 'They might need cool-down time before talking, or feel unheard about how tired they have been.',
      id: 'Mungkin ia butuh waktu menenangkan diri sebelum bicara, atau merasa kelelahannya belum dipahami.'
    }
  },
  {
    id: 'last-minute-task',
    label: { en: 'Colleague offloading urgent tasks', id: 'Rekan melempar tugas mendadak' },
    relationship: { en: 'Colleague', id: 'Rekan Kerja' },
    goal: {
      en: 'Say no kindly while keeping working rapport healthy',
      id: 'Menolak dengan baik tanpa merusak hubungan kerja'
    },
    situation: {
      en: 'A colleague asked me at 4:45 PM to finish their report section before tonight even though my own workload is already full.',
      id: 'Seorang rekan kerja meminta tolong jam 16.45 untuk menyelesaikan bagian laporannya malam ini, padahal tugasku sendiri masih menumpuk.'
    },
    facts: {
      en: 'Request arrived 15 minutes before end of workday with a same-evening deadline.',
      id: 'Permintaan datang 15 menit sebelum jam pulang dengan tenggat malam ini juga.'
    },
    perspectives: {
      en: 'They might be overwhelmed by their own schedule, while I also need to protect my rest and quality of work.',
      id: 'Mungkin ia sedang kewalahan dengan jadwalnya, namun aku juga perlu menjaga waktu istirahat dan kualitas kerjaku.'
    }
  },
  {
    id: 'read-no-reply',
    label: { en: 'Message read with no reply', id: 'Pesan sudah dibaca tapi tak dibalas' },
    relationship: { en: 'Friend / Acquaintance', id: 'Teman / Kenalan' },
    goal: {
      en: 'Follow up calmly without sounding passive-aggressive',
      id: 'Menindaklanjuti dengan tenang tanpa terdengar menyindir'
    },
    situation: {
      en: 'I sent an important question about our shared event three days ago. It shows as read, and they posted stories since then without replying.',
      id: 'Aku mengirim pertanyaan penting soal acara bersama 3 hari lalu. Pesannya sudah terbaca dan dia tetap update story tanpa membalas chatku.'
    },
    facts: {
      en: 'Message read 3 days ago; social media posts happened; no reply yet.',
      id: 'Pesan terbaca 3 hari lalu; dia aktif di media sosial; belum ada balasan.'
    },
    perspectives: {
      en: 'People often open messages while busy and forget to reply, or avoid decisions when stressed.',
      id: 'Orang sering membaca chat saat sibuk lalu lupa membalas, atau menunda saat sedang bingung mengambil keputusan.'
    }
  }
];

export const responseFrameworks: ResponseFramework[] = [
  {
    id: 'validate-ask',
    name: { en: 'Validate + Open Question', id: 'Validasi + Tanya Terbuka' },
    pattern: {
      en: '[Acknowledge their state] + [Share brief feeling/observation] + [Low-pressure question]',
      id: '[Akui kondisi/perasaan] + [Sampaikan observasi singkat] + [Pertanyaan terbuka tanpa menekan]'
    },
    whenItFits: {
      en: 'Best when someone seems withdrawn, stressed, or hesitant to open up.',
      id: 'Cocok saat lawan bicara tampak menjauh, lelah, atau ragu bercerita.'
    },
    template: {
      en: 'Hey, I noticed things have been quieter between us lately and I just wanted to check in. No pressure to reply right away—hope you are holding up okay. How have things been for you?',
      id: 'Hai, aku perhatikan belakangan kita agak jarang ngobrol dan aku kepikiran kabar kamu. Nggak perlu buru-buru balas kok—gimana kabarmu akhir-akhir ini?'
    }
  },
  {
    id: 'fact-need',
    name: { en: 'Fact + Feeling + Clear Need', id: 'Fakta + Perasaan + Kebutuhan Jelas' },
    pattern: {
      en: '[What happened neutrally] + [How it affects you using "I"] + [What would help next]',
      id: '[Fakta netral] + [Dampak ke dirimu pakai kata "aku"] + [Usulan langkah berikutnya]'
    },
    whenItFits: {
      en: 'Best for clearing up misunderstandings, unfair credit, or repeated friction.',
      id: 'Cocok untuk meluruskan kesalahpahaman, pembagian kerja, atau hal yang mengganjal.'
    },
    template: {
      en: 'Hey, I wanted to talk briefly about earlier. When the shared work was mentioned as solo work, I felt overlooked. Going forward, could we make sure both of our contributions are noted clearly?',
      id: 'Hai, aku mau ngobrol sebentar soal tadi. Saat bagian yang kita kerjakan bareng disebut dikerjakan sendiri, aku merasa kurang dihargai. Ke depannya, boleh kita pastikan kontribusi masing-masing tertulis jelas?'
    }
  },
  {
    id: 'warm-boundary',
    name: { en: 'Warmth + Clear Boundary', id: 'Apresiasi + Batasan Lembut' },
    pattern: {
      en: '[Acknowledge request/care] + [Honest capacity limit] + [Alternative if possible]',
      id: '[Hargai maksud/permintaan] + [Sampaikan batas kapasitas jujur] + [Alternatif realistis]'
    },
    whenItFits: {
      en: 'Best when you need to say no, protect your time, or respond to unsolicited pressure.',
      id: 'Cocok saat perlu menolak permintaan mendadak, menjaga waktu, atau memberi batasan.'
    },
    template: {
      en: 'I really appreciate you reaching out, and I know this deadline is tight. My plate is completely full tonight so I cannot take this on, though I can review a quick draft tomorrow morning if that still helps.',
      id: 'Makasih ya sudah mengabari dan aku paham waktunya mepet. Malam ini jadwal dan tugasku lagi penuh banget jadi belum bisa bantu ambil bagiannya, tapi kalau masih perlu, besok pagi aku bisa bantu cek singkat 15 menit.'
    }
  },
  {
    id: 'gentle-pause',
    name: { en: 'Calm Pause + Reconnection', id: 'Jeda Tenang + Jaga Koneksi' },
    pattern: {
      en: '[Respect need for space] + [Reassure care] + [Leave door open]',
      id: '[Hargai ruang tenang] + [Yakinkan niat baik] + [Buka pintu diskusi kapan pun siap]'
    },
    whenItFits: {
      en: 'Best right after tension when rushing into a debate might escalate things.',
      id: 'Cocok setelah ketegangan agar tidak langsung memanas jika dibahas terburu-buru.'
    },
    template: {
      en: 'I care about us and want to understand your side properly. Take whatever space you need right now—whenever you feel ready to talk calmly, I am here to listen.',
      id: 'Aku peduli sama hubungan kita dan ingin benar-benar paham sudut pandangmu. Kalau kamu butuh waktu tenang dulu nggak apa-apa—kapan pun kamu siap ngobrol, aku siap dengerin.'
    }
  }
];

export const empathyExercisesByLang: Record<Lang, Record<EmpathyLabType, EmpathyExerciseCase[]>> = {
  id: {
    'choose-response': [
      {
        id: 'id-cr-1',
        labType: 'choose-response',
        title: 'Teman gagal lolos wawancara kerja',
        context: 'Temanmu mengirim pesan setelah hasil pengumuman kerja keluar dan ia tidak lolos tahap akhir.',
        partnerName: 'Raka',
        quote: 'Gagal lagi di tahap user. Kayaknya aku emang nggak cukup kompeten buat bidang ini deh.',
        options: [
          {
            id: 'a',
            label: 'Langsung memberi nasihat cepat',
            text: 'Jangan lebay ah, baru gagal sekali dua kali. Coba perbaiki CV kamu dan daftar 20 tempat lagi besok.',
            empathyScore: 28,
            humanScore: 45,
            partnerReaction: 'Ya udah deh, makasih sarannya. (Balas singkat lalu tidak lanjut cerita)',
            feedback: 'Terdengar meremehkan kekecewaannya ("jangan lebay") dan langsung menyuruh bertindak sebelum emosinya diterima.'
          },
          {
            id: 'b',
            label: 'Terlalu formal & kaku',
            text: 'Saya turut prihatin mendengar hasil wawancara Anda. Kegagalan adalah bagian dari proses pembelajaran profesional.',
            empathyScore: 52,
            humanScore: 22,
            partnerReaction: 'Haha iya... kok bahasamu kayak HRD sih, tapi makasih ya.',
            feedback: 'Sopannya terasa kaku seperti template email kantor, bukan balasan tulus dari seorang teman.'
          },
          {
            id: 'c',
            label: 'Validasi & ruang bercerita',
            text: 'Pasti nyesek banget ya, apalagi udah sampai tahap akhir. Nggak adil rasanya langsung menilai diri nggak kompeten pas lagi capek gini. Mau cerita soal prosesnya atau lagi pengin ditemani aja dulu?',
            empathyScore: 93,
            humanScore: 91,
            isBest: true,
            partnerReaction: 'Makasih banget udah bilang gitu... jujur aku cuma butuh denger itu sih. Boleh cerita dikit soal tadi?',
            feedback: 'Mengakui rasa kecewa tanpa menggurui, bahasanya natural seperti teman dekat, dan memberi kendali pada lawan bicara.'
          }
        ]
      },
      {
        id: 'id-cr-2',
        labType: 'choose-response',
        title: 'Rekan panik karena salah kirim file ke klien',
        context: 'Rekan kerjamu baru sadar file yang ia kirim ke klien ternyata versi lama dan ia mengirim chat dengan panik.',
        partnerName: 'Nadia',
        quote: 'Aduh gimana dong, aku salah kirim lampiran ke klien! Takut banget dimarahin manajer.',
        options: [
          {
            id: 'a',
            label: 'Menyalahkan kecerobohan',
            text: 'Kok bisa sih nggak dicek dulu sebelum klik kirim? Lain kali lebih teliti dong.',
            empathyScore: 18,
            humanScore: 40,
            partnerReaction: 'Iya salahku... maaf ya malah bikin panik.',
            feedback: 'Menambah rasa panik dan bersalah tanpa membantu menyelesaikan masalah yang sedang terjadi.'
          },
          {
            id: 'b',
            label: 'Tenang, suportif & solutif',
            text: 'Tarik napas dulu ya, wajar banget panik pas sadar. Kesalahan kayak gini masih bisa diralat cepat—yuk kita kirim revisi yang sopan ke klien sekarang, aku bantu cek isinya.',
            empathyScore: 92,
            humanScore: 94,
            isBest: true,
            partnerReaction: 'Huff oke makasih banget! Lega banget dibantuin cek, ini aku siapin draft revisinya ya.',
            feedback: 'Menenangkan emosi lebih dulu, normalisasi kepanikan, lalu langsung menawarkan dukungan nyata.'
          },
          {
            id: 'c',
            label: 'Menghindar & lepas tangan',
            text: 'Waduh, semoga manajernya nggak terlalu marah ya. Kabari aja nanti hasilnya.',
            empathyScore: 42,
            humanScore: 68,
            partnerReaction: 'Oke... aku coba urus sendiri dulu deh.',
            feedback: 'Cukup santai, tapi terasa dingin karena membiarkan rekan sendirian saat lagi kewalahan.'
          }
        ]
      },
      {
        id: 'id-cr-3',
        labType: 'choose-response',
        title: 'Adik ragu memilih jurusan kuliah',
        context: 'Adikmu merasa tertekan karena orang tua mendorong jurusan tertentu sementara ia menyukai bidang lain.',
        partnerName: 'Bima',
        quote: 'Aku capek dengerin semua orang nyuruh ambil jurusan itu, tapi kalau aku nolak nanti dibilang nggak tahu terima kasih.',
        options: [
          {
            id: 'a',
            label: 'Memihak tanpa mendengarkan',
            text: 'Udah ikutin aja kata orang tua, mereka pasti lebih tahu mana yang bikin gampang cari kerja.',
            empathyScore: 30,
            humanScore: 54,
            partnerReaction: 'Ya semua orang juga bilang gitu sih... percuma juga aku jelasin.',
            feedback: 'Mengabaikan ketakutan dan dilema pribadinya dengan menutup diskusi terlalu cepat.'
          },
          {
            id: 'b',
            label: 'Empatik & menggali kebutuhan',
            text: 'Berat ya posisinya, di satu sisi pengin jujur sama minat sendiri, di sisi lain takut mengecewakan. Bagian mana yang paling bikin kamu tertekan sekarang?',
            empathyScore: 94,
            humanScore: 90,
            isBest: true,
            partnerReaction: 'Iya itu persis yang aku rasain. Aku takut aja kalau nanti salah langkah malah nyalahin diri sendiri.',
            feedback: 'Merangkum dua sisi dilemanya dengan hangat sehingga ia merasa benar-benar dipahami sebelum mencari solusi.'
          },
          {
            id: 'c',
            label: 'Terlalu abstrak',
            text: 'Setiap individu berhak menentukan masa depannya secara independen berdasarkan potensi diri.',
            empathyScore: 48,
            humanScore: 25,
            partnerReaction: 'Iya sih, tapi ngomonginnya nggak segampang itu.',
            feedback: 'Kalimatnya benar secara teori, namun terdengar seperti kutipan buku daripada suara kakak/teman.'
          }
        ]
      }
    ],
    'beyond-words': [
      {
        id: 'id-bw-1',
        labType: 'beyond-words',
        title: 'Ucapan "Terserah kalian aja deh"',
        context: 'Setelah beberapa idenya ditolak saat diskusi rencana liburan kelompok, temanmu berkata pelan:',
        partnerName: 'Sinta',
        quote: 'Ya udah, terserah kalian aja mau ke mana. Aku ngikut aja kok.',
        options: [
          {
            id: 'a',
            label: 'Dia memang tidak punya preferensi sama sekali',
            text: 'Menganggap dia benar-benar santai dan tidak kecewa sedikit pun.',
            empathyScore: 32,
            humanScore: 50,
            grounded: false,
            feedback: 'Kurang tepat—mengabaikan konteks bahwa beberapa usulannya baru saja ditolak berturut-turut.'
          },
          {
            id: 'b',
            label: 'Kemungkinan merasa suaranya kurang dipertimbangkan',
            text: 'Bisa jadi ia mundur dari diskusi karena merasa idenya tidak masuk hitungan.',
            empathyScore: 92,
            humanScore: 90,
            grounded: true,
            isBest: true,
            feedback: 'Masuk akal—membaca kebutuhan untuk didengar tanpa menganggapnya mutlak.'
          },
          {
            id: 'c',
            label: 'Lelah berdebat & ingin menjaga suasana tetap aman',
            text: 'Ia memilih mengalah agar diskusi tidak berubah jadi adu argumen.',
            empathyScore: 88,
            humanScore: 88,
            grounded: true,
            feedback: 'Masuk akal—banyak orang memakai "terserah" sebagai cara cepat meredakan ketegangan.'
          },
          {
            id: 'd',
            label: 'Pasti sengaja ingin merusak liburan kalian',
            text: 'Menyimpulkan dia berniat jahat atau memanipulasi seluruh kelompok.',
            empathyScore: 22,
            humanScore: 40,
            grounded: false,
            feedback: 'Asumsi berlebihan—melabeli niat negatif tanpa bukti hanya memicu sikap defensif.'
          }
        ]
      },
      {
        id: 'id-bw-2',
        labType: 'beyond-words',
        title: 'Ucapan "Nggak apa-apa, aku udah biasa kok"',
        context: 'Kamu baru membatalkan janji bertemu satu jam sebelumnya karena ada tugas mendadak, lalu ia membalas:',
        partnerName: 'Damar',
        quote: 'Oh oke, nggak apa-apa banget kok. Aku udah biasa juga agenda batal mendadak.',
        options: [
          {
            id: 'a',
            label: 'Benar-benar tidak merasa kecewa',
            text: 'Menganggap dia sama sekali tidak terganggu karena sudah menulis "nggak apa-apa".',
            empathyScore: 30,
            humanScore: 52,
            grounded: false,
            feedback: 'Kurang peka—tambahan kalimat "udah biasa" biasanya menyiratkan kecewa halus.'
          },
          {
            id: 'b',
            label: 'Berusaha memaklumi meski agak kecewa',
            text: 'Ia ingin tetap sopan, walau sebenarnya sudah meluangkan waktu untuk pertemuan ini.',
            empathyScore: 94,
            humanScore: 91,
            grounded: true,
            isBest: true,
            feedback: 'Masuk akal—melihat campuran rasa sungkan dan kecewa kecil yang manusiawi.'
          },
          {
            id: 'c',
            label: 'Butuh kepastian jadwal pengganti yang jelas',
            text: 'Mungkin ia berharap waktunya tetap dianggap penting lewat rencana pengganti.',
            empathyScore: 89,
            humanScore: 90,
            grounded: true,
            feedback: 'Masuk akal—kebutuhan dihargai waktunya sering muncul dalam situasi seperti ini.'
          },
          {
            id: 'd',
            label: 'Pasti membenci kamu dan memutus pertemanan',
            text: 'Langsung mengira hubungan kalian retak permanen.',
            empathyScore: 25,
            humanScore: 44,
            grounded: false,
            feedback: 'Melompat ke kesimpulan ekstrem sebelum ada obrolan lebih lanjut.'
          }
        ]
      },
      {
        id: 'id-bw-3',
        labType: 'beyond-words',
        title: 'Komentar "Enak ya hidupmu kelihatan santai terus"',
        context: 'Seorang rekan tiba-tiba melontarkan kalimat ini saat melihatmu pulang tepat waktu sementara ia masih lembur.',
        partnerName: 'Tania',
        quote: 'Enak banget ya jam segini udah bisa pulang, hidupmu kelihatan santai terus.',
        options: [
          {
            id: 'a',
            label: 'Sedang lelah & kewalahan dengan bebannya sendiri',
            text: 'Komentarnya bisa lahir dari rasa capek dan butuh waktu istirahat.',
            empathyScore: 91,
            humanScore: 92,
            grounded: true,
            isBest: true,
            feedback: 'Masuk akal—melihat tekanan di balik komentar tajam membantu merespons dengan tenang.'
          },
          {
            id: 'b',
            label: 'Berharap pekerjaannya juga terasa lebih ringan',
            text: 'Ada keinginan tak terucap untuk punya ritme kerja yang lebih seimbang.',
            empathyScore: 86,
            humanScore: 88,
            grounded: true,
            feedback: 'Masuk akal—sering kali komentar seperti ini adalah sinyal kelelahan pribadi.'
          },
          {
            id: 'c',
            label: 'Menuduhmu pemalas di depan seluruh kantor',
            text: 'Menganggap ia sengaja menyusun serangan terhadap reputasimu.',
            empathyScore: 34,
            humanScore: 48,
            grounded: false,
            feedback: 'Terlalu cepat mengasumsikan niat bermusuhan akan mendorong balasan defensif.'
          },
          {
            id: 'd',
            label: 'Hanya bercanda tanpa kelelahan sedikit pun',
            text: 'Mengabaikan sepenuhnya kemungkinan bahwa ia sedang tertekan.',
            empathyScore: 45,
            humanScore: 60,
            grounded: false,
            feedback: 'Melewatkan sinyal kelelahan yang sebenarnya bisa ditanggapi dengan ringan dan hangat.'
          }
        ]
      }
    ],
    'active-listening': [
      {
        id: 'id-al-1',
        labType: 'active-listening',
        title: 'Curhat tentang kelelahan merawat orang tua',
        context: 'Temanmu bercerita bahwa akhir-akhir ini ia kelelahan membagi waktu antara pekerjaan dan mengurus orang tuanya yang sakit.',
        partnerName: 'Laras',
        quote: 'Jujur aku capek banget, rasanya kayak ditarik ke segala arah tapi kalau ngeluh ngerasa durhaka.',
        validationParts: [
          {
            id: 'v1',
            label: 'Alihkan ke cerita sendiri',
            text: 'Ih sama banget, aku juga bulan lalu sibuk lembur terus sampai sakit.',
            isBest: false,
            feedback: 'Memindahkan sorotan ke pengalaman diri sendiri membuat temanmu merasa belum selesai didengarkan.'
          },
          {
            id: 'v2',
            label: 'Validasi beban & rasa bersalah',
            text: 'Berat banget pasti bawa tanggung jawab sebesar itu sambil nahan rasa bersalah kalau lagi capek. Capek itu manusiawi kok.',
            isBest: true,
            feedback: 'Menangkap dua emosi utamanya sekaligus (lelah + bersalah) dan menormalkannya tanpa menghakimi.'
          },
          {
            id: 'v3',
            label: 'Saran instan',
            text: 'Udah sewa perawat harian aja biar beres dan kamu nggak capek lagi.',
            isBest: false,
            feedback: 'Langsung memberi solusi praktis sebelum memahami batas finansial atau emosi di balik ceritanya.'
          }
        ],
        questionParts: [
          {
            id: 'q1',
            label: 'Tutup dengan pertanyaan terbuka',
            text: 'Saat ini, bagian mana yang paling bikin energi kamu terkuras?',
            isBest: true,
            feedback: 'Memberi ruang aman baginya untuk memilih bagian mana yang ingin diceritakan lebih dalam.'
          },
          {
            id: 'q2',
            label: 'Pertanyaan menginterogasi',
            text: 'Memangnya saudaramu yang lain nggak ikut bantu sama sekali?',
            isBest: false,
            feedback: 'Bisa memicu pembelaan diri atau memunculkan rasa kesal baru saat ia sedang butuh ketenangan.'
          },
          {
            id: 'q3',
            label: 'Menutup pembicaraan',
            text: 'Ya udah semangat ya, pasti nanti lewat kok.',
            isBest: false,
            feedback: 'Baik niatnya, tetapi terdengar terburu-buru mengakhiri curhatnya.'
          }
        ],
        options: [
          {
            id: 'a',
            label: 'Mengalihkan ke cerita diri sendiri',
            text: 'Ih sama banget, aku juga bulan lalu sibuk banget lembur sampai sakit.',
            empathyScore: 35,
            humanScore: 65,
            feedback: 'Alih-alih mendengarkan, respons ini memindahkan sorotan ke pengalaman diri sendiri.'
          },
          {
            id: 'b',
            label: 'Refleksi perasaan + pertanyaan terbuka',
            text: 'Berat banget pasti bawa tanggung jawab sebesar itu sambil nahan rasa bersalah kalau lagi capek. Capek itu manusiawi kok. Saat ini, hal apa yang paling bikin energi kamu terkuras?',
            empathyScore: 95,
            humanScore: 92,
            isBest: true,
            feedback: 'Merefleksikan beban emosionalnya ("rasa bersalah"), memvalidasi kelelahannya, dan membuka ruang lewat pertanyaan terbuka.'
          },
          {
            id: 'c',
            label: 'Solusi cepat tanpa ruang emosi',
            text: 'Sewa perawat harian aja biar gampang, kan masalahnya selesai.',
            empathyScore: 30,
            humanScore: 42,
            feedback: 'Terlalu cepat memberi solusi praktis tanpa tahu kondisi finansial atau emosi di balik dilemanya.'
          }
        ]
      },
      {
        id: 'id-al-2',
        labType: 'active-listening',
        title: 'Bingung menghadapi konflik dengan pasangan',
        context: 'Sahabatmu bercerita ia bertengkar dengan pasangannya tapi masih ragu harus mulai minta maaf atau menunggu.',
        partnerName: 'Kevin',
        quote: 'Aku tahu aku salah nada pas ngomong kemarin, tapi dia juga nyakitin aku duluan. Jadi bingung harus gimana.',
        validationParts: [
          {
            id: 'v1',
            label: 'Memihak secara emosional',
            text: 'Udah nggak usah minta maaf kalau dia yang mulai duluan, nanti kebiasaan.',
            isBest: false,
            feedback: 'Mengambil alih keputusan dan memperuncing konflik alih-alih membantunya menjernihkan pikiran.'
          },
          {
            id: 'v2',
            label: 'Tangkap dua sisi perasaan',
            text: 'Kedengarannya kamu lagi ngerasa sakit hati, tapi di saat yang sama tetap peduli dan sadar bagian mana yang pengin kamu perbaiki.',
            isBest: true,
            feedback: 'Menghargai kejujurannya mengakui kesalahan tanpa menghapus rasa sakit hatinya sendiri.'
          },
          {
            id: 'v3',
            label: 'Komentar kaku',
            text: 'Anda perlu melakukan evaluasi objektif terhadap kontribusi masing-masing pihak.',
            isBest: false,
            feedback: 'Bahasa terlalu teknis sehingga terasa berjarak untuk momen curhat sahabat.'
          }
        ],
        questionParts: [
          {
            id: 'q1',
            label: 'Tanya prioritasnya sendiri',
            text: 'Menurutmu, hal apa yang paling penting buat kalian berdua saat ini?',
            isBest: true,
            feedback: 'Membantunya menemukan keputusannya sendiri dengan tenang.'
          },
          {
            id: 'q2',
            label: 'Mendorong tuntutan cepat',
            text: 'Kapan dia terakhir kali minta maaf duluan ke kamu?',
            isBest: false,
            feedback: 'Mengajak menghitung skor kesalahan hanya menambah ketegangan.'
          },
          {
            id: 'q3',
            label: 'Menyuruh diam',
            text: 'Mending jangan bahas lagi aja biar nggak ribut.',
            isBest: false,
            feedback: 'Menghindari obrolan penting justru membuat ganjalan tersimpan lebih lama.'
          }
        ],
        options: [
          {
            id: 'a',
            label: 'Menghakimi salah satu pihak',
            text: 'Udah nggak usah minta maaf kalau dia yang mulai duluan, nanti kebiasaan.',
            empathyScore: 25,
            humanScore: 55,
            feedback: 'Mengambil alih keputusan dan memperuncing konflik alih-alih membantunya menjernihkan pikiran.'
          },
          {
            id: 'b',
            label: 'Mendengarkan reflektif & menanyakan tujuannya',
            text: 'Kedengarannya kamu lagi ngerasa sakit hati, tapi di saat yang sama tetap peduli dan sadar bagian mana yang pengin kamu perbaiki. Menurutmu, hal apa yang paling penting buat kalian berdua saat ini?',
            empathyScore: 93,
            humanScore: 90,
            isBest: true,
            feedback: 'Menangkap dua sisi perasaannya secara seimbang dan membantunya menemukan keputusannya sendiri.'
          },
          {
            id: 'c',
            label: 'Kaku seperti panduan konseling',
            text: 'Anda perlu melakukan evaluasi objektif terhadap kontribusi masing-masing pihak dalam konflik.',
            empathyScore: 46,
            humanScore: 20,
            feedback: 'Terlalu formal dan terasa seperti mesin penilai.'
          }
        ]
      }
    ],
    'spot-assumptions': [
      {
        id: 'id-sa-1',
        labType: 'spot-assumptions',
        title: 'Pesan terbaca tanpa balasan',
        context: 'Kamu mengirim pesan menanyakan apakah temanmu bisa ikut rapat penting jam 19.00. Pesannya terbaca jam 15.00, hingga jam 18.30 belum ada balasan.',
        partnerName: 'Fajar',
        quote: 'Status chat: Dibaca pukul 15.00 — Belum ada balasan hingga 18.30.',
        options: [
          {
            id: 's1',
            label: 'Pernyataan 1',
            text: 'Pesan sudah terbaca pukul 15.00 dan belum dibalas hingga pukul 18.30.',
            empathyScore: 90,
            humanScore: 90,
            category: 'fact',
            feedback: 'Ini adalah FAKTA: dapat diamati langsung dari riwayat chat tanpa menafsirkan niat.'
          },
          {
            id: 's2',
            label: 'Pernyataan 2',
            text: 'Dia sengaja mengabaikanku karena tidak peduli dengan rapat ini.',
            empathyScore: 90,
            humanScore: 90,
            category: 'assumption',
            feedback: 'Ini adalah ASUMSI: kita menuduhkan niat ("sengaja", "tidak peduli") tanpa bukti langsung.'
          },
          {
            id: 's3',
            label: 'Pernyataan 3',
            text: 'Apakah ia sedang berada di jalan, kondisi darurat, atau lupa membalas setelah membuka chat.',
            empathyScore: 90,
            humanScore: 90,
            category: 'unknown',
            feedback: 'Ini adalah BELUM DIKETAHUI: kondisi sebenarnya di pihak sana belum bisa dipastikan sebelum ditanyakan.'
          },
          {
            id: 's4',
            label: 'Pernyataan 4',
            text: 'Dia pasti sedang marah padaku soal obrolan kemarin.',
            empathyScore: 90,
            humanScore: 90,
            category: 'assumption',
            feedback: 'Ini adalah ASUMSI: menghubungkan diamnya pesan dengan kemarahan tanpa konfirmasi.'
          }
        ]
      },
      {
        id: 'id-sa-2',
        labType: 'spot-assumptions',
        title: 'Rekan diam saat rapat evaluasi',
        context: 'Selama rapat evaluasi proyek, seorang anggota tim tidak berkomentar sama sekali saat gilirannya dan hanya mencatat.',
        partnerName: 'Maya',
        quote: 'Dalam rapat 45 menit, ia tidak mengajukan pertanyaan dan hanya menulis catatan.',
        options: [
          {
            id: 's1',
            label: 'Pernyataan 1',
            text: 'Selama rapat ia tidak menyampaikan komentar dan fokus mencatat.',
            empathyScore: 90,
            humanScore: 90,
            category: 'fact',
            feedback: 'FAKTA: perilaku yang terlihat langsung selama rapat berlangsung.'
          },
          {
            id: 's2',
            label: 'Pernyataan 2',
            text: 'Dia tidak setuju dengan ideku dan meremehkan presentasiku.',
            empathyScore: 90,
            humanScore: 90,
            category: 'assumption',
            feedback: 'ASUMSI: menyimpulkan ketidaksetujuan dan rasa meremehkan dari sikap diam.'
          },
          {
            id: 's3',
            label: 'Pernyataan 3',
            text: 'Apakah ia lebih nyaman memproses informasi dulu sebelum memberi masukan tertulis.',
            empathyScore: 90,
            humanScore: 90,
            category: 'unknown',
            feedback: 'BELUM DIKETAHUI: alasan di balik gaya komunikasinya perlu dikonfirmasi langsung dengan ramah.'
          },
          {
            id: 's4',
            label: 'Pernyataan 4',
            text: 'Dia pasti tidak siap ikut rapat dan tidak mengerjakan bagiannya.',
            empathyScore: 90,
            humanScore: 90,
            category: 'assumption',
            feedback: 'ASUMSI: langsung menilai kesiapan kerja tanpa memeriksa progres sebenarnya.'
          }
        ]
      }
    ]
  },
  en: {
    'choose-response': [
      {
        id: 'en-cr-1',
        labType: 'choose-response',
        title: 'Friend rejected after final interview',
        context: 'Your friend texts you after receiving a rejection email from a role they really wanted.',
        partnerName: 'Jordan',
        quote: 'Did not get past the final round again. Maybe I am just not cut out for this field.',
        options: [
          {
            id: 'a',
            label: 'Instant fix-it advice',
            text: 'Do not overreact, just tweak your resume and apply to 20 more places tomorrow.',
            empathyScore: 28,
            humanScore: 45,
            partnerReaction: 'Yeah, alright. Thanks for the advice. (Conversation goes quiet)',
            feedback: 'Brushes past their disappointment ("do not overreact") before acknowledging how discouraging the news feels.'
          },
          {
            id: 'b',
            label: 'Overly formal & stiff',
            text: 'I regret to hear about your interview outcome. Setbacks are a standard component of professional growth.',
            empathyScore: 52,
            humanScore: 22,
            partnerReaction: 'Uh thanks... why do you sound like HR right now though?',
            feedback: 'Sounds like an automated corporate letter rather than a genuine friend checking in.'
          },
          {
            id: 'c',
            label: 'Warm validation + choice',
            text: 'That really stings, especially after making it all the way to the final round. It makes sense you are exhausted right now. Do you want to talk it through or just take your mind off it?',
            empathyScore: 93,
            humanScore: 92,
            isBest: true,
            partnerReaction: 'Thanks for saying that... honestly I just needed to hear it. Can I vent about how the call went?',
            feedback: 'Validates the letdown naturally, avoids harsh self-judgment, and lets your friend choose what kind of support helps.'
          }
        ]
      },
      {
        id: 'en-cr-2',
        labType: 'choose-response',
        title: 'Teammate sent the wrong draft to a client',
        context: 'A colleague realizes they sent an outdated file to an important client and messages you in a panic.',
        partnerName: 'Nadia',
        quote: 'Oh no, I just attached the old file in the client email! My manager is going to be furious.',
        options: [
          {
            id: 'a',
            label: 'Blaming carelessness',
            text: 'Why did you not double-check before hitting send? You really need to be more careful.',
            empathyScore: 18,
            humanScore: 40,
            partnerReaction: 'Yeah, I messed up... sorry for bothering you.',
            feedback: 'Increases shame and stress instead of helping steady the situation.'
          },
          {
            id: 'b',
            label: 'Grounding & practical support',
            text: 'Take a breath—anyone would panic right there. This is totally fixable; let us send a quick polite follow-up with the right version now, I can double-check it with you.',
            empathyScore: 92,
            humanScore: 94,
            isBest: true,
            partnerReaction: 'Oh thank goodness, I feel calmer already. Sending you the updated link to check!',
            feedback: 'Calms the panic first, normalizes a human mistake, and offers immediate teamwork.'
          },
          {
            id: 'c',
            label: 'Detached bystander',
            text: 'Yikes, hope your manager goes easy on you. Let me know how it goes.',
            empathyScore: 42,
            humanScore: 68,
            partnerReaction: 'Okay... I will try to figure it out myself.',
            feedback: 'Casual, yet leaves a stressed teammate feeling completely alone.'
          }
        ]
      },
      {
        id: 'en-cr-3',
        labType: 'choose-response',
        title: 'Sibling pressured about career path',
        context: 'Your younger sibling feels torn between family expectations and what they genuinely want to study.',
        partnerName: 'Sam',
        quote: 'Everyone keeps telling me to pick the safe major, and if I push back they act like I am ungrateful.',
        options: [
          {
            id: 'a',
            label: 'Shutting down the dilemma',
            text: 'Just listen to our parents, they know way more about job stability than you do.',
            empathyScore: 30,
            humanScore: 54,
            partnerReaction: 'Cool, same thing everyone says. Forget I brought it up.',
            feedback: 'Dismisses their voice and makes them feel even less heard.'
          },
          {
            id: 'b',
            label: 'Balanced empathy & curiosity',
            text: 'That is a tough spot—wanting to honor what excites you while not wanting to let family down. Which part is weighing on you most right now?',
            empathyScore: 94,
            humanScore: 90,
            isBest: true,
            partnerReaction: 'Yes, exactly that. I am mostly afraid of regretting it if I cave in.',
            feedback: 'Reflects both sides of the conflict warmly and invites them to unpack it safely.'
          },
          {
            id: 'c',
            label: 'Robotic textbook advice',
            text: 'Every individual should independently optimize their academic trajectory for personal fulfillment.',
            empathyScore: 46,
            humanScore: 20,
            partnerReaction: 'Right, easy to quote, much harder in real life.',
            feedback: 'Accurate in theory, yet cold and unnatural in conversation.'
          }
        ]
      }
    ],
    'beyond-words': [
      {
        id: 'en-bw-1',
        labType: 'beyond-words',
        title: '"Whatever you guys want is fine"',
        context: 'After two of their suggestions were passed over during group planning, a friend says quietly:',
        partnerName: 'Maya',
        quote: 'Honestly, whatever you guys decide is fine. I will just go along with it.',
        options: [
          {
            id: 'a',
            label: 'They truly have zero preference',
            text: 'Assume they are completely relaxed and happy with anything.',
            empathyScore: 32,
            humanScore: 50,
            grounded: false,
            feedback: 'Overlooks the context that two of their ideas were just passed over.'
          },
          {
            id: 'b',
            label: 'May feel unheard or skipped over',
            text: 'They might feel their input does not carry weight and stepped back.',
            empathyScore: 92,
            humanScore: 91,
            grounded: true,
            isBest: true,
            feedback: 'Grounded—notices the possible need to be included without jumping to accusations.'
          },
          {
            id: 'c',
            label: 'Trying to avoid conflict by shutting down',
            text: 'Stepping back may feel easier than continuing to push.',
            empathyScore: 88,
            humanScore: 88,
            grounded: true,
            feedback: 'Grounded—people often say "whatever is fine" when tired of advocating.'
          },
          {
            id: 'd',
            label: 'Deliberately sabotaging everyone’s trip',
            text: 'Assume hostile manipulation to ruin the group mood.',
            empathyScore: 22,
            humanScore: 40,
            grounded: false,
            feedback: 'Assigning hostile intent without proof escalates tension.'
          }
        ]
      },
      {
        id: 'en-bw-2',
        labType: 'beyond-words',
        title: '"No worries, I am used to plans changing"',
        context: 'You canceled coffee an hour beforehand because of an urgent errand, and your friend replies:',
        partnerName: 'Devon',
        quote: 'All good, seriously. I am pretty used to last-minute cancellations anyway.',
        options: [
          {
            id: 'a',
            label: 'They do not mind at all',
            text: 'Assume zero disappointment since they wrote "All good."',
            empathyScore: 30,
            humanScore: 52,
            grounded: false,
            feedback: 'Adding "pretty used to it" often hints at quiet disappointment.'
          },
          {
            id: 'b',
            label: 'Likely disappointed while staying polite',
            text: 'They may feel let down after setting aside time for you.',
            empathyScore: 94,
            humanScore: 91,
            grounded: true,
            isBest: true,
            feedback: 'Grounded—picks up on the subtle cue with care.'
          },
          {
            id: 'c',
            label: 'Hoping their time still matters via a real reschedule',
            text: 'A concrete makeup plan could help reassure them.',
            empathyScore: 89,
            humanScore: 90,
            grounded: true,
            feedback: 'Grounded—recognizes the practical need behind the remark.'
          },
          {
            id: 'd',
            label: 'They never want to hang out again',
            text: 'Jump straight to thinking the friendship is over.',
            empathyScore: 25,
            humanScore: 44,
            grounded: false,
            feedback: 'Catastrophizing before talking creates unnecessary distance.'
          }
        ]
      }
    ],
    'active-listening': [
      {
        id: 'en-al-1',
        labType: 'active-listening',
        title: 'Caregiver burnout & guilt',
        context: 'A friend shares how exhausted they feel juggling work and caring for an ill parent.',
        partnerName: 'Elena',
        quote: 'I am completely drained, like I am pulled in ten directions—and whenever I complain I feel guilty.',
        validationParts: [
          {
            id: 'v1',
            label: 'Shift focus to yourself',
            text: 'Oh tell me about it, last month I worked overtime for two weeks and nearly collapsed.',
            isBest: false,
            feedback: 'Shifts the spotlight away from their vulnerability onto your own story.'
          },
          {
            id: 'v2',
            label: 'Reflect exhaustion & guilt',
            text: 'Carrying that much responsibility while beating yourself up for feeling tired sounds exhausting. Being drained does not mean you care any less.',
            isBest: true,
            feedback: 'Names both feelings warmly and removes the shame around feeling tired.'
          },
          {
            id: 'v3',
            label: 'Instant fix',
            text: 'Just hire a daily home nurse so you do not have to stress about it.',
            isBest: false,
            feedback: 'Skips emotional listening and jumps to an unsolicited fix.'
          }
        ],
        questionParts: [
          {
            id: 'q1',
            label: 'Open exploratory question',
            text: 'What part has felt heaviest for you this week?',
            isBest: true,
            feedback: 'Invites them to share what actually matters most right now.'
          },
          {
            id: 'q2',
            label: 'Blaming others',
            text: 'Why are your siblings not stepping up to help at all?',
            isBest: false,
            feedback: 'Can stir up frustration or defensiveness instead of comfort.'
          },
          {
            id: 'q3',
            label: 'Brush-off closure',
            text: 'Hang in there, it will pass soon.',
            isBest: false,
            feedback: 'Well-meant, yet ends the conversation prematurely.'
          }
        ],
        options: [
          {
            id: 'a',
            label: 'Shifting spotlight to yourself',
            text: 'Oh tell me about it, last month I worked overtime for two weeks and nearly collapsed.',
            empathyScore: 35,
            humanScore: 65,
            feedback: 'Turns the focus away from their vulnerability onto your own story.'
          },
          {
            id: 'b',
            label: 'Reflective listening + open question',
            text: 'Carrying that much responsibility while beating yourself up for feeling tired sounds exhausting. Being drained does not mean you care any less. What part has felt heaviest this week?',
            empathyScore: 95,
            humanScore: 92,
            isBest: true,
            feedback: 'Names both the exhaustion and guilt gently, normalizes their feelings, and asks an open question.'
          },
          {
            id: 'c',
            label: 'Unsolicited quick fix',
            text: 'Just hire a daily home nurse so you do not have to stress about it.',
            empathyScore: 30,
            humanScore: 42,
            feedback: 'Skips emotional listening and jumps to an assumption about what is practical.'
          }
        ]
      },
      {
        id: 'en-al-2',
        labType: 'active-listening',
        title: 'Torn after an argument',
        context: 'A friend regrets their sharp tone during a disagreement, yet still feels hurt by what the other person said.',
        partnerName: 'Chris',
        quote: 'I know I snapped yesterday, which was on me—but what they said really hurt too. I do not know what to do.',
        validationParts: [
          {
            id: 'v1',
            label: 'Pick a side aggressively',
            text: 'Do not apologize if they hurt you first, or they will walk all over you.',
            isBest: false,
            feedback: 'Escalates conflict rather than helping them think clearly.'
          },
          {
            id: 'v2',
            label: 'Hold both truths',
            text: 'It sounds like you feel hurt by their words while still wanting to own your tone. Both can be true at once.',
            isBest: true,
            feedback: 'Reflects their mixed feelings accurately without judging either side.'
          },
          {
            id: 'v3',
            label: 'Overly clinical',
            text: 'You should conduct an objective audit of both parties’ accountability.',
            isBest: false,
            feedback: 'Feels cold and textbook during an emotional moment.'
          }
        ],
        questionParts: [
          {
            id: 'q1',
            label: 'Clarify personal priority',
            text: 'What feels most important for you to repair or clarify first?',
            isBest: true,
            feedback: 'Helps them decide their own next step with confidence.'
          },
          {
            id: 'q2',
            label: 'Scorekeeping question',
            text: 'Who usually apologizes first when you fight?',
            isBest: false,
            feedback: 'Pulls focus back into scorekeeping.'
          },
          {
            id: 'q3',
            label: 'Avoidance',
            text: 'Maybe just drop it completely.',
            isBest: false,
            feedback: 'Avoids unresolved feelings that are still bothering them.'
          }
        ],
        options: [
          {
            id: 'a',
            label: 'Taking sides aggressively',
            text: 'Do not apologize if they hurt you first, or they will walk all over you.',
            empathyScore: 24,
            humanScore: 55,
            feedback: 'Pushes conflict further instead of helping them sort through mixed feelings.'
          },
          {
            id: 'b',
            label: 'Holding both truths + guiding question',
            text: 'It sounds like you feel hurt by their words while still wanting to own your tone. Both can be true at once. What feels most important for you to repair or clarify first?',
            empathyScore: 93,
            humanScore: 91,
            isBest: true,
            feedback: 'Reflects their nuance clearly and empowers them to decide their next step.'
          },
          {
            id: 'c',
            label: 'Clinical & cold',
            text: 'You should conduct an objective audit of both parties’ accountability.',
            empathyScore: 46,
            humanScore: 20,
            feedback: 'Feels stiff and impersonal for a heartfelt moment.'
          }
        ]
      }
    ],
    'spot-assumptions': [
      {
        id: 'en-sa-1',
        labType: 'spot-assumptions',
        title: 'Read receipt without a reply',
        context: 'You asked a teammate if they can make a 7:00 PM call. It shows read at 3:00 PM with no reply by 6:30 PM.',
        partnerName: 'Leo',
        quote: 'Message status: Read at 3:00 PM — No reply by 6:30 PM.',
        options: [
          {
            id: 's1',
            label: 'Statement 1',
            text: 'The message was marked read at 3:00 PM and has not been answered by 6:30 PM.',
            empathyScore: 90,
            humanScore: 90,
            category: 'fact',
            feedback: 'FACT: directly observable without guessing motives.'
          },
          {
            id: 's2',
            label: 'Statement 2',
            text: 'They are ignoring me on purpose because they do not care about the team.',
            empathyScore: 90,
            humanScore: 90,
            category: 'assumption',
            feedback: 'ASSUMPTION: assigns deliberate neglect without proof.'
          },
          {
            id: 's3',
            label: 'Statement 3',
            text: 'Whether they got pulled into something urgent or forgot after opening it.',
            empathyScore: 90,
            humanScore: 90,
            category: 'unknown',
            feedback: 'UNKNOWN: we cannot verify what happened on their end until we check in.'
          },
          {
            id: 's4',
            label: 'Statement 4',
            text: 'They must still be upset about yesterday’s feedback.',
            empathyScore: 90,
            humanScore: 90,
            category: 'assumption',
            feedback: 'ASSUMPTION: connects silence to anger without evidence.'
          }
        ]
      },
      {
        id: 'en-sa-2',
        labType: 'spot-assumptions',
        title: 'Silent teammate in review meeting',
        context: 'During a 45-minute project review, one teammate took notes silently and did not speak when asked for thoughts.',
        partnerName: 'Hannah',
        quote: 'In a 45-minute call, they stayed quiet and wrote notes.',
        options: [
          {
            id: 's1',
            label: 'Statement 1',
            text: 'They did not share verbal comments during the call and took notes.',
            empathyScore: 90,
            humanScore: 90,
            category: 'fact',
            feedback: 'FACT: observable behavior during the meeting.'
          },
          {
            id: 's2',
            label: 'Statement 2',
            text: 'They dislike my idea and look down on my presentation.',
            empathyScore: 90,
            humanScore: 90,
            category: 'assumption',
            feedback: 'ASSUMPTION: reads hostility into silence.'
          },
          {
            id: 's3',
            label: 'Statement 3',
            text: 'Whether they prefer digesting notes first before sending written feedback.',
            empathyScore: 90,
            humanScore: 90,
            category: 'unknown',
            feedback: 'UNKNOWN: their thinking/communication style is not confirmed yet.'
          },
          {
            id: 's4',
            label: 'Statement 4',
            text: 'They clearly did not prepare anything for the meeting.',
            empathyScore: 90,
            humanScore: 90,
            category: 'assumption',
            feedback: 'ASSUMPTION: judges preparation without seeing their work.'
          }
        ]
      }
    ]
  }
};
