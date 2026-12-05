import type { Lang } from './scenarios';

export interface LibraryStepComparison {
  badLabel: string;
  badText: string;
  goodLabel: string;
  goodText: string;
  note?: string;
}

export interface LibraryBreakdownCard {
  label: string;
  description: string;
  example?: string;
  extraNote?: string;
}

export interface LibraryQuizData {
  scenario?: string;
  question: string;
  options: Array<{ letter: 'A' | 'B' | 'C'; text: string }>;
  correctIndex: number;
  explanation: string;
}

export interface LibraryLessonStep {
  id: string;
  tabLabel: string;
  title: string;
  paragraphs?: string[];
  listTitle?: string;
  listItems?: string[];
  ordered?: boolean;
  quoteLabel?: string;
  quoteText?: string;
  comparison?: LibraryStepComparison;
  breakdownTitle?: string;
  breakdownItems?: LibraryBreakdownCard[];
  takeawayLabel?: string;
  takeawayText?: string;
  secondarySection?: {
    title: string;
    paragraphs?: string[];
    listTitle?: string;
    listItems?: string[];
    quoteLabel?: string;
    quoteText?: string;
  };
  quiz?: LibraryQuizData;
  conclusion?: {
    text: string;
    insight: string;
  };
}

export interface LibraryModule {
  id: string;
  number: string;
  category: string;
  duration: Record<Lang, string>;
  title: Record<Lang, string>;
  shortDesc: Record<Lang, string>;
  steps: Record<Lang, LibraryLessonStep[]>;
}

export const LIBRARY_MODULES: LibraryModule[] = [
  {
    id: 'active-listening',
    number: '01',
    category: 'Active Listening',
    duration: { id: '4–5 menit', en: '4–5 min' },
    title: {
      id: 'Mendengarkan Sebelum Merespons',
      en: 'Listening Before Responding'
    },
    shortDesc: {
      id: 'Panduan praktis memberikan perhatian penuh, menahan dorongan memberi solusi cepat, dan menunjukkan pemahaman.',
      en: 'A practical guide to giving full attention, pausing quick fixes, and showing genuine understanding.'
    },
    steps: {
      id: [
        {
          id: 'intro',
          tabLabel: 'Pembuka',
          title: 'Mengapa mendengarkan itu penting?',
          paragraphs: [
            'Dalam komunikasi, banyak orang lebih sibuk memikirkan apa yang akan mereka katakan daripada benar-benar memahami apa yang sedang disampaikan lawan bicara.',
            'Padahal, mendengarkan merupakan bagian penting dari hubungan yang sehat. Seseorang tidak selalu membutuhkan jawaban, solusi, atau nasihat. Terkadang, mereka hanya ingin merasa didengarkan dan dipahami.',
            'Mendengarkan secara aktif atau active listening adalah kemampuan memberikan perhatian penuh kepada pembicara, memahami pesan yang disampaikan, dan memberikan tanggapan yang relevan.'
          ]
        },
        {
          id: 'full-attention',
          tabLabel: '1. Perhatian Penuh',
          title: '1. Berikan perhatian penuh',
          paragraphs: [
            'Ketika seseorang sedang berbicara, usahakan untuk tidak langsung mengalihkan perhatian ke ponsel atau aktivitas lainnya.'
          ],
          listTitle: 'Perhatikan:',
          listItems: [
            'Apa yang sedang disampaikan?',
            'Bagaimana konteks pembicaraannya?',
            'Bagian mana yang paling penting bagi orang tersebut?',
            'Apakah ada sesuatu yang belum jelas?'
          ],
          takeawayLabel: 'Prinsip Utama',
          takeawayText: 'Mendengarkan bukan hanya menunggu giliran untuk berbicara.'
        },
        {
          id: 'pause-solutions',
          tabLabel: '2. Tahan Solusi',
          title: '2. Jangan terburu-buru memberikan solusi',
          quoteLabel: 'Bayangkan temanmu berkata:',
          quoteText: '"Aku akhir-akhir ini merasa kewalahan dengan tugas kuliah."',
          comparison: {
            badLabel: 'Respons yang kurang tepat',
            badText: '"Ya sudah, kamu harus lebih pintar mengatur waktu."',
            goodLabel: 'Respons yang lebih baik',
            goodText:
              '"Kedengarannya kamu sedang menghadapi banyak hal sekaligus. Bagian mana yang paling membuatmu kewalahan?"',
            note: 'Respons kedua memberikan kesempatan kepada temanmu untuk menjelaskan situasinya lebih lanjut.'
          }
        },
        {
          id: 'show-understanding',
          tabLabel: '3. Tunjukkan Pemahaman',
          title: '3. Tunjukkan bahwa kamu memahami',
          listTitle: 'Kamu bisa menggunakan beberapa cara:',
          listItems: [
            'Mengajukan pertanyaan yang relevan.',
            'Mengulangi inti pembicaraan menggunakan kata-katamu sendiri.',
            'Mengakui perasaan yang disampaikan tanpa langsung menghakimi.',
            'Memberikan kesempatan kepada orang lain untuk menyelesaikan pembicaraannya.'
          ],
          quoteLabel: 'Contoh refleksi pemahaman:',
          quoteText:
            '"Jadi, kalau aku memahami ceritamu, kamu sebenarnya bukan hanya merasa lelah, tetapi juga merasa kurang mendapatkan dukungan. Benar begitu?"'
        },
        {
          id: 'habits-and-reminder',
          tabLabel: '4. Hindari Hambatan',
          title: '4. Hindari kebiasaan yang menghambat',
          listTitle: 'Beberapa kebiasaan yang perlu diperhatikan:',
          listItems: [
            'Memotong pembicaraan.',
            'Langsung menghakimi.',
            'Membandingkan masalah orang lain dengan pengalaman pribadi.',
            'Memberikan nasihat tanpa memahami kebutuhan orang tersebut.',
            'Menganggap sudah mengetahui maksud seseorang sebelum mereka selesai berbicara.'
          ],
          takeawayLabel: 'Hal yang perlu diingat',
          takeawayText:
            'Mendengarkan dengan baik tidak berarti kamu harus selalu setuju dengan orang lain. Kamu tetap boleh memiliki pendapat berbeda. Hal terpenting adalah memberikan ruang bagi orang lain untuk menyampaikan pikirannya.'
        },
        {
          id: 'quiz',
          tabLabel: 'Latihan Singkat',
          title: 'Latihan singkat',
          quiz: {
            scenario:
              'Seorang teman bercerita bahwa dirinya kecewa karena merasa tidak didengarkan oleh kelompoknya.',
            question: 'Respons mana yang lebih menunjukkan active listening?',
            options: [
              { letter: 'A', text: '"Kamu terlalu memikirkan hal kecil."' },
              {
                letter: 'B',
                text: '"Aku mengerti. Bisa ceritakan bagian mana yang membuatmu merasa tidak didengarkan?"'
              },
              { letter: 'C', text: '"Aku juga pernah mengalami hal yang lebih buruk."' }
            ],
            correctIndex: 1,
            explanation:
              'Jawaban: B. Respons tersebut menunjukkan perhatian, tidak menghakimi, dan memberikan ruang bagi teman untuk menjelaskan pengalamannya.'
          }
        },
        {
          id: 'conclusion',
          tabLabel: 'Kesimpulan',
          title: 'Kesimpulan & NARA Insight',
          conclusion: {
            text: 'Mendengarkan adalah bentuk perhatian. Sebelum memikirkan jawaban terbaik, berusahalah memahami pesan yang ingin disampaikan orang lain.',
            insight: 'Sometimes, the best response begins with listening.'
          }
        }
      ],
      en: [
        {
          id: 'intro',
          tabLabel: 'Overview',
          title: 'Why does listening matter?',
          paragraphs: [
            'In daily conversations, many people spend more time rehearsing what they want to say next than truly taking in what the other person is sharing.',
            'Yet listening is the bedrock of healthy relationships. Someone does not always need quick answers, fixes, or advice—sometimes they simply want to feel heard and understood.',
            'Active listening means offering your full attention to the speaker, grasping the meaning behind their words, and responding in a relevant, grounded way.'
          ]
        },
        {
          id: 'full-attention',
          tabLabel: '1. Full Attention',
          title: '1. Give your full attention',
          paragraphs: [
            'When someone is opening up to you, resist checking your phone or drifting into side tasks.'
          ],
          listTitle: 'Notice these cues:',
          listItems: [
            'What are they actually sharing right now?',
            'What is the surrounding context of the situation?',
            'Which part matters most to them?',
            'Is anything still unclear and worth gently clarifying?'
          ],
          takeawayLabel: 'Core Principle',
          takeawayText: 'Listening is not simply waiting for your turn to talk.'
        },
        {
          id: 'pause-solutions',
          tabLabel: '2. Pause Fixes',
          title: '2. Hold back from jumping straight to solutions',
          quoteLabel: 'Imagine a friend says:',
          quoteText: '"Lately I have been feeling completely overwhelmed with coursework."',
          comparison: {
            badLabel: 'Less helpful response',
            badText: '"Well, you just need to manage your time better."',
            goodLabel: 'Thoughtful response',
            goodText:
              '"It sounds like you are carrying a lot at once. Which part is weighing on you the most right now?"',
            note: 'The second response gives your friend room to unpack what is actually happening.'
          }
        },
        {
          id: 'show-understanding',
          tabLabel: '3. Show Care',
          title: '3. Show that you understand',
          listTitle: 'Practical ways to reflect understanding:',
          listItems: [
            'Ask relevant, gentle follow-up questions.',
            'Paraphrase the core point in your own words.',
            'Acknowledge the feelings expressed without judging.',
            'Allow the other person to finish their thoughts.'
          ],
          quoteLabel: 'Example reflection:',
          quoteText:
            '"So if I am hearing you right, you are not just physically tired—you also feel short on support. Is that close?"'
        },
        {
          id: 'habits-and-reminder',
          tabLabel: '4. Pitfalls',
          title: '4. Avoid habits that block listening',
          listTitle: 'Common habits to watch out for:',
          listItems: [
            'Interrupting mid-sentence.',
            'Judging or dismissing right away.',
            'Turning the focus back to your own experience.',
            'Giving unsolicited advice before understanding their need.',
            'Assuming you already know what they mean before they finish.'
          ],
          takeawayLabel: 'Keep in mind',
          takeawayText:
            'Listening well does not mean you have to agree with everything. You are still entitled to your own view—what matters is giving them space to speak.'
        },
        {
          id: 'quiz',
          tabLabel: 'Quick Check',
          title: 'Quick practice',
          quiz: {
            scenario:
              'A friend shares that they feel disappointed because their group rarely listens to their ideas.',
            question: 'Which reply shows active listening best?',
            options: [
              { letter: 'A', text: '"You are overthinking something small."' },
              {
                letter: 'B',
                text: '"I hear you. Can you tell me which moments made you feel unheard?"'
              },
              { letter: 'C', text: '"I have dealt with way worse groups before."' }
            ],
            correctIndex: 1,
            explanation:
              'Answer: B. This reply conveys care without judgment and invites your friend to explain what happened.'
          }
        },
        {
          id: 'conclusion',
          tabLabel: 'Takeaway',
          title: 'Conclusion & NARA Insight',
          conclusion: {
            text: 'Listening is a quiet form of care. Before crafting the smartest reply, focus on understanding what the other person is trying to tell you.',
            insight: 'Sometimes, the best response begins with listening.'
          }
        }
      ]
    }
  },
  {
    id: 'facts-feelings-assumptions',
    number: '02',
    category: 'Understanding',
    duration: { id: '5–6 menit', en: '5–6 min' },
    title: {
      id: 'Fakta, Perasaan, dan Asumsi',
      en: 'Facts, Feelings, and Assumptions'
    },
    shortDesc: {
      id: 'Belajar memisahkan kejadian yang bisa diverifikasi dari respons emosional dan dugaan pribadi agar lebih jernih.',
      en: 'Learn to separate verifiable events from emotional reactions and personal guesses for clearer communication.'
    },
    steps: {
      id: [
        {
          id: 'intro',
          tabLabel: 'Pembuka',
          title: 'Mengapa kita perlu membedakan ketiganya?',
          paragraphs: [
            'Dalam kehidupan sehari-hari, kita sering menghadapi situasi yang membuat kita langsung menarik kesimpulan.',
            'Seseorang tidak membalas pesan, teman terlihat lebih pendiam, atau rekan kelompok tidak memberikan tanggapan seperti biasanya.',
            'Tanpa disadari, kita bisa mencampurkan kejadian yang sebenarnya terjadi dengan perasaan dan dugaan pribadi.',
            'Memahami perbedaan antara fakta, perasaan, dan asumsi membantu kita berkomunikasi dengan lebih jernih.'
          ]
        },
        {
          id: 'three-pillars',
          tabLabel: '1–3. Tiga Unsur',
          title: 'Mengenal Fakta, Perasaan, dan Asumsi',
          breakdownTitle: 'Bedah definisi dan contoh masing-masing:',
          breakdownItems: [
            {
              label: '1. Apa itu fakta?',
              description:
                'Fakta adalah informasi atau kejadian yang dapat diamati atau diverifikasi.',
              example: '"Pesanku belum mendapatkan balasan sejak kemarin."',
              extraNote: 'Pernyataan tersebut menggambarkan sesuatu yang dapat diperiksa.'
            },
            {
              label: '2. Apa itu perasaan?',
              description:
                'Perasaan adalah respons emosional seseorang terhadap situasi yang dialaminya.',
              example: '"Aku merasa khawatir karena pesanku belum dibalas."',
              extraNote:
                'Kekhawatiran tersebut merupakan pengalaman emosional yang nyata bagi orang yang merasakannya. Perasaan tidak perlu dianggap salah hanya karena orang lain mungkin memiliki reaksi berbeda.'
            },
            {
              label: '3. Apa itu asumsi?',
              description:
                'Asumsi adalah dugaan atau interpretasi yang belum tentu sesuai dengan kenyataan.',
              example: '"Dia sengaja mengabaikanku."',
              extraNote:
                'Kita belum mengetahui alasan seseorang belum membalas pesan. Bisa jadi dia sedang sibuk, belum melihat pesan, atau memiliki alasan lain. Asumsi tidak selalu salah, tetapi sebaiknya tidak langsung dianggap sebagai fakta.'
            }
          ]
        },
        {
          id: 'compare-example',
          tabLabel: '4. Contoh Situasi',
          title: '4. Mari lihat perbedaannya',
          quoteLabel: 'Situasi:',
          quoteText: 'Temanmu tidak menyapamu ketika bertemu di kampus.',
          breakdownItems: [
            {
              label: 'Fakta',
              description: 'Temanmu melewati kamu tanpa menyapa.'
            },
            {
              label: 'Perasaan',
              description: 'Kamu merasa bingung atau kecewa.'
            },
            {
              label: 'Asumsi',
              description: 'Dia mungkin sedang marah kepadamu.'
            }
          ],
          takeawayLabel: 'Manfaat Memilah',
          takeawayText:
            'Dengan memisahkan ketiganya, kamu dapat menghindari kesimpulan yang terlalu cepat.'
        },
        {
          id: 'how-to-apply',
          tabLabel: '5. Penerapan',
          title: '5. Bagaimana menerapkannya?',
          listTitle: 'Ketika menghadapi situasi yang membingungkan:',
          ordered: true,
          listItems: [
            'Berhenti sejenak sebelum bereaksi.',
            'Identifikasi kejadian yang benar-benar kamu ketahui.',
            'Kenali perasaan yang muncul.',
            'Periksa dugaan yang sedang kamu pikirkan.',
            'Pertimbangkan kemungkinan penjelasan lainnya.',
            'Jika diperlukan, tanyakan langsung dengan cara yang baik.'
          ]
        },
        {
          id: 'quiz',
          tabLabel: 'Latihan Singkat',
          title: 'Latihan singkat',
          quiz: {
            scenario:
              'Kamu mengirim pesan kepada teman, tetapi belum mendapatkan balasan selama dua hari.',
            question: 'Manakah yang termasuk asumsi?',
            options: [
              { letter: 'A', text: 'Aku mengirim pesan dua hari lalu.' },
              { letter: 'B', text: 'Pesanku belum dibalas.' },
              { letter: 'C', text: 'Dia pasti sudah tidak ingin berteman denganku.' }
            ],
            correctIndex: 2,
            explanation:
              'Jawaban: C. Kita tidak memiliki cukup informasi untuk memastikan alasan seseorang belum membalas pesan.'
          }
        },
        {
          id: 'conclusion',
          tabLabel: 'Kesimpulan',
          title: 'Kesimpulan & NARA Insight',
          conclusion: {
            text: 'Tidak semua yang kita pikirkan merupakan fakta. Memahami perbedaan antara fakta, perasaan, dan asumsi membantu kita mengurangi kesalahpahaman serta mengambil keputusan komunikasi dengan lebih bijak.',
            insight: 'Understand what happened before deciding what it means.'
          }
        }
      ],
      en: [
        {
          id: 'intro',
          tabLabel: 'Overview',
          title: 'Why separate these three?',
          paragraphs: [
            'In everyday life, ambiguous moments easily tempt us to jump straight to conclusions.',
            'Someone leaves a message unread, a friend seems unusually quiet, or a teammate goes silent.',
            'Without noticing, we blend what literally occurred with our emotional reactions and private guesses.',
            'Separating facts, feelings, and assumptions brings much greater clarity before you respond.'
          ]
        },
        {
          id: 'three-pillars',
          tabLabel: '1–3. Three Parts',
          title: 'Understanding Facts, Feelings, and Assumptions',
          breakdownTitle: 'Definition and example of each element:',
          breakdownItems: [
            {
              label: '1. What is a fact?',
              description: 'Information or an event that can be directly observed or verified.',
              example: '"My message has not received a reply since yesterday."',
              extraNote: 'This describes an observable reality you can confirm.'
            },
            {
              label: '2. What is a feeling?',
              description: 'Your personal emotional response to what is happening.',
              example: '"I feel anxious because my message has not been answered."',
              extraNote:
                'Feelings are real internal experiences and are valid even if another person reacts differently.'
            },
            {
              label: '3. What is an assumption?',
              description: 'A guess or interpretation that may or may not match reality.',
              example: '"They are deliberately ignoring me."',
              extraNote:
                'They could be busy, overwhelmed, or simply have not seen it yet. Assumptions are not always wrong, just unverified.'
            }
          ]
        },
        {
          id: 'compare-example',
          tabLabel: '4. Side by Side',
          title: '4. See the difference in action',
          quoteLabel: 'Situation:',
          quoteText: 'Your friend walks past you on campus without saying hello.',
          breakdownItems: [
            { label: 'Fact', description: 'Your friend walked past without greeting you.' },
            { label: 'Feeling', description: 'You feel confused or disappointed.' },
            { label: 'Assumption', description: 'They must be upset with you.' }
          ],
          takeawayLabel: 'Why this helps',
          takeawayText: 'Distinguishing all three keeps you from reacting on a hasty story.'
        },
        {
          id: 'how-to-apply',
          tabLabel: '5. How to Apply',
          title: '5. Putting it into practice',
          listTitle: 'When a situation feels confusing:',
          ordered: true,
          listItems: [
            'Pause for a moment before reacting.',
            'Name only the observable events you actually know.',
            'Notice the emotion surfacing in you.',
            'Spot the story or assumption running in your head.',
            'Consider at least one or two alternative explanations.',
            'If needed, ask gently and directly.'
          ]
        },
        {
          id: 'quiz',
          tabLabel: 'Quick Check',
          title: 'Quick practice',
          quiz: {
            scenario:
              'You texted a friend two days ago and still have not heard back.',
            question: 'Which statement is an assumption?',
            options: [
              { letter: 'A', text: 'I sent the message two days ago.' },
              { letter: 'B', text: 'My message has not been answered yet.' },
              { letter: 'C', text: 'They definitely do not want to be friends anymore.' }
            ],
            correctIndex: 2,
            explanation:
              'Answer: C. You do not yet have enough information to know why they have not replied.'
          }
        },
        {
          id: 'conclusion',
          tabLabel: 'Takeaway',
          title: 'Conclusion & NARA Insight',
          conclusion: {
            text: 'Not every thought we have is a fact. Telling facts, feelings, and assumptions apart prevents unnecessary conflict and guides steadier replies.',
            insight: 'Understand what happened before deciding what it means.'
          }
        }
      ]
    }
  },
  {
    id: 'clear-kind-boundaries',
    number: '03',
    category: 'Healthy Communication',
    duration: { id: '5–6 menit', en: '5–6 min' },
    title: {
      id: 'Batasan yang Jelas dan Baik',
      en: 'Clear and Kind Boundaries'
    },
    shortDesc: {
      id: 'Menyampaikan kebutuhan dan kenyamanan lewat komunikasi jelas serta pendekatan I-Statement tanpa menyerang.',
      en: 'Expressing your limits and needs clearly using I-Statements without attacking the other person.'
    },
    steps: {
      id: [
        {
          id: 'intro',
          tabLabel: 'Pembuka',
          title: 'Apa itu batasan dalam komunikasi?',
          paragraphs: [
            'Setiap orang memiliki kebutuhan, waktu, energi, dan kenyamanan yang berbeda.',
            'Dalam hubungan pertemanan, keluarga, maupun lingkungan akademik, terkadang kita perlu menyampaikan sesuatu yang tidak dapat kita lakukan atau hal yang membuat kita merasa kurang nyaman. Inilah yang disebut batasan atau personal boundaries.',
            'Menetapkan batasan bukan berarti bersikap egois atau tidak peduli. Batasan membantu kita menjelaskan apa yang dapat kita terima dan bagaimana kita ingin diperlakukan.'
          ]
        },
        {
          id: 'know-needs',
          tabLabel: '1. Kenali Kebutuhan',
          title: '1. Kenali kebutuhanmu',
          paragraphs: [
            'Sebelum menyampaikan batasan, pahami terlebih dahulu apa yang sebenarnya kamu butuhkan.'
          ],
          listTitle: 'Contoh:',
          listItems: [
            'Membutuhkan waktu untuk beristirahat.',
            'Tidak nyaman ketika pembicaraan dilakukan dengan nada merendahkan.',
            'Tidak dapat selalu membalas pesan dengan cepat.',
            'Membutuhkan pembagian tugas yang lebih adil.'
          ],
          takeawayLabel: 'Kunci Kejelasan',
          takeawayText: 'Semakin jelas kebutuhanmu, semakin mudah kamu menyampaikannya.'
        },
        {
          id: 'clear-communication',
          tabLabel: '2. Bahasa Jelas',
          title: '2. Gunakan komunikasi yang jelas',
          comparison: {
            badLabel: 'Kurang konstruktif',
            badText: '"Kamu selalu menggangguku ketika aku sedang sibuk!"',
            goodLabel: 'Lebih konstruktif',
            goodText:
              '"Aku ingin membantu, tetapi sekarang sedang menyelesaikan tugas. Bisa kita bicarakan nanti setelah aku selesai?"',
            note: 'Contoh kedua menyampaikan kondisi, kebutuhan, dan alternatif tanpa menyerang orang lain.'
          }
        },
        {
          id: 'i-statement',
          tabLabel: '3. I-Statement',
          title: '3. Gunakan pendekatan I-Statement',
          paragraphs: [
            'I-Statement adalah cara menyampaikan perasaan dan kebutuhan dengan berfokus pada pengalaman diri sendiri.'
          ],
          breakdownTitle: 'Struktur sederhana:',
          breakdownItems: [
            { label: 'Situasi', description: 'Apa yang terjadi?' },
            { label: 'Perasaan', description: 'Apa yang kamu rasakan?' },
            { label: 'Kebutuhan', description: 'Apa yang kamu butuhkan?' },
            { label: 'Permintaan', description: 'Apa yang kamu harapkan?' }
          ],
          quoteLabel: 'Contoh I-Statement:',
          quoteText:
            '"Ketika pembagian tugas berubah mendadak, aku merasa kesulitan mengatur waktu. Aku berharap kita bisa membicarakan perubahan tugas bersama sebelum menentukan keputusan."',
          takeawayLabel: 'Dampaknya',
          takeawayText: 'Pendekatan ini dapat membantu mengurangi kesan menyalahkan.'
        },
        {
          id: 'respect-boundaries',
          tabLabel: '4–5. Menjaga Batasan',
          title: '4. Tetap hargai batasan orang lain',
          paragraphs: [
            'Komunikasi yang sehat berjalan dua arah. Kita boleh menyampaikan batasan, tetapi orang lain juga memiliki hak untuk menyampaikan batasannya.',
            'Jika seseorang mengatakan belum siap membicarakan suatu masalah, berikan ruang yang wajar. Jangan memaksakan percakapan.'
          ],
          secondarySection: {
            title: '5. Ketika batasan tidak dihargai',
            listTitle: 'Jika seseorang terus mengabaikan batasan yang sudah disampaikan:',
            listItems: [
              'Sampaikan kembali batasan secara jelas.',
              'Jelaskan konsekuensi yang dapat kamu lakukan untuk menjaga kenyamananmu.',
              'Cari dukungan dari orang yang dapat dipercaya jika situasinya sulit.',
              'Ingat bahwa kamu tidak harus menyelesaikan semua konflik sendirian.'
            ]
          }
        },
        {
          id: 'quiz',
          tabLabel: 'Latihan Singkat',
          title: 'Latihan singkat',
          quiz: {
            scenario:
              'Temanmu meminta bantuan mengerjakan tugas, tetapi kamu sedang memiliki banyak pekerjaan.',
            question: 'Respons mana yang lebih konstruktif?',
            options: [
              { letter: 'A', text: '"Jangan selalu mengandalkan aku!"' },
              {
                letter: 'B',
                text: '"Aku belum bisa membantu sekarang karena sedang menyelesaikan tugasku. Mungkin kita bisa membahasnya besok."'
              },
              { letter: 'C', text: 'Tidak membalas pesan sama sekali tanpa penjelasan.' }
            ],
            correctIndex: 1,
            explanation:
              'Jawaban: B. Respons tersebut menyampaikan batasan dengan jelas sekaligus tetap menghargai kebutuhan orang lain.'
          }
        },
        {
          id: 'conclusion',
          tabLabel: 'Kesimpulan',
          title: 'Kesimpulan & NARA Insight',
          conclusion: {
            text: 'Batasan yang sehat bukan tentang menjauhkan diri dari orang lain, melainkan membangun hubungan yang saling menghargai.',
            insight: 'Clear boundaries create healthier connections.'
          }
        }
      ],
      en: [
        {
          id: 'intro',
          tabLabel: 'Overview',
          title: 'What are boundaries in communication?',
          paragraphs: [
            'Everyone has different limits around time, energy, emotional capacity, and comfort.',
            'In friendships, family, and academic life, we sometimes need to share what we cannot take on or what feels uncomfortable—these are personal boundaries.',
            'Setting boundaries is not selfish or uncaring. It helps people understand what works for you and how to treat each other with mutual respect.'
          ]
        },
        {
          id: 'know-needs',
          tabLabel: '1. Know Needs',
          title: '1. Identify what you actually need',
          paragraphs: [
            'Before stating a boundary aloud, get clear with yourself on what you need.'
          ],
          listTitle: 'Examples:',
          listItems: [
            'Needing quiet time to rest and recharge.',
            'Feeling uncomfortable when someone speaks dismissively.',
            'Not always being able to reply immediately.',
            'Needing a fairer division of shared responsibilities.'
          ],
          takeawayLabel: 'Clarity First',
          takeawayText: 'The clearer your need is to you, the calmer it is to express.'
        },
        {
          id: 'clear-communication',
          tabLabel: '2. Clear Wording',
          title: '2. Communicate clearly without attacking',
          comparison: {
            badLabel: 'Less constructive',
            badText: '"You always bother me whenever I am busy!"',
            goodLabel: 'More constructive',
            goodText:
              '"I would like to help, though I am finishing an assignment right now. Can we talk once I wrap up?"',
            note: 'The second reply shares your situation, limit, and an alternative cleanly.'
          }
        },
        {
          id: 'i-statement',
          tabLabel: '3. I-Statement',
          title: '3. Use the I-Statement approach',
          paragraphs: [
            'An I-Statement expresses your feelings and needs by focusing on your own experience rather than blaming.'
          ],
          breakdownTitle: 'Simple 4-part structure:',
          breakdownItems: [
            { label: 'Situation', description: 'What happened?' },
            { label: 'Feeling', description: 'What are you experiencing?' },
            { label: 'Need', description: 'What do you need?' },
            { label: 'Request', description: 'What are you asking for?' }
          ],
          quoteLabel: 'Example I-Statement:',
          quoteText:
            '"When task splits change at the last minute, I struggle to manage my schedule. I hope we can discuss changes together before locking them in."',
          takeawayLabel: 'Why it works',
          takeawayText: 'This framing lowers defensiveness and invites collaboration.'
        },
        {
          id: 'respect-boundaries',
          tabLabel: '4–5. Mutual Respect',
          title: '4. Respect other people’s boundaries too',
          paragraphs: [
            'Healthy communication works both ways. Just as you express your boundaries, others also have the right to express theirs.',
            'If someone says they are not ready to discuss an issue yet, give them fair space instead of pushing the conversation.'
          ],
          secondarySection: {
            title: '5. When a boundary is ignored',
            listTitle: 'If someone repeatedly crosses a stated boundary:',
            listItems: [
              'Restate the boundary calmly and clearly.',
              'Explain the step you will take to protect your well-being.',
              'Lean on someone you trust if the situation becomes difficult.',
              'Remember you do not have to carry every conflict alone.'
            ]
          }
        },
        {
          id: 'quiz',
          tabLabel: 'Quick Check',
          title: 'Quick practice',
          quiz: {
            scenario:
              'A friend asks for help with their assignment while your own workload is already full.',
            question: 'Which response is more constructive?',
            options: [
              { letter: 'A', text: '"Stop relying on me all the time!"' },
              {
                letter: 'B',
                text: '"I cannot help right now because I am finishing my own tasks. Could we look at it tomorrow?"'
              },
              { letter: 'C', text: 'Leave the message completely unanswered without explanation.' }
            ],
            correctIndex: 1,
            explanation:
              'Answer: B. It states your limit clearly while still honoring the other person.'
          }
        },
        {
          id: 'conclusion',
          tabLabel: 'Takeaway',
          title: 'Conclusion & NARA Insight',
          conclusion: {
            text: 'Healthy boundaries are not about shutting people out—they build relationships rooted in mutual respect.',
            insight: 'Clear boundaries create healthier connections.'
          }
        }
      ]
    }
  },
  {
    id: 'digital-communication',
    number: '04',
    category: 'Digital',
    duration: { id: '5–6 menit', en: '5–6 min' },
    title: {
      id: 'Komunikasi Digital dengan Bijak',
      en: 'Communicating Online Thoughtfully'
    },
    shortDesc: {
      id: 'Memperhatikan nada tulisan, konteks percakapan teks, privasi, dan waktu tepat untuk beralih ke obrolan langsung.',
      en: 'Reading written tone carefully, checking context, protecting privacy, and knowing when to move off text.'
    },
    steps: {
      id: [
        {
          id: 'intro',
          tabLabel: 'Pembuka',
          title: 'Mengapa komunikasi digital membutuhkan perhatian?',
          paragraphs: [
            'Pesan digital telah menjadi bagian penting dalam kehidupan sehari-hari. Kita berkomunikasi melalui WhatsApp, media sosial, email, forum, dan berbagai platform lainnya.',
            'Namun, komunikasi digital memiliki tantangan tersendiri. Dalam percakapan tatap muka, kita dapat memperhatikan ekspresi, intonasi, dan bahasa tubuh. Sementara itu, pesan teks sering kali hanya terdiri dari kata-kata dan tanda baca.',
            'Akibatnya, pesan yang sebenarnya biasa saja dapat disalahartikan.'
          ]
        },
        {
          id: 'written-tone',
          tabLabel: '1. Nada Tulisan',
          title: '1. Perhatikan nada tulisan',
          comparison: {
            badLabel: 'Contoh singkat',
            badText: '"Ya."',
            goodLabel: 'Contoh bernuansa lebih hangat',
            goodText: '"Ya, boleh!"',
            note: 'Keduanya memiliki makna dasar yang serupa, tetapi dapat memberikan kesan berbeda tergantung hubungan, konteks, dan kebiasaan komunikasi.'
          },
          paragraphs: [
            'Sebelum mengirim pesan, pertimbangkan bagaimana tulisanmu mungkin dipahami oleh penerima.'
          ],
          takeawayLabel: 'Catatan Penting',
          takeawayText:
            'Ingat bahwa kita tidak bisa memastikan emosi seseorang hanya berdasarkan tanda baca atau panjang pesannya.'
        },
        {
          id: 'context-first',
          tabLabel: '2. Pahami Konteks',
          title: '2. Pahami konteks sebelum merespons',
          paragraphs: [
            'Jangan langsung bereaksi terhadap satu potongan pesan tanpa memahami keseluruhan percakapan.'
          ],
          listTitle: 'Pertimbangkan:',
          listItems: [
            'Apa yang sedang dibicarakan sebelumnya?',
            'Apakah ada informasi yang belum diketahui?',
            'Apakah pesan tersebut mungkin memiliki lebih dari satu makna?',
            'Apakah lebih baik meminta klarifikasi?'
          ],
          quoteLabel: 'Contoh saat seseorang membalas "Terserah."',
          quoteText:
            '"Aku ingin memastikan, kamu memang tidak keberatan dengan pilihan itu atau ada hal lain yang ingin kamu sampaikan?"'
        },
        {
          id: 'think-before-send',
          tabLabel: '3. Cek 3 Hal',
          title: '3. Pikirkan sebelum mengirim',
          breakdownTitle: 'Sebelum mengirim pesan, periksa tiga hal:',
          breakdownItems: [
            { label: 'Clarity', description: 'Apakah pesanmu mudah dipahami?' },
            { label: 'Tone', description: 'Apakah cara penyampaiannya sesuai dengan konteks?' },
            {
              label: 'Purpose',
              description: 'Apakah pesan tersebut benar-benar menyampaikan tujuanmu?'
            }
          ],
          takeawayLabel: 'Tips Saat Konflik',
          takeawayText:
            'Jika pesan berkaitan dengan konflik, ada baiknya membaca ulang sebelum mengirimkannya.'
        },
        {
          id: 'privacy-and-media',
          tabLabel: '4–5. Privasi & Media',
          title: '4. Hargai privasi dan keamanan digital',
          listTitle: 'Beberapa prinsip penting:',
          listItems: [
            'Jangan menyebarkan tangkapan layar percakapan pribadi tanpa izin.',
            'Jangan membagikan informasi pribadi orang lain sembarangan.',
            'Hindari meneruskan informasi yang belum diperiksa kebenarannya.',
            'Gunakan bahasa yang menghargai orang lain.',
            'Pikirkan dampak sebelum mengunggah komentar atau konten.'
          ],
          secondarySection: {
            title: '5. Ketahui kapan harus berpindah media komunikasi',
            paragraphs: [
              'Tidak semua masalah cocok diselesaikan melalui pesan teks. Jika pembicaraan semakin rumit atau terjadi kesalahpahaman berulang, kamu dapat mengusulkan percakapan melalui telepon atau secara langsung apabila situasinya memungkinkan dan aman.'
            ],
            quoteLabel: 'Contoh ajakan beralih media:',
            quoteText:
              '"Sepertinya pembicaraan kita cukup sulit dipahami lewat chat. Bagaimana kalau kita membicarakannya langsung agar tidak salah mengerti?"'
          }
        },
        {
          id: 'quiz',
          tabLabel: 'Latihan Singkat',
          title: 'Latihan singkat',
          quiz: {
            scenario: 'Kamu menerima pesan singkat dari seorang teman: "Ok."',
            question: 'Apa respons paling bijak?',
            options: [
              { letter: 'A', text: 'Langsung menganggap temanmu sedang marah.' },
              {
                letter: 'B',
                text: 'Membalas dengan kata-kata kasar karena merasa diabaikan.'
              },
              {
                letter: 'C',
                text: 'Mempertimbangkan konteks percakapan dan meminta klarifikasi jika memang diperlukan.'
              }
            ],
            correctIndex: 2,
            explanation:
              'Jawaban: C. Pesan singkat tidak selalu menunjukkan emosi tertentu. Konteks tetap penting dalam memahami komunikasi digital.'
          }
        },
        {
          id: 'conclusion',
          tabLabel: 'Kesimpulan',
          title: 'Kesimpulan & NARA Insight',
          conclusion: {
            text: 'Komunikasi digital yang baik tidak hanya bergantung pada apa yang kita tulis, tetapi juga pada bagaimana kita mempertimbangkan konteks, privasi, dan dampak pesan terhadap orang lain.',
            insight: 'Think before you type. Communicate with intention.'
          }
        }
      ],
      en: [
        {
          id: 'intro',
          tabLabel: 'Overview',
          title: 'Why digital communication needs extra care',
          paragraphs: [
            'Digital messages sit at the heart of everyday life across chat apps, social feeds, email, and forums.',
            'Unlike face-to-face conversations where facial expression, voice tone, and body language guide meaning, text relies purely on words and punctuation.',
            'As a result, ordinary messages can easily be misread.'
          ]
        },
        {
          id: 'written-tone',
          tabLabel: '1. Written Tone',
          title: '1. Pay attention to written tone',
          comparison: {
            badLabel: 'Terse phrasing',
            badText: '"Yes."',
            goodLabel: 'Warmer phrasing',
            goodText: '"Yes, sounds good!"',
            note: 'Both share the same literal meaning yet leave noticeably different impressions depending on context and habits.'
          },
          paragraphs: [
            'Before hitting send, pause to consider how your words might land on the reader.'
          ],
          takeawayLabel: 'Important Reminder',
          takeawayText:
            'Never assume someone’s mood solely from punctuation or message length.'
        },
        {
          id: 'context-first',
          tabLabel: '2. Context',
          title: '2. Check the context before reacting',
          paragraphs: [
            'Avoid reacting abruptly to a single isolated text without looking at the wider thread.'
          ],
          listTitle: 'Ask yourself:',
          listItems: [
            'What were we discussing right before this?',
            'Is there missing context I do not know yet?',
            'Could this message carry more than one meaning?',
            'Would a calm clarification help here?'
          ],
          quoteLabel: 'Example when someone replies "Whatever."',
          quoteText:
            '"Just checking in—are you genuinely fine with this option, or is there something else on your mind?"'
        },
        {
          id: 'think-before-send',
          tabLabel: '3. 3-Check Rule',
          title: '3. Think before you send',
          breakdownTitle: 'Review these three checks before sending:',
          breakdownItems: [
            { label: 'Clarity', description: 'Is your message easy to understand?' },
            { label: 'Tone', description: 'Does the delivery fit the relationship and context?' },
            { label: 'Purpose', description: 'Does it actually serve what you hope to convey?' }
          ],
          takeawayLabel: 'During Conflict',
          takeawayText: 'If tension is high, re-read your draft once before sending.'
        },
        {
          id: 'privacy-and-media',
          tabLabel: '4–5. Privacy & Medium',
          title: '4. Respect digital privacy and safety',
          listTitle: 'Key principles:',
          listItems: [
            'Never share screenshots of private chats without permission.',
            'Do not disclose someone else’s personal details casually.',
            'Avoid forwarding unverified information.',
            'Keep your wording respectful.',
            'Consider the impact before posting comments or replies.'
          ],
          secondarySection: {
            title: '5. Know when to switch communication channels',
            paragraphs: [
              'Not every misunderstanding belongs in text. When a thread turns tangled or keeps miscommunicating, suggest a call or in-person chat when safe and possible.'
            ],
            quoteLabel: 'Example suggestion:',
            quoteText:
              '"I feel like this is getting hard to unpack over text. Would you be open to talking briefly in person so we do not misread each other?"'
          }
        },
        {
          id: 'quiz',
          tabLabel: 'Quick Check',
          title: 'Quick practice',
          quiz: {
            scenario: 'A friend sends you a short reply: "Ok."',
            question: 'What is the wisest response?',
            options: [
              { letter: 'A', text: 'Assume right away that they are angry with you.' },
              { letter: 'B', text: 'Snap back sharply because you feel brushed off.' },
              {
                letter: 'C',
                text: 'Consider the wider conversation context and ask gently if clarification is needed.'
              }
            ],
            correctIndex: 2,
            explanation:
              'Answer: C. Short messages do not automatically carry negative emotion—context comes first.'
          }
        },
        {
          id: 'conclusion',
          tabLabel: 'Takeaway',
          title: 'Conclusion & NARA Insight',
          conclusion: {
            text: 'Thoughtful digital communication depends not just on what we write, but on respecting context, privacy, and how our words affect others.',
            insight: 'Think before you type. Communicate with intention.'
          }
        }
      ]
    }
  }
];
