export type Lang = 'en' | 'id';

export type ScenarioCategory =
  | 'Friendship'
  | 'Work'
  | 'Group'
  | 'Opinion'
  | 'Support';

export type ReplyToneKind = 'balanced' | 'caution' | 'avoidant';

export interface ScenarioChoice {
  id: string;
  styleLabel: Record<Lang, string>;
  toneKind: ReplyToneKind;
  replyText: Record<Lang, string>;
  partnerReaction: Record<Lang, string>;
  analysis: Record<Lang, string>;
  whatWorked: Record<Lang, string>;
  watchOut: Record<Lang, string>;
  alternatives: Array<{
    label: Record<Lang, string>;
    text: Record<Lang, string>;
  }>;
}

export interface ScenarioRound {
  promptLabel: Record<Lang, string>;
  choices: ScenarioChoice[];
}

export interface ScenarioItem {
  id: string;
  category: ScenarioCategory;
  categoryLabel: Record<Lang, string>;
  time: Record<Lang, string>;
  title: Record<Lang, string>;
  desc: Record<Lang, string>;
  partnerName: string;
  partnerRole: Record<Lang, string>;
  contextSummary: Record<Lang, string>;
  openingMessage: Record<Lang, string>;
  rounds: [ScenarioRound, ScenarioRound];
  takeaway: Record<Lang, string>;
}

export const scenarioData: ScenarioItem[] = [
  {
    id: 'busy-friend',
    category: 'Friendship',
    categoryLabel: { en: 'Friendship', id: 'Pertemanan' },
    time: { en: '5 min', id: '5 mnt' },
    title: {
      en: 'A friend asks for help while you are overwhelmed',
      id: 'Teman meminta bantuan saat kamu sedang sibuk'
    },
    desc: {
      en: 'Set an honest boundary without sounding cold or abandoning them.',
      id: 'Tetapkan batasan yang jujur tanpa terdengar dingin atau mengabaikan teman.'
    },
    partnerName: 'Raka',
    partnerRole: { en: 'Close Friend', id: 'Teman Dekat' },
    contextSummary: {
      en: 'You have two tight deadlines tonight and feel stretched thin. Raka texts asking for last-minute help reviewing his slides.',
      id: 'Kamu punya dua tenggat waktu malam ini dan energi sedang tipis. Raka mengirim chat meminta bantuan mendadak meninjau presentasinya.'
    },
    openingMessage: {
      en: 'Hey, sorry to bother you—my presentation got moved up to tomorrow morning. Can we hop on a call for an hour tonight so you can help me fix my slides?',
      id: 'Eh maaf ganggu, presentasiku dimajuin jadi besok pagi. Bisa telepon sejam malam ini nggak buat bantuin rapihin slide-ku?'
    },
    rounds: [
      {
        promptLabel: {
          en: 'Round 1 · Choose how to respond to Raka’s request',
          id: 'Ronde 1 · Pilih cara merespons permintaan Raka'
        },
        choices: [
          {
            id: 'busy-1-empathy',
            styleLabel: { en: 'Warm & Honest Boundary', id: 'Hangat & Batasan Jelas' },
            toneKind: 'balanced',
            replyText: {
              en: 'Ah, I hear how stressful that last-minute change is! I am buried under two deadlines tonight so I cannot do a 1-hour call, but I can take a quick 10-minute look at your outline around 9 PM if that helps.',
              id: 'Waduh, pasti panik banget jadwalnya dimajuin. Malam ini aku lagi kejar dua deadline jadi belum bisa telepon sejam, tapi sekitar jam 9 aku bisa cek cepat garis besarnya 10 menit kalau itu membantu.'
            },
            partnerReaction: {
              en: 'Oh no worries at all, I did not realize you had deadlines too! Honestly even a 10-minute look at the structure around 9 PM would save me. Thank you!',
              id: 'Oh aman kok, aku nggak tahu kamu juga lagi kejar deadline! Jujur dicek strukturnya 10 menit jam 9 aja udah ngebantu banget. Makasih ya!'
            },
            analysis: {
              en: 'You acknowledged Raka’s stress first, explained your limit without guilt-tripping, and offered a realistic alternative you actually have energy for.',
              id: 'Kamu mengakui situasi mendesak Raka terlebih dahulu, menjelaskan batasanmu tanpa menyalahkan, lalu menawarkan bantuan realistis sesuai kapasitasmu.'
            },
            whatWorked: {
              en: 'Clear "yes/no" scope prevents silent resentment later.',
              id: 'Batasan waktu yang spesifik mencegah rasa terbebani di kemudian hari.'
            },
            watchOut: {
              en: 'Only offer the 10 minutes if you truly have it—saying a kind full "no" is also valid.',
              id: 'Tawarkan 10 menit hanya jika kamu benar-benar sanggup; menolak penuh dengan hangat juga sah.'
            },
            alternatives: [
              {
                label: { en: 'Kind full boundary', id: 'Menolak penuh dengan hangat' },
                text: {
                  en: 'That sounds really intense with the schedule change! Tonight I have to focus on my own deadlines, so I cannot help review them, though I am rooting for you tomorrow.',
                  id: 'Pasti mendadak banget ya perubahannya! Malam ini aku harus fokus ke deadline-ku sendiri jadi belum bisa bantu review, tapi semangat buat besok ya.'
                }
              },
              {
                label: { en: 'Async alternative', id: 'Alternatif lewat catatan singkat' },
                text: {
                  en: 'I cannot hop on a call tonight because of my deadlines, but send the link and tell me the 1 section you feel least sure about—I can drop quick comments later.',
                  id: 'Malam ini aku nggak bisa telepon karena lagi kejar deadline, tapi kirim link-nya aja dan kasih tahu 1 bagian yang paling bikin ragu—nanti aku kasih catatan singkat.'
                }
              }
            ]
          },
          {
            id: 'busy-1-blunt',
            styleLabel: { en: 'Short & Blunt', id: 'Singkat & Terlalu Kaku' },
            toneKind: 'caution',
            replyText: {
              en: 'No, I am busy tonight. Ask someone else.',
              id: 'Nggak bisa, aku sibuk malam ini. Tanya yang lain aja.'
            },
            partnerReaction: {
              en: 'Okay, got it. Sorry for asking.',
              id: 'Oke, paham. Maaf udah ganggu.'
            },
            analysis: {
              en: 'Your boundary is clear, which protects your time, but the abrupt phrasing leaves Raka feeling brushed off rather than supported.',
              id: 'Batasanmu memang jelas untuk melindungi waktumu, tetapi nada yang terlalu singkat membuat Raka merasa ditolak mentah-mentah.'
            },
            whatWorked: {
              en: 'Direct and unambiguous—there is no confusion about availability.',
              id: 'Tegas dan tidak menimbulkan kebingungan soal ketersediaan waktumu.'
            },
            watchOut: {
              en: 'Adding one sentence of warmth keeps the friendship intact when saying no.',
              id: 'Menambahkan satu kalimat empati membantu menjaga hubungan tetap nyaman saat menolak.'
            },
            alternatives: [
              {
                label: { en: 'Direct but warm', id: 'Tegas tapi tetap hangat' },
                text: {
                  en: 'I really wish I could, Raka, but I am swamped with deadlines tonight. Hope someone else in the group is free to jump in!',
                  id: 'Pengen bantu banget Rak, tapi malam ini aku lagi penuh deadline. Semoga ada teman lain yang lagi luang buat bantu ya!'
                }
              }
            ]
          },
          {
            id: 'busy-1-over',
            styleLabel: { en: 'Over-Accommodating', id: 'Memaksakan Diri' },
            toneKind: 'avoidant',
            replyText: {
              en: 'Sure, I have two huge deadlines tonight, but I guess I can stay up late and do the call with you.',
              id: 'Ya udah deh, padahal aku juga ada dua deadline malam ini, tapi nggak apa-apa aku begadang aja temenin telepon.'
            },
            partnerReaction: {
              en: 'Oh thanks... wait, are you sure? Now I feel bad if you have deadlines too.',
              id: 'Oh makasih... eh kamu yakin? Jadi nggak enak kalau kamu juga lagi ada deadline.'
            },
            analysis: {
              en: 'Saying yes while emphasizing your sacrifice can make the other person feel guilty and leaves you exhausted.',
              id: 'Mengiyakan sambil menekankan pengorbananmu sering membuat lawan bicara merasa bersalah dan membuatmu kelelahan sendiri.'
            },
            whatWorked: {
              en: 'Shows willingness to care for a friend.',
              id: 'Menunjukkan niat baik untuk peduli pada teman.'
            },
            watchOut: {
              en: 'Honest limits build healthier trust than reluctant "yes" answers.',
              id: 'Batasan yang jujur membangun kepercayaan lebih sehat daripada jawaban "iya" yang terpaksa.'
            },
            alternatives: [
              {
                label: { en: 'Honest capacity check', id: 'Jujur soal kapasitas diri' },
                text: {
                  en: 'I care and want your presentation to go well, AND I need to protect my sleep before my deadlines. Can we look at just your main slide for 10 minutes?',
                  id: 'Aku pengen presentasimu lancar, dan di saat yang sama aku perlu jaga waktu buat deadline-ku. Gimana kalau kita bahas slide utamanya aja 10 menit?'
                }
              }
            ]
          }
        ]
      },
      {
        promptLabel: {
          en: 'Round 2 · Raka replies. How do you wrap up clearly?',
          id: 'Ronde 2 · Raka membalas. Bagaimana menutup percakapan dengan jelas?'
        },
        choices: [
          {
            id: 'busy-2-clear',
            styleLabel: { en: 'Clear Follow-Through', id: 'Kesepakatan Jelas' },
            toneKind: 'balanced',
            replyText: {
              en: 'Glad that helps! Send your top 2 questions before 9 PM so we can keep it focused, and good luck finishing the rest!',
              id: 'Syukurlah kalau membantu! Kirim 2 pertanyaan utamamu sebelum jam 9 ya biar fokus, semangat nyelesain sisanya!'
            },
            partnerReaction: {
              en: 'Will do! Sending my two questions right now. Thanks again!',
              id: 'Siap! Aku kirim dua pertanyaannya sekarang. Makasih banyak lagi ya!'
            },
            analysis: {
              en: 'Setting a clear agenda ("top 2 questions") keeps your 10-minute boundary realistic and calm.',
              id: 'Menentukan fokus yang jelas ("2 pertanyaan utama") menjaga batasan waktu 10 menit tetap realistis dan tenang.'
            },
            whatWorked: {
              en: 'Specific expectations prevent the quick check-in from turning into a 1-hour call.',
              id: 'Ekspektasi yang spesifik mencegah obrolan singkat melebar jadi telepon satu jam.'
            },
            watchOut: {
              en: 'Stick gently to your promised end time when 9:10 PM arrives.',
              id: 'Tetap jaga waktu selesai yang disepakati dengan sopan.'
            },
            alternatives: [
              {
                label: { en: 'Short confirmation', id: 'Konfirmasi singkat' },
                text: {
                  en: 'Sounds good—drop the slides here and I will message you right at 9 PM.',
                  id: 'Sip, kirim aja slide-nya di sini ya, nanti jam 9 aku kabari.'
                }
              }
            ]
          },
          {
            id: 'busy-2-vague',
            styleLabel: { en: 'Vague Follow-Up', id: 'Kesepakatan Mengambang' },
            toneKind: 'avoidant',
            replyText: {
              en: 'Yeah anytime, just text me whenever you want tonight.',
              id: 'Iya santai, chat aja kapan pun kamu butuh malam ini.'
            },
            partnerReaction: {
              en: 'Okay cool, I might ping you a few times while editing!',
              id: 'Oke sip, nanti aku mungkin chat beberapa kali ya sambil ngedit!'
            },
            analysis: {
              en: 'Leaving the time open ("whenever you want") blurs the boundary you just set and invites interruptions.',
              id: 'Membuka waktu tanpa batas membuat batasan yang baru saja kamu buat menjadi kabur.'
            },
            whatWorked: {
              en: 'Friendly and welcoming.',
              id: 'Terdengar ramah dan terbuka.'
            },
            watchOut: {
              en: 'Specify a window so both of you know when you are offline.',
              id: 'Tentukan jam yang jelas agar kalian berdua tahu kapan kamu harus kembali fokus.'
            },
            alternatives: [
              {
                label: { en: 'Time-boxed window', id: 'Batas waktu spesifik' },
                text: {
                  en: 'Let us keep it strictly 9:00–9:15 PM so I can get back to my work right after.',
                  id: 'Kita batasi jam 21.00–21.15 ya supaya setelahnya aku bisa langsung lanjut kerjain tugasku.'
                }
              }
            ]
          }
        ]
      }
    ],
    takeaway: {
      en: 'A kind boundary pairs empathy for the other person’s situation with honesty about your real capacity.',
      id: 'Batasan yang sehat memadukan empati terhadap situasi orang lain dengan kejujuran soal kapasitas dirimu.'
    }
  },
  {
    id: 'work-criticism',
    category: 'Work',
    categoryLabel: { en: 'Work & Critique', id: 'Kritik & Pekerjaan' },
    time: { en: '6 min', id: '6 mnt' },
    title: {
      en: 'Someone criticizes your work',
      id: 'Seseorang memberikan kritik terhadap pekerjaanmu'
    },
    desc: {
      en: 'Respond calmly to harsh feedback, gather useful context, and keep dignity.',
      id: 'Merespons masukan yang terasa keras dengan tenang sambil mencari kejelasan.'
    },
    partnerName: 'Nadia',
    partnerRole: { en: 'Project Reviewer', id: 'Reviewer Proyek' },
    contextSummary: {
      en: 'You spent days preparing a report draft. Nadia leaves a blunt comment saying it feels rushed and misses the point.',
      id: 'Kamu sudah berhari-hari menyusun draf laporan. Nadia memberi komentar singkat bahwa hasilnya terasa terburu-buru dan kurang tepat sasaran.'
    },
    openingMessage: {
      en: 'I read your draft. Honestly it feels rushed and does not really answer what the client asked for.',
      id: 'Aku sudah baca drafmu. Jujur ini terasa terburu-buru dan belum menjawab apa yang diminta klien.'
    },
    rounds: [
      {
        promptLabel: {
          en: 'Round 1 · You feel stung. How do you respond first?',
          id: 'Ronde 1 · Komentarnya terasa menyengat. Bagaimana kamu merespons?'
        },
        choices: [
          {
            id: 'crit-1-curious',
            styleLabel: { en: 'Grounded & Curious', id: 'Tenang & Menggali Detail' },
            toneKind: 'balanced',
            replyText: {
              en: 'Thanks for reading it closely, Nadia. I want to make sure it hits the client’s goal—which part felt furthest off, so I know where to focus the revision?',
              id: 'Makasih sudah baca dengan teliti, Nadia. Aku ingin hasilnya tepat sesuai kebutuhan klien—bagian mana yang menurutmu paling meleset supaya aku tahu fokus revisinya?'
            },
            partnerReaction: {
              en: 'Mostly section 2—the budget summary was solid, but the timeline needs to tie directly to their Q3 launch.',
              id: 'Utamanya di bagian 2—ringkasan biayanya sudah bagus, cuma timeline-nya perlu dikaitkan langsung ke peluncuran Q3 mereka.'
            },
            analysis: {
              en: 'Asking for specific examples turns vague criticism into actionable information without getting defensive or shrinking yourself.',
              id: 'Menanyakan bagian yang spesifik mengubah kritik umum menjadi informasi yang bisa ditindaklanjuti tanpa bersikap defensif.'
            },
            whatWorked: {
              en: 'Invites collaboration and clarifies what actually needs fixing.',
              id: 'Mengajak kolaborasi dan langsung memperjelas bagian mana yang sebenarnya perlu diperbaiki.'
            },
            watchOut: {
              en: 'Notice Nadia had positive feedback too once asked specifically—vague feedback often sounds harsher than intended.',
              id: 'Saat ditanya spesifik, ternyata bagian lain dianggap sudah baik.'
            },
            alternatives: [
              {
                label: { en: 'Pause before replying', id: 'Minta waktu sebentar' },
                text: {
                  en: 'Thanks for flagging this. Let me review the client brief alongside your note and ask you a couple of specific questions this afternoon.',
                  id: 'Makasih masukannya. Aku cek ulang brief klien bersama catatanmu dulu ya, nanti siang aku tanya beberapa poin spesifik.'
                }
              }
            ]
          },
          {
            id: 'crit-1-defensive',
            styleLabel: { en: 'Defensive Reaction', id: 'Reaksi Defensif' },
            toneKind: 'caution',
            replyText: {
              en: 'It was not rushed—I spent 12 hours on this! Maybe you did not read section 3 carefully.',
              id: 'Ini nggak terburu-buru kok—aku ngerjainnya 12 jam! Mungkin kamu aja yang belum baca bagian 3 dengan teliti.'
            },
            partnerReaction: {
              en: 'I did read it, and effort does not mean it matches the brief. Let us stick to what the client needs.',
              id: 'Aku sudah baca, dan usaha lama bukan berarti langsung cocok sama brief. Kita fokus ke kebutuhan klien aja.'
            },
            analysis: {
              en: 'Defending effort and questioning the reviewer escalates tension and shifts attention away from resolving the work.',
              id: 'Membela jumlah jam kerja dan balik menuduh reviewer memicu ketegangan dan mengalihkan fokus dari solusi.'
            },
            whatWorked: {
              en: 'Expresses that you worked hard.',
              id: 'Menunjukkan bahwa kamu memang berusaha keras.'
            },
            watchOut: {
              en: 'Ask for specifics first; you can share context later once tension drops.',
              id: 'Gali bagian yang dimaksud lebih dulu sebelum menjelaskan proses kerjamu.'
            },
            alternatives: [
              {
                label: { en: 'Share intent calmly', id: 'Jelaskan konteks dengan tenang' },
                text: {
                  en: 'I put a lot of thought into section 3, so I would love to hear what felt missing between that section and the client brief.',
                  id: 'Aku cukup mendalami bagian 3 kemarin, jadi aku ingin tahu bagian mana yang terasa belum nyambung dengan brief klien.'
                }
              }
            ]
          },
          {
            id: 'crit-1-apologetic',
            styleLabel: { en: 'Self-Blaming', id: 'Menyalahkan Diri Berlebihan' },
            toneKind: 'avoidant',
            replyText: {
              en: 'Oh no, I am so sorry I messed it all up. I am terrible at this, I will rewrite the whole thing from scratch.',
              id: 'Duh maaf banget aku bikin semuanya berantakan. Aku memang payah di hal ini, aku tulis ulang semuanya dari nol deh.'
            },
            partnerReaction: {
              en: 'Whoa, you do not need to scrap the whole thing! Only one part needed adjustment.',
              id: 'Eh nggak usah dihapus semua! Cuma satu bagian aja yang perlu disesuaikan.'
            },
            analysis: {
              en: 'Assuming everything is ruined adds unnecessary work and puts emotional pressure on the reviewer to reassure you.',
              id: 'Menganggap seluruh pekerjaan gagal membuatmu bekerja ulang tanpa perlu dan membebani lawan bicara.'
            },
            whatWorked: {
              en: 'Shows willingness to improve.',
              id: 'Menunjukkan kemauan untuk memperbaiki.'
            },
            watchOut: {
              en: 'Separate critique of a draft from your worth or capability.',
              id: 'Pisahkan kritik terhadap draf dari penilaian terhadap dirimu sendiri.'
            },
            alternatives: [
              {
                label: { en: 'Balanced ownership', id: 'Terbuka tapi tetap proporsional' },
                text: {
                  en: 'Got it—let me see which sections are already working and which need to be reshaped.',
                  id: 'Oke, aku cek dulu bagian mana yang sudah oke dan mana yang perlu dibentuk ulang.'
                }
              }
            ]
          }
        ]
      },
      {
        promptLabel: {
          en: 'Round 2 · Nadia clarified section 2. How do you align on next steps?',
          id: 'Ronde 2 · Nadia sudah menjelaskan bagian 2. Bagaimana menyepakati langkah lanjut?'
        },
        choices: [
          {
            id: 'crit-2-align',
            styleLabel: { en: 'Clear Revision Plan', id: 'Rencana Revisi Jelas' },
            toneKind: 'balanced',
            replyText: {
              en: 'That makes total sense—glad section 1 worked! I will tie section 2 directly to the Q3 launch milestones and send an updated draft by 4 PM.',
              id: 'Masuk akal banget—senang bagian 1 sudah pas! Aku akan kaitkan bagian 2 langsung ke milestone Q3 dan kirim draf barunya jam 4 sore.'
            },
            partnerReaction: {
              en: 'Awesome, 4 PM works great. Appreciate how quickly you picked that up!',
              id: 'Mantap, jam 4 pas banget. Makasih responsnya cepat dan jelas!'
            },
            analysis: {
              en: 'Confirming both what stays and what changes shows professionalism and builds trust.',
              id: 'Mengonfirmasi hal yang dipertahankan sekaligus rencana revisi menunjukkan sikap profesional dan membangun kepercayaan.'
            },
            whatWorked: {
              en: 'Sets a concrete deadline and avoids another round of misalignment.',
              id: 'Memberi waktu kirim yang pasti sehingga mencegah kesalahpahaman ulang.'
            },
            watchOut: {
              en: 'Double-check you have enough buffer before promising 4 PM.',
              id: 'Pastikan jam yang kamu janjikan memang realistis.'
            },
            alternatives: [
              {
                label: { en: 'Quick check before rewriting', id: 'Cek arah dulu sebelum revisi' },
                text: {
                  en: 'Got it. Before I rewrite section 2, should the milestones stay high-level or include weekly dates?',
                  id: 'Paham. Sebelum aku revisi bagian 2, milestone-nya cukup garis besar atau perlu tanggal mingguan?'
                }
              }
            ]
          },
          {
            id: 'crit-2-cold',
            styleLabel: { en: 'Reluctant Compliance', id: 'Patuh dengan Nada Dingin' },
            toneKind: 'caution',
            replyText: {
              en: 'Fine. I will change it however you want.',
              id: 'Ya sudah. Aku ubah aja sesuai maumu.'
            },
            partnerReaction: {
              en: 'It is not about what I want—I just want us both aligned for the client.',
              id: 'Ini bukan soal mauku, cuma biar kita sama-sama aman di depan klien.'
            },
            analysis: {
              en: 'Closing with a clipped response keeps tension lingering even after the actual issue was clarified.',
              id: 'Menutup percakapan dengan nada ketus membuat ketegangan tetap bertahan meski inti masalah sudah jelas.'
            },
            whatWorked: {
              en: 'Agreed to make the update.',
              id: 'Menyatakan kesediaan untuk merevisi.'
            },
            watchOut: {
              en: 'Confirm the shared goal instead of turning it into a personal contest.',
              id: 'Arahkan kembali ke tujuan bersama agar diskusi tetap sehat.'
            },
            alternatives: [
              {
                label: { en: 'Neutral alignment', id: 'Kesepakatan netral' },
                text: {
                  en: 'Thanks for clarifying section 2—I will update the timeline to align with Q3.',
                  id: 'Makasih penjelasannya soal bagian 2—aku sesuaikan timeline-nya dengan target Q3.'
                }
              }
            ]
          }
        ]
      }
    ],
    takeaway: {
      en: 'Curiosity turns vague criticism into specific, usable feedback without sacrificing self-respect.',
      id: 'Rasa ingin tahu mengubah kritik yang terasa kabur menjadi masukan spesifik tanpa mengorbankan harga diri.'
    }
  },
  {
    id: 'group-misunderstanding',
    category: 'Group',
    categoryLabel: { en: 'Group & Digital', id: 'Kelompok & Digital' },
    time: { en: '6 min', id: '6 mnt' },
    title: {
      en: 'A misunderstanding in a group',
      id: 'Terjadi kesalahpahaman dalam kelompok'
    },
    desc: {
      en: 'De-escalate tension in a team chat and clarify facts without blaming.',
      id: 'Redakan ketegangan di grup chat dan luruskan fakta tanpa saling menyalahkan.'
    },
    partnerName: 'Dimas',
    partnerRole: { en: 'Teammate', id: 'Anggota Kelompok' },
    contextSummary: {
      en: 'In your project group chat, Dimas thinks nobody uploaded the final slides even though you put them in a different folder.',
      id: 'Di grup chat kelompok, Dimas mengira belum ada yang mengunggah slide final, padahal kamu sudah menaruhnya di folder berbeda.'
    },
    openingMessage: {
      en: 'Seriously? The folder is still empty and submission is in 2 hours. Why did nobody finish the slides like we agreed?',
      id: 'Serius nih? Foldernya masih kosong padahal pengumpulan 2 jam lagi. Kenapa belum ada yang beresin slide sesuai kesepakatan kemarin?'
    },
    rounds: [
      {
        promptLabel: {
          en: 'Round 1 · Group chat tension is rising. What do you send?',
          id: 'Ronde 1 · Suasana grup mulai memanas. Apa yang kamu kirim?'
        },
        choices: [
          {
            id: 'group-1-calm',
            styleLabel: { en: 'Calm Clarification', id: 'Klarifikasi Tenang' },
            toneKind: 'balanced',
            replyText: {
              en: 'Hey Dimas, the slides are actually done! I uploaded them to the "Draft v2" folder earlier—let me move them to the main submission folder right now and drop the link here.',
              id: 'Halo Dimas, slide-nya sudah selesai kok! Tadi aku taruh di folder "Draft v2"—sekarang aku pindahin ke folder utama dan aku kirim link-nya di sini ya.'
            },
            partnerReaction: {
              en: 'Oh! My bad, I only checked the main folder and panicked about the deadline. Thanks for moving them over!',
              id: 'Oh! Maaf ya, tadi aku cuma cek folder utama jadi keburu panik soal deadline. Makasih sudah dipindahin!'
            },
            analysis: {
              en: 'You answered with observable facts and took quick action without matching the panic or mocking anyone.',
              id: 'Kamu menjawab dengan fakta yang jelas dan langsung memberi solusi tanpa ikut terpancing panik atau menyindir.'
            },
            whatWorked: {
              en: 'Lowers group anxiety immediately with a concrete link.',
              id: 'Langsung menurunkan kepanikan kelompok dengan tindakan nyata.'
            },
            watchOut: {
              en: 'If frustration lingers, check in briefly so everyone agrees on folder naming next time.',
              id: 'Setelah reda, sepakati penamaan folder agar kejadian serupa tidak terulang.'
            },
            alternatives: [
              {
                label: { en: 'Brief & reassuring', id: 'Singkat & menenangkan' },
                text: {
                  en: 'All good, they are finished—looks like they landed in the wrong folder. Moving them to the main folder now!',
                  id: 'Aman kok, sudah beres—tadi ternyata masuk ke folder lain. Aku pindahin ke folder utama sekarang ya!'
                }
              }
            ]
          },
          {
            id: 'group-1-snarky',
            styleLabel: { en: 'Sarcastic Counter', id: 'Membalas dengan Sindiran' },
            toneKind: 'caution',
            replyText: {
              en: 'Maybe check the other folders before accusing everyone in the group chat? I finished them hours ago.',
              id: 'Lain kali cek folder lain dulu dong sebelum nuduh di grup? Aku sudah beresin dari tadi.'
            },
            partnerReaction: {
              en: 'Well how was I supposed to know you made a different folder? We agreed on the main one.',
              id: 'Ya mana aku tahu kamu bikin folder beda? Kan kesepakatannya di folder utama.'
            },
            analysis: {
              en: 'Even though you did the work, sarcasm escalates defensiveness in front of the whole group.',
              id: 'Meski kamu memang sudah mengerjakan tugas, sindiran di depan grup memicu perdebatan baru yang tidak perlu.'
            },
            whatWorked: {
              en: 'Communicates that the work is done.',
              id: 'Menyampaikan bahwa tugas sebenarnya sudah selesai.'
            },
            watchOut: {
              en: 'Public group chats amplify sharp tone; stick to neutral facts.',
              id: 'Grup chat publik sering memperbesar nada tajam; gunakan kalimat fakta yang netral.'
            },
            alternatives: [
              {
                label: { en: 'Neutral fact + fix', id: 'Fakta netral + solusi' },
                text: {
                  en: 'I finished them earlier and accidentally saved them in Draft v2—moving them into the main folder now.',
                  id: 'Tadi sudah kuselesaikan tapi sempat tersimpan di Draft v2—sekarang aku pindahkan ke folder utama.'
                }
              }
            ]
          },
          {
            id: 'group-1-silent',
            styleLabel: { en: 'Quiet Fix Without Context', id: 'Diam-Diam Memindah Tanpa Info' },
            toneKind: 'avoidant',
            replyText: {
              en: 'Done.',
              id: 'Sudah.'
            },
            partnerReaction: {
              en: 'Wait, "done" as in just now or was it somewhere else? We still need to review before submitting.',
              id: 'Maksudnya "sudah" baru selesai atau gimana? Kita masih perlu cek bareng sebelum dikumpul.'
            },
            analysis: {
              en: 'A one-word reply leaves teammates guessing whether the file is ready or still being edited.',
              id: 'Balasan satu kata membuat tim tetap bingung apakah file sudah siap atau baru saja dikerjakan.'
            },
            whatWorked: {
              en: 'Avoided arguing.',
              id: 'Menghindari perdebatan.'
            },
            watchOut: {
              en: 'Give one line of context so teammates feel confident to proceed.',
              id: 'Tambahkan satu kalimat konteks agar tim yakin untuk melangkah.'
            },
            alternatives: [
              {
                label: { en: 'Clear status update', id: 'Update status yang jelas' },
                text: {
                  en: 'Moved the finished slides into the main folder—ready for a quick final check!',
                  id: 'Slide yang sudah jadi sudah aku pindahkan ke folder utama—siap buat dicek terakhir bareng-bareng!'
                }
              }
            ]
          }
        ]
      },
      {
        promptLabel: {
          en: 'Round 2 · Tension eased. How do you close well as a team?',
          id: 'Ronde 2 · Suasana sudah mencair. Bagaimana menutup koordinasi tim?'
        },
        choices: [
          {
            id: 'group-2-team',
            styleLabel: { en: 'Constructive Next Step', id: 'Langkah Bersama yang Rapi' },
            toneKind: 'balanced',
            replyText: {
              en: 'No worries at all—glad we caught it early! Can someone double-check slide 4 and 5 while I verify the submission link?',
              id: 'Santai aja, untung ketahuan lebih awal! Ada yang bisa bantu cek ulang slide 4 dan 5 sementara aku pastikan link pengumpulannya aman?'
            },
            partnerReaction: {
              en: 'On it! Checking slides 4 and 5 now.',
              id: 'Siap, aku cek slide 4 dan 5 sekarang ya!'
            },
            analysis: {
              en: 'Moving smoothly into shared next steps keeps momentum positive and collaborative.',
              id: 'Mengajak pembagian tugas singkat membuat tim kembali kompak dan fokus.'
            },
            whatWorked: {
              en: 'Models calm teamwork under deadline pressure.',
              id: 'Menunjukkan kerja sama tim yang tenang di bawah tekanan tenggat.'
            },
            watchOut: {
              en: 'Make sure everyone confirms who hits submit.',
              id: 'Pastikan jelas siapa yang melakukan pengiriman akhir.'
            },
            alternatives: [
              {
                label: { en: 'Agree on future workflow', id: 'Kesepakatan ringan ke depan' },
                text: {
                  en: 'All good! Let us pin the main folder link in the group description so we never lose files next time.',
                  id: 'Aman! Nanti kita pin aja link folder utamanya di deskripsi grup biar ke depan nggak kepisah lagi.'
                }
              }
            ]
          },
          {
            id: 'group-2-grudge',
            styleLabel: { en: 'Lingering Irritation', id: 'Menyimpan Kesal' },
            toneKind: 'caution',
            replyText: {
              en: 'Yeah well, next time do not jump to conclusions before reading properly.',
              id: 'Iya, makanya lain kali jangan langsung nuduh sebelum baca bener-bener.'
            },
            partnerReaction: {
              en: '...Okay, I already apologized.',
              id: '...Iya, kan tadi aku sudah minta maaf.'
            },
            analysis: {
              en: 'Re-litigating blame after someone apologized reopens tension right before a deadline.',
              id: 'Mengungkit kesalahan setelah orang lain meminta maaf hanya membuka ketegangan baru.'
            },
            whatWorked: {
              en: 'Named your frustration.',
              id: 'Mengungkapkan rasa kesalmu.'
            },
            watchOut: {
              en: 'Address process privately later if needed, rather than scolding in the group chat.',
              id: 'Jika perlu membahas kebiasaan komunikasi, lakukan dengan tenang setelah situasi selesai.'
            },
            alternatives: [
              {
                label: { en: 'Move forward cleanly', id: 'Fokus ke penyelesaian' },
                text: {
                  en: 'Thanks! Let us do one last check together and submit.',
                  id: 'Makasih! Yuk kita cek terakhir bareng-bareng lalu kumpulkan.'
                }
              }
            ]
          }
        ]
      }
    ],
    takeaway: {
      en: 'Lead with facts and solutions first in group chats—calm clarity defuses panic fast.',
      id: 'Dahulukan fakta dan solusi di grup chat—kejelasan yang tenang cepat meredakan kepanikan.'
    }
  },
  {
    id: 'different-opinion',
    category: 'Opinion',
    categoryLabel: { en: 'Opinions', id: 'Perbedaan Pendapat' },
    time: { en: '5 min', id: '5 mnt' },
    title: {
      en: 'Expressing a different opinion respectfully',
      id: 'Kamu harus menyampaikan pendapat yang berbeda'
    },
    desc: {
      en: 'Disagree constructively without shutting others down or staying silent.',
      id: 'Sampaikan pandangan berbeda secara konstruktif tanpa menjatuhkan atau memendam.'
    },
    partnerName: 'Sinta',
    partnerRole: { en: 'Team Lead', id: 'Koordinator Acara' },
    contextSummary: {
      en: 'Sinta proposes launching a complex new feature in 3 days without user testing. Everyone seems to nod along, but you see real risk.',
      id: 'Sinta mengusulkan merilis fitur baru yang cukup kompleks dalam 3 hari tanpa uji coba pengguna. Yang lain tampak mengiyakan, tapi kamu melihat risiko besar.'
    },
    openingMessage: {
      en: 'So if everyone is okay with it, let us skip testing this week and push everything live on Friday!',
      id: 'Jadi kalau semua setuju, minggu ini kita lewati tahap uji coba dulu dan langsung rilis hari Jumat ya!'
    },
    rounds: [
      {
        promptLabel: {
          en: 'Round 1 · Everyone is about to agree. How do you voice your perspective?',
          id: 'Ronde 1 · Semua hampir menyetujui. Bagaimana kamu menyampaikan pandanganmu?'
        },
        choices: [
          {
            id: 'op-1-respectful',
            styleLabel: { en: 'Respectful Contrast', id: 'Berbeda dengan Konstruktif' },
            toneKind: 'balanced',
            replyText: {
              en: 'I love the energy to ship by Friday, Sinta. At the same time, I have a concern: skipping testing on the checkout flow could break payments for users. Could we test just the core flow on Thursday first?',
              id: 'Aku suka semangat kita untuk rilis hari Jumat, Sinta. Di sisi lain, aku agak khawatir kalau uji coba dilewati, alur pembayaran berisiko bermasalah di pengguna. Gimana kalau kita uji cepat alur intinya saja hari Kamis?'
            },
            partnerReaction: {
              en: 'Good point—I definitely do not want payment bugs on Friday. How long would a quick Thursday check take?',
              id: 'Poin bagus juga—aku jelas nggak mau ada bug pembayaran hari Jumat. Kalau cek cepat hari Kamis kira-kira butuh berapa lama?'
            },
            analysis: {
              en: 'Validating the shared goal ("ship by Friday") before stating your specific concern and a practical option keeps people open to listening.',
              id: 'Menghargai tujuan bersama terlebih dahulu sebelum menyebut risiko spesifik dan solusi praktis membuat pendapatmu lebih mudah diterima.'
            },
            whatWorked: {
              en: 'Focuses on user impact rather than attacking Sinta’s idea.',
              id: 'Berfokus pada dampak ke pengguna, bukan menyerang ide pribadi Sinta.'
            },
            watchOut: {
              en: 'Keep the proposed compromise focused so it feels realistic.',
              id: 'Pastikan solusi kompromi yang ditawarkan tetap ringan dan realistis.'
            },
            alternatives: [
              {
                label: { en: 'Question-led dissent', id: 'Pendapat lewat pertanyaan' },
                text: {
                  en: 'Before we lock Friday in, what happens if a bug shows up in the checkout flow without testing? Maybe we can run a 30-minute check tomorrow.',
                  id: 'Sebelum kita kunci hari Jumat, kira-kira risikonya bagaimana kalau muncul kendala di alur pembayaran tanpa uji coba? Mungkin kita bisa tes 30 menit besok.'
                }
              }
            ]
          },
          {
            id: 'op-1-harsh',
            styleLabel: { en: 'Dismissive Pushback', id: 'Menolak Keras' },
            toneKind: 'caution',
            replyText: {
              en: 'That is a terrible idea. Skipping testing is reckless and it is going to fail.',
              id: 'Itu ide yang buruk banget. Melewati uji coba itu ceroboh dan pasti gagal.'
            },
            partnerReaction: {
              en: 'Whoa, we are trying to meet a deadline here, not be reckless. Let us move on.',
              id: 'Wah, kita di sini lagi kejar tenggat, bukan ceroboh. Kita lanjut bahas yang lain dulu.'
            },
            analysis: {
              en: 'Labeling an idea "terrible" or "reckless" triggers pride and makes the team tune out your valid technical concern.',
              id: 'Melabeli ide sebagai "buruk" atau "ceroboh" memicu pertahanan diri sehingga risiko teknis yang sebenarnya penting malah terabaikan.'
            },
            whatWorked: {
              en: 'Spoke up instead of staying silent.',
              id: 'Berani bersuara daripada diam saja.'
            },
            watchOut: {
              en: 'Critique the risk, not the person’s judgment.',
              id: 'Bahas risikonya secara spesifik, bukan melabeli penilaian orang lain.'
            },
            alternatives: [
              {
                label: { en: 'Objective risk framing', id: 'Fokus pada risiko objektif' },
                text: {
                  en: 'I am worried about the risk of shipping without a quick test—could we protect 1 hour for smoke testing?',
                  id: 'Aku khawatir dengan risiko rilis tanpa tes singkat—bisa nggak kita sisihkan 1 jam untuk pengecekan dasar?'
                }
              }
            ]
          },
          {
            id: 'op-1-silent',
            styleLabel: { en: 'Self-Silencing', id: 'Memendam Pendapat' },
            toneKind: 'avoidant',
            replyText: {
              en: 'Uh, sure, whatever everyone else thinks is fine.',
              id: 'Eh, iya sih, aku ikut suara mayoritas aja.'
            },
            partnerReaction: {
              en: 'Great! Friday it is then.',
              id: 'Sip, berarti fix Jumat ya!'
            },
            analysis: {
              en: 'Agreeing when you spot a real risk avoids awkwardness for 5 seconds, but leaves the team exposed to preventable problems.',
              id: 'Mengiyakan saat melihat risiko nyata memang terasa aman sesaat, tapi membuat tim menghadapi masalah yang sebenarnya bisa dicegah.'
            },
            whatWorked: {
              en: 'Kept the meeting moving smoothly.',
              id: 'Menjaga rapat tetap cepat selesai.'
            },
            watchOut: {
              en: 'Your perspective helps the team make better decisions—share it gently.',
              id: 'Sudut pandangmu membantu tim mengambil keputusan lebih matang.'
            },
            alternatives: [
              {
                label: { en: 'Gentle pause', id: 'Mengajukan jeda halus' },
                text: {
                  en: 'May I add one quick thought before we finalize? I want us to check one small risk.',
                  id: 'Boleh aku tambahin satu pertimbangan singkat sebelum dikunci? Ada satu risiko kecil yang ingin kucek.'
                }
              }
            ]
          }
        ]
      },
      {
        promptLabel: {
          en: 'Round 2 · Sinta asks how long the check would take. Close the loop!',
          id: 'Ronde 2 · Sinta menanyakan durasi uji coba. Bagaimana menutup diskusi?'
        },
        choices: [
          {
            id: 'op-2-practical',
            styleLabel: { en: 'Concrete & Supportive', id: 'Praktis & Suportif' },
            toneKind: 'balanced',
            replyText: {
              en: 'Just 30 minutes on Thursday afternoon—I can prepare the checklist ahead of time so it will not slow anyone down.',
              id: 'Cukup 30 menit hari Kamis sore—aku bisa siapin daftar pengecekannya duluan supaya nggak menghambat tim.'
            },
            partnerReaction: {
              en: '30 minutes with a checklist? Deal! Thanks for looking out for the launch.',
              id: '30 menit pakai checklist? Setuju! Makasih sudah ikut jaga kualitas rilis kita.'
            },
            analysis: {
              en: 'Offering a concrete 30-minute plan and volunteering to prep the checklist turns your dissent into leadership.',
              id: 'Menawarkan durasi pasti dan membantu persiapan membuat perbedaan pendapatmu terasa solutif.'
            },
            whatWorked: {
              en: 'Balanced ambition with reliability.',
              id: 'Menyeimbangkan kecepatan target dengan keandalan hasil.'
            },
            watchOut: {
              en: 'Share the checklist early so it stays crisp.',
              id: 'Bagikan daftar cek lebih awal agar sesi benar-benar singkat.'
            },
            alternatives: [
              {
                label: { en: 'Shared ownership', id: 'Ajak satu rekan' },
                text: {
                  en: 'About 30 minutes tomorrow—if one person joins me, we will catch anything major right away.',
                  id: 'Sekitar 30 menit besok—kalau ada satu orang yang ikut cek bareng, isu besar pasti langsung ketahuan.'
                }
              }
            ]
          },
          {
            id: 'op-2-unprepared',
            styleLabel: { en: 'Uncertain Proposal', id: 'Usulan Belum Jelas' },
            toneKind: 'avoidant',
            replyText: {
              en: 'Not sure honestly, maybe a few hours? Depends what breaks.',
              id: 'Belum tahu juga sih, mungkin beberapa jam? Tergantung apa yang rusak.'
            },
            partnerReaction: {
              en: 'If it takes hours we really might miss Friday... let us skip it then.',
              id: 'Kalau butuh berjam-jam nanti Jumat kelewat... mending kita lewati dulu deh.'
            },
            analysis: {
              en: 'Open-ended estimates make teammates nervous about schedule delays, leading them to reject the precaution.',
              id: 'Estimasi yang terlalu terbuka membuat tim khawatir jadwal meleset sehingga solusi pencegahan malah ditolak.'
            },
            whatWorked: {
              en: 'Stayed honest about unknowns.',
              id: 'Tetap jujur soal ketidakpastian.'
            },
            watchOut: {
              en: 'Propose a scoped minimum check instead of an open-ended audit.',
              id: 'Tawarkan batas waktu minimum agar tim nyaman menyetujui.'
            },
            alternatives: [
              {
                label: { en: 'Time-boxed check', id: 'Tes berbatas waktu' },
                text: {
                  en: 'Let us cap it at 30 minutes strictly for critical payment steps.',
                  id: 'Kita batasi maksimal 30 menit khusus untuk langkah pembayaran yang krusial.'
                }
              }
            ]
          }
        ]
      }
    ],
    takeaway: {
      en: 'Disagreeing well means pairing shared intent with a specific risk and a practical way forward.',
      id: 'Berbeda pendapat dengan baik berarti menyandingkan tujuan bersama, risiko spesifik, dan usulan solusi nyata.'
    }
  },
  {
    id: 'personal-problem',
    category: 'Support',
    categoryLabel: { en: 'Support', id: 'Dukungan Empati' },
    time: { en: '5 min', id: '5 mnt' },
    title: {
      en: 'Someone shares a personal struggle',
      id: 'Seseorang menceritakan masalah pribadinya'
    },
    desc: {
      en: 'Practice listening with presence before rushing to fix or judge.',
      id: 'Berlatih mendengarkan dengan hadir penuh sebelum buru-buru memberi nasihat.'
    },
    partnerName: 'Maya',
    partnerRole: { en: 'Friend', id: 'Teman' },
    contextSummary: {
      en: 'Maya opens up late at night that she feels burned out and overwhelmed with family expectations.',
      id: 'Maya bercerita malam hari bahwa ia merasa sangat lelah secara emosional dan tertekan oleh ekspektasi keluarganya.'
    },
    openingMessage: {
      en: 'Honestly I am just exhausted lately. No matter how hard I try at home or work, it feels like it is never enough.',
      id: 'Jujur akhir-akhir ini aku capek banget. Seberapa keras pun aku usaha di rumah atau kerjaan, rasanya nggak pernah cukup.'
    },
    rounds: [
      {
        promptLabel: {
          en: 'Round 1 · Maya is being vulnerable. How do you respond?',
          id: 'Ronde 1 · Maya sedang terbuka soal perasaannya. Bagaimana kamu merespons?'
        },
        choices: [
          {
            id: 'pers-1-listen',
            styleLabel: { en: 'Empathetic Presence', id: 'Hadir & Mendengarkan' },
            toneKind: 'balanced',
            replyText: {
              en: 'That sounds so heavy to carry every day, Maya. Thank you for trusting me with that—do you want space to just vent right now, or would you like to brainstorm together?',
              id: 'Kedengarannya berat banget menanggung itu setiap hari, Maya. Makasih sudah percaya cerita ke aku—sekarang kamu lagi pengen didengarkan aja, atau pengen cari solusi bareng?'
            },
            partnerReaction: {
              en: 'Thank you for asking... honestly I just needed someone to listen without telling me to try harder.',
              id: 'Makasih sudah nanya... jujur aku cuma butuh didengarkan tanpa disuruh harus lebih kuat lagi.'
            },
            analysis: {
              en: 'Validating her exhaustion and asking what kind of support she wants gives Maya control instead of forcing unsolicited advice.',
              id: 'Memvalidasi rasa lelahnya dan menanyakan jenis dukungan yang ia butuhkan memberi rasa aman tanpa memaksakan nasihat.'
            },
            whatWorked: {
              en: 'Shows emotional warmth and respect for her pace.',
              id: 'Menunjukkan kehangatan emosional dan menghargai ritme dirinya.'
            },
            watchOut: {
              en: 'Keep listening gently rather than jumping straight into fixes.',
              id: 'Terus dengarkan dengan tenang sebelum menawarkan langkah apa pun.'
            },
            alternatives: [
              {
                label: { en: 'Simple validation', id: 'Validasi singkat & hangat' },
                text: {
                  en: 'I am really sorry you have been carrying all of that alone. I am here and listening whenever you want to talk more.',
                  id: 'Aku turut sedih kamu harus memikul itu semua sendirian. Aku di sini dan siap mendengarkan kapan pun kamu mau cerita lagi.'
                }
              }
            ]
          },
          {
            id: 'pers-1-fixit',
            styleLabel: { en: 'Rushed Advice', id: 'Langsung Menggurui' },
            toneKind: 'caution',
            replyText: {
              en: 'You just need to stop caring what your family thinks and make a schedule so you are less stressed.',
              id: 'Kamu tinggal jangan terlalu mikirin kata keluarga dan bikin jadwal biar nggak stres.'
            },
            partnerReaction: {
              en: 'Yeah... it is not really that simple for me. Never mind, I should probably go to sleep.',
              id: 'Iya... buatku nggak sesederhana itu sih. Ya sudah deh, aku tidur dulu aja.'
            },
            analysis: {
              en: 'Jumping straight to "just do X" minimizes how complicated family dynamics feel and often makes someone shut down.',
              id: 'Langsung memberi perintah "tinggal lakukan ini" sering terasa meremehkan kompleksitas situasi dan membuat lawan bicara menutup diri.'
            },
            whatWorked: {
              en: 'Intended to help solve the problem.',
              id: 'Berniat membantu mencari jalan keluar.'
            },
            watchOut: {
              en: 'People usually need to feel heard before they can consider practical ideas.',
              id: 'Orang biasanya perlu merasa didengar dulu sebelum siap menerima saran praktis.'
            },
            alternatives: [
              {
                label: { en: 'Acknowledge first', id: 'Akui perasaannya dulu' },
                text: {
                  en: 'Trying to balance family expectations and work is genuinely draining. What part has felt heaviest this week?',
                  id: 'Menyeimbangkan harapan keluarga dan kerjaan memang menguras tenaga. Bagian mana yang paling terasa berat minggu ini?'
                }
              }
            ]
          },
          {
            id: 'pers-1-compare',
            styleLabel: { en: 'Shifting Spotlight', id: 'Mengalihkan ke Cerita Sendiri' },
            toneKind: 'avoidant',
            replyText: {
              en: 'Same! Last month I was super stressed too and worked 12 hours a day, everyone goes through that.',
              id: 'Sama banget! Bulan lalu aku juga stres berat kerja 12 jam sehari, semua orang pasti ngalamin itu kok.'
            },
            partnerReaction: {
              en: 'Oh okay... yeah I guess everyone has a lot going on.',
              id: 'Oh gitu... iya sih semua orang juga punya masalah masing-masing.'
            },
            analysis: {
              en: 'Turning the spotlight onto your own story or saying "everyone goes through that" can make Maya feel unseen.',
              id: 'Mengalihkan fokus ke pengalaman sendiri atau menyamaratakan rasa lelahnya bisa membuat Maya merasa tidak didengar.'
            },
            whatWorked: {
              en: 'Tried to relate through shared experience.',
              id: 'Mencoba berempati lewat pengalaman serupa.'
            },
            watchOut: {
              en: 'Keep the spotlight on her experience first.',
              id: 'Jaga perhatian tetap pada ceritanya terlebih dahulu.'
            },
            alternatives: [
              {
                label: { en: 'Stay with Maya', id: 'Fokus pada Maya' },
                text: {
                  en: 'I hear how worn out you feel. It makes sense you are tired when you feel pulled in every direction.',
                  id: 'Aku dengar betapa capeknya kamu. Wajar banget kamu lelah kalau terus merasa dituntut dari berbagai arah.'
                }
              }
            ]
          }
        ]
      },
      {
        promptLabel: {
          en: 'Round 2 · Maya wants to be heard. How do you hold space calmly?',
          id: 'Ronde 2 · Maya ingin didengarkan. Bagaimana kamu menemani ceritanya?'
        },
        choices: [
          {
            id: 'pers-2-reflect',
            styleLabel: { en: 'Reflective Listening', id: 'Mendengarkan Reflektif' },
            toneKind: 'balanced',
            replyText: {
              en: 'I am right here—no need to be strong with me. Take all the time you need to share whatever is on your mind.',
              id: 'Aku di sini kok—kamu nggak perlu pura-pura kuat di depanku. Cerita aja pelan-pelan apa pun yang lagi kamu rasain.'
            },
            partnerReaction: {
              en: 'Honestly just hearing that helps a lot. Thank you for being such a safe friend.',
              id: 'Jujur dengar kalimat itu aja sudah bikin lega banget. Makasih sudah jadi teman yang aman buat cerita.'
            },
            analysis: {
              en: 'Offering steady presence without judgment or pressure lets Maya feel genuinely supported.',
              id: 'Memberikan ruang tanpa menghakimi atau menuntut memberi rasa lega yang nyata.'
            },
            whatWorked: {
              en: 'Reinforces emotional safety and trust.',
              id: 'Menguatkan rasa aman dan kepercayaan.'
            },
            watchOut: {
              en: 'If she seems in deep distress, gently encourage resting and reaching out to trusted support.',
              id: 'Jika terlihat sangat berat, ingatkan juga untuk beristirahat dan menghubungi orang tepercaya.'
            },
            alternatives: [
              {
                label: { en: 'Gentle open question', id: 'Pertanyaan terbuka yang lembut' },
                text: {
                  en: 'I am listening. What has been weighing on you most today?',
                  id: 'Aku mendengarkan. Hal apa yang paling bikin pikiranmu penuh hari ini?'
                }
              }
            ]
          },
          {
            id: 'pers-2-minimize',
            styleLabel: { en: 'Toxic Positivity', id: 'Positivitas Palsu' },
            toneKind: 'caution',
            replyText: {
              en: 'Look on the bright side, things will magically work out if you stay positive!',
              id: 'Lihat sisi positifnya aja, semuanya pasti beres sendiri kok asal kamu tetap positif!'
            },
            partnerReaction: {
              en: 'Sure, I will try.',
              id: 'Iya deh, nanti aku coba.'
            },
            analysis: {
              en: 'Forced optimism skips over real pain and signals that heavy feelings are unwelcome.',
              id: 'Optimisme yang dipaksakan melewati rasa lelahnya dan memberi kesan bahwa perasaan sedih tidak boleh dirasakan.'
            },
            whatWorked: {
              en: 'Wanted to cheer her up.',
              id: 'Ingin menyemangati.'
            },
            watchOut: {
              en: 'Acknowledge the difficulty honestly before offering hope.',
              id: 'Akui dulu beratnya situasi sebelum memberi harapan.'
            },
            alternatives: [
              {
                label: { en: 'Grounded warmth', id: 'Dukungan yang membumi' },
                text: {
                  en: 'You do not have to force positivity tonight—it is okay to just be tired right now.',
                  id: 'Malam ini kamu nggak harus memaksakan diri terlihat ceria—wajar kok kalau sekarang kamu lagi capek.'
                }
              }
            ]
          }
        ]
      }
    ],
    takeaway: {
      en: 'Asking "Do you want me to listen or help brainstorm?" is one of the kindest communication habits.',
      id: 'Menanyakan "Kamu ingin didengarkan atau mencari solusi bareng?" adalah salah satu bentuk empati paling sederhana.'
    }
  },
  {
    id: 'distant-friend',
    category: 'Friendship',
    categoryLabel: { en: 'Friendship', id: 'Pertemanan' },
    time: { en: '5 min', id: '5 mnt' },
    title: {
      en: 'A friend seems distant lately',
      id: 'Seorang teman terasa mulai menjauh'
    },
    desc: {
      en: 'Check in gently without accusing or assuming hidden intentions.',
      id: 'Menyapa dengan hangat tanpa menuduh atau menebak-nebak isi pikiran orang lain.'
    },
    partnerName: 'Lina',
    partnerRole: { en: 'Friend', id: 'Teman' },
    contextSummary: {
      en: 'Lina has been replying with short texts for two weeks and canceled coffee twice. You feel unsure whether she is mad or just overwhelmed.',
      id: 'Lina membalas chat sangat singkat dua minggu terakhir dan dua kali membatalkan ajakan bertemu. Kamu ragu apakah ia marah atau sedang kewalahan.'
    },
    openingMessage: {
      en: 'Hey sorry, I have to raincheck on Saturday again. Super hectic week.',
      id: 'Eh maaf banget, Sabtu ini kayaknya aku harus batalin lagi deh. Mingguku lagi padat banget.'
    },
    rounds: [
      {
        promptLabel: {
          en: 'Round 1 · Lina cancels again. How do you check in?',
          id: 'Ronde 1 · Lina membatalkan lagi. Bagaimana kamu menyapanya?'
        },
        choices: [
          {
            id: 'dist-1-gentle',
            styleLabel: { en: 'Warm & Low-Pressure', id: 'Hangat & Tanpa Tekanan' },
            toneKind: 'balanced',
            replyText: {
              en: 'No worries at all—thank you for letting me know! I noticed you have had a lot on your plate lately. Hope you get some rest, and no pressure to catch up until things calm down.',
              id: 'Nggak apa-apa banget—makasih sudah kabarin ya! Kelihatannya akhir-akhir ini jadwalmu padat banget. Semoga sempat istirahat, santai aja ketemunya tunggu waktumu lebih longgar ya.'
            },
            partnerReaction: {
              en: 'Thank you so much for being understanding... honestly work and family stuff hit all at once and I felt guilty canceling.',
              id: 'Makasih banyak sudah pengertian banget... jujur kerjaan sama urusan keluarga lagi numpuk barengan dan aku sempat nggak enak terus karena batalin.'
            },
            analysis: {
              en: 'Separating observed facts ("you have had a lot on your plate") from assumptions ("are you mad at me?") invites honesty without pressure.',
              id: 'Memisahkan fakta dari asumsi membuka ruang kejujuran tanpa membuat Lina merasa disudutkan.'
            },
            whatWorked: {
              en: 'Removes guilt so she feels safe opening up.',
              id: 'Mengurangi rasa bersalahnya sehingga ia lebih nyaman bercerita.'
            },
            watchOut: {
              en: 'If the distance continues long-term and affects you, you can share how much you miss hanging out later.',
              id: 'Jika berlangsung lama, kamu tetap bisa menyampaikan dengan lembut bahwa kamu merindukan waktu ngobrol bersama.'
            },
            alternatives: [
              {
                label: { en: 'Warm check-in question', id: 'Sapaan hangat terbuka' },
                text: {
                  en: 'Totally okay! Everything alright on your end? Always here if you want to chat, zero pressure.',
                  id: 'Aman banget kok! Semuanya baik-baik aja di sana? Aku selalu ada kalau mau cerita, santai aja.'
                }
              }
            ]
          },
          {
            id: 'dist-1-accuse',
            styleLabel: { en: 'Assuming Rejection', id: 'Menduga Penolakan' },
            toneKind: 'caution',
            replyText: {
              en: 'Are you mad at me or something? You keep canceling and barely text anymore.',
              id: 'Kamu marah sama aku ya? Soalnya kamu batalin terus dan bales chat singkat banget.'
            },
            partnerReaction: {
              en: 'Wait no, why would I be mad? I literally just said my week was hectic.',
              id: 'Eh nggak kok, kenapa aku marah? Kan aku baru aja bilang mingguku lagi padat.'
            },
            analysis: {
              en: 'Leading with "Are you mad at me?" puts the other person on trial for something that may be unrelated.',
              id: 'Langsung bertanya "kamu marah ya?" membuat lawan bicara merasa dituduh atas sesuatu yang mungkin bukan tentang dirimu.'
            },
            whatWorked: {
              en: 'Named that you noticed a change.',
              id: 'Menunjukkan kamu memperhatikan adanya perubahan.'
            },
            watchOut: {
              en: 'Ask from curiosity about her week before jumping to personal conflict.',
              id: 'Tanyakan kabarnya dengan rasa ingin tahu sebelum menyimpulkan konflik.'
            },
            alternatives: [
              {
                label: { en: 'Share feeling gently', id: 'Sampaikan perasaan dengan lembut' },
                text: {
                  en: 'I missed catching up with you! Sounds like your week has been nonstop—hope you are holding up okay.',
                  id: 'Kangen ngobrol bareng! Kelihatannya minggumu padat banget ya—semoga kamu tetap baik-baik aja.'
                }
              }
            ]
          }
        ]
      },
      {
        promptLabel: {
          en: 'Round 2 · Lina shared she felt guilty canceling. How do you respond?',
          id: 'Ronde 2 · Lina mengaku sempat merasa bersalah. Bagaimana responsmu?'
        },
        choices: [
          {
            id: 'dist-2-reassure',
            styleLabel: { en: 'Reassuring Care', id: 'Menenangkan & Peduli' },
            toneKind: 'balanced',
            replyText: {
              en: 'Never feel guilty with me! Take care of yourself first—whenever you want a chill voice note or quick coffee down the road, just let me know.',
              id: 'Nggak usah merasa nggak enak sama aku! Urus dirimu dulu ya—nanti kalau sudah longgar buat ngobrol santai atau kirim voice note singkat, kabari aja.'
            },
            partnerReaction: {
              en: 'That really takes a weight off. I will definitely reach out once this week settles!',
              id: 'Lega banget dengarnya. Pasti aku kabari lagi begitu minggu ini agak tenang!'
            },
            analysis: {
              en: 'Reassurance keeps the door open while respecting her bandwidth.',
              id: 'Kepastian yang hangat menjaga pintu komunikasi tetap terbuka sambil menghargai kondisinya.'
            },
            whatWorked: {
              en: 'Strengthens friendship trust without adding demands.',
              id: 'Menguatkan rasa percaya tanpa menambah tuntutan.'
            },
            watchOut: {
              en: 'Check in lightly in a couple of weeks if you want to stay connected.',
              id: 'Sapa ringan beberapa minggu lagi jika ingin menjaga koneksi tetap hangat.'
            },
            alternatives: [
              {
                label: { en: 'Offer low-effort hangout', id: 'Tawarkan cara ringan' },
                text: {
                  en: 'All good! Even a 5-minute voice note next week works whenever you are up for it.',
                  id: 'Aman! Bahkan voice note 5 menit minggu depan juga cukup kalau kamu lagi sempat.'
                }
              }
            ]
          },
          {
            id: 'dist-2-guilt',
            styleLabel: { en: 'Subtle Guilt', id: 'Sedikit Menuntut' },
            toneKind: 'caution',
            replyText: {
              en: 'Okay, well I kept Saturday free for you, so just tell me earlier next time.',
              id: 'Oke sih, padahal aku sudah kosongin Sabtu buat kamu, jadi lain kali kabarin lebih awal ya.'
            },
            partnerReaction: {
              en: 'Sorry again... I will try.',
              id: 'Maaf lagi ya... nanti aku usahakan.'
            },
            analysis: {
              en: 'While wanting earlier notice is fair, bringing it up right when she admits feeling overwhelmed amplifies guilt.',
              id: 'Meminta kabar lebih awal memang wajar, tetapi menyampaikannya tepat saat ia sedang tertekan menambah rasa bersalah.'
            },
            whatWorked: {
              en: 'Named your need for notice.',
              id: 'Menyampaikan kebutuhan soal kepastian jadwal.'
            },
            watchOut: {
              en: 'Share scheduling preferences calmly once things settle.',
              id: 'Sampaikan preferensi jadwal dengan tenang setelah situasi mereda.'
            },
            alternatives: [
              {
                label: { en: 'Gentle scheduling boundary', id: 'Preferensi jadwal dengan lembut' },
                text: {
                  en: 'Totally understand! Next time let us lock in a date closer to the day so it is easier on your schedule too.',
                  id: 'Paham banget! Lain kali kita tentukan harinya pas sudah dekat aja ya biar lebih fleksibel sama jadwalmu.'
                }
              }
            ]
          }
        ]
      }
    ],
    takeaway: {
      en: 'Warm curiosity creates safety; assumptions often create distance where none existed.',
      id: 'Rasa ingin tahu yang hangat menciptakan rasa aman; asumsi sering memicu jarak yang sebenarnya tidak ada.'
    }
  }
];
