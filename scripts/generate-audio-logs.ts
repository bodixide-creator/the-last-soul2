import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error('GEMINI_API_KEY is missing from environment.');
  process.exit(1);
}

// Audio TTS requires v1beta
const audioAi = new GoogleGenAI({
  apiKey,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface TapeSpec {
  id: string;
  voice: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  styleEn: string;
  styleAr: string;
  textEn: string;
  textAr: string;
}

const TAPES: TapeSpec[] = [
  {
    id: 'log_hospital_01',
    voice: 'Charon',
    styleEn:
      'Exhausted hospital archivist recording late at night on an old magnetic cassette. Quiet, hushed, clinical yet unsettled, slow cadence, slight dread.',
    styleAr:
      'موظف أرشيف مستشفى مرهق يسجّل بصوت خافت في وقت متأخر من الليل على شريط كاسيت قديم. نبرة هادئة متعبة تحمل توترًا مكتومًا وخوفًا خفيًا، بأداء طبيعي شديد الواقعية باللغة العربية الفصحى.',
    textEn:
      '<breath> He stopped answering visitors on the third week. Kept staring at the window... saying it was ten fifteen... even after the clock stopped moving. <sigh>',
    textAr:
      '<breath> توقف عن استقبال الزوار في الأسبوع الثالث... ظل يحدّق في النافذة... ويقول إن الساعة العاشرة والربع... حتى بعد أن توقفت تمامًا. <sigh>',
  },
  {
    id: 'log_street_02',
    voice: 'Kore',
    styleEn:
      'Heartbroken young woman leaving a voicemail at night after waiting in the cold. Trembling voice, restrained tears, gentle ache, intimate and deeply human.',
    styleAr:
      'شابة منكسرة القلب تترك رسالة صوتية مؤلمة ليلًا بعد انتظار طويل. صوتها دافئ يرتجف بحزن مكتوم وعتاب هادئ صادق، تنفّس طبيعي ووقفة مملوءة بالألم، باللغة العربية الفصحى.',
    textEn:
      '<sigh> Kareem... I waited downstairs for forty minutes. <breath> You did not have to fix everything tonight. You just... had to pick up the phone.',
    textAr:
      '<sigh> كريم... انتظرتُك أسفل المنزل أربعين دقيقة. <breath> لم تكن مضطرًا لإصلاح كل شيء الليلة... كان يكفي فقط... أن تجيب.',
  },
  {
    id: 'log_prison_03',
    voice: 'Fenrir',
    styleEn:
      'Haunted young man whispering a private audio diary alone in the dark. Low hollow voice, heavy guilt, quiet self-defense, abruptly cutting off with a sharp intake of breath.',
    styleAr:
      'شاب مثقل بالذنب والوحدة يهمس بملاحظة صوتية سرية في الظلام. صوت منخفض منهك، نبرة ندم ثقيل ومحاولة يائسة لتبرير الصمت، ثم ينقطع فجأة، باللغة العربية الفصحى.',
    textEn:
      '<breath> If I stay quiet, nobody gets hurt. <sigh> If I leave before they do— <gasp>',
    textAr:
      '<breath> إن التزمتُ الصمت... فلن يتأذى أحد. <sigh> إن رحلتُ قبل أن يرحلوا... <gasp>',
  },
  {
    id: 'log_school_04',
    voice: 'Zephyr',
    styleEn:
      'Quiet, fragile, observant young child speaking softly in an empty hallway. Innocent sadness, slow gentle delivery, poignant stillness.',
    styleAr:
      'طفل هادئ رقيق يتحدث بصوت خافت حزين في ممر مدرسة فارغ. براءة مؤثرة، نبرة بطيئة متأملة تحمل وجعًا صغيرًا عميقًا، باللغة العربية الفصحى.',
    textEn:
      'The teacher asked why he drew a door in the middle of the room. <breath> He said... it was so he could leave when it got loud.',
    textAr:
      'سأله المعلم... لمَ رسم بابًا في منتصف الغرفة؟ <breath> أجاب... كي أخرج حين يشتد الضجيج.',
  },
  {
    id: 'log_factory_05',
    voice: 'Fenrir',
    styleEn:
      'Sleepless exhausted man recording a shift log at 2:14 AM. Cracking composure, weary sigh, quiet realization fading into abrupt stop.',
    styleAr:
      'رجل منهك لم ينم يسجّل مذكرة عمل الساعة الثانية والربع فجرًا. صوته متعب متهدّج يكشف بداية انكسار إنكاره، يتنهد بعمق ثم ينقطع التسجيل قبل أن يتم جملته، باللغة العربية الفصحى.',
    textEn:
      '<sigh> Took the double shift again. Mom called twice. <breath> I told myself I was doing this for her... I am not sure I even—',
    textAr:
      '<sigh> أخذتُ نوبتين إضافيتين مجددًا... اتصلت أمي مرتين. <breath> أقنعتُ نفسي أنني أفعل ذلك لأجلها... ولست متأكدًا أنني...',
  },
  {
    id: 'log_drowned_06',
    voice: 'Kore',
    styleEn:
      'Deeply tender, aching love pleading from a fading memory. Warm, luminous, emotional voice slightly breaking with compassion and sorrow.',
    styleAr:
      'صوت حبيبة دافئ من ذكرى غائرة يتوسل بحنان ووجع عميق كي يتوقف عن تعذيب نفسه. أداء إنساني صادق يفيض بالشفقة والحب والأسى، باللغة العربية الفصحى.',
    textEn:
      '<breath> I do not want you to become someone else for me. <sigh> I only want you to stop punishing yourself... and everyone who tries to get close to you.',
    textAr:
      '<breath> لا أريدك أن تصبح شخصًا آخر لأجلي... <sigh> أريدك فقط أن تكفّ عن معاقبة نفسك... وكل من يحاول الاقتراب منك.',
  },
  {
    id: 'log_forest_07',
    voice: 'Kore',
    styleEn:
      'Warm, worried, distant mother calling out lovingly in the rain, like a fading home recording echo. Soft, caring, bittersweet silence at the end.',
    styleAr:
      'صدى صوت أم حنون قلقة تنادي ابنها برقة وحب تحت المطر، وكأنها رسالة قديمة بعيدة من المنزل. دافئ مؤلم يبعث الحنين العميق، باللغة العربية الفصحى.',
    textEn:
      'Tell him we are eating dinner early tonight. <breath> Tell him not to stay out in the rain... <sigh>',
    textAr:
      'أخبروه أننا سنتناول العشاء مبكرًا الليلة... <breath> وأخبروه ألّا يتأخر تحت المطر... <sigh>',
  },
  {
    id: 'log_church_08',
    voice: 'Fenrir',
    styleEn:
      'Raw, humbled, quiet final confession by a weary man who has finally stopped running from the truth. Unhurried, sorrowful clarity, deep closing breath.',
    styleAr:
      'اعتراف أخير صادق وهادئ لرجل أنهكه الهروب فتوقّف أخيرًا أمام الحقيقة. صوت منخفض نقيّ مملوء بالندم والقبول الهادئ وتنهيدة ختامية صادقة، باللغة العربية الفصحى.',
    textEn:
      '<sigh> I kept waiting for someone to say it was not my fault. <breath> I think I always knew... I was asking the wrong question. <sigh>',
    textAr:
      '<sigh> ظللتُ أنتظر من يخبرني أن الخطأ لم يكن خطئي. <breath> وأظن أنني كنت أعلم دائمًا... أنني أطرح السؤال الخطأ. <sigh>',
  },
];

const outDir = path.resolve(process.cwd(), 'public/audio/logs');
fs.mkdirSync(outDir, { recursive: true });

async function generateOne(tape: TapeSpec, lang: 'en' | 'ar'): Promise<void> {
  const outPath = path.join(outDir, `${tape.id}_${lang}.wav`);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 2000) {
    console.log(`SKIP (exists): ${tape.id}_${lang}.wav`);
    return;
  }

  const text = lang === 'ar' ? tape.textAr : tape.textEn;
  const style = lang === 'ar' ? tape.styleAr : tape.styleEn;
  const languageCode = lang === 'ar' ? 'ar-EG' : 'en-US';

  const maxAttempts = 4;
  let useLite = false;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const model = useLite ? 'gemini-3.8-flash-lite-tts' : 'gemini-3.8-flash-tts';
    const cleanText = useLite ? text.replace(/<[^>]+>/g, '').replace(/\s{2,}/g, ' ').trim() : text;
    try {
      const interaction = await audioAi.interactions.create({
        model,
        input: [
          {
            type: 'text',
            text: cleanText,
            annotations: [
              {
                type: 'speech_metadata',
                style,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: languageCode,
              voice: tape.voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        throw new Error('Empty output_audio returned');
      }
      const buf = Buffer.from(audio.data, 'base64');
      if (buf.length < 1000) {
        throw new Error(`Audio buffer unexpectedly small: ${buf.length} bytes`);
      }
      fs.writeFileSync(outPath, buf);
      console.log(`OK (${model}): ${tape.id}_${lang}.wav (${Math.round(buf.length / 1024)} KB)`);
      return;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`Attempt ${attempt}/${maxAttempts} (${model}) failed for ${tape.id}_${lang}: ${msg}`);
      if (!useLite && /429|rate limit|quota/i.test(msg)) {
        useLite = true;
        console.log(`Switching ${tape.id}_${lang} to gemini-3.8-flash-lite-tts...`);
        await new Promise((r) => setTimeout(r, 800));
        continue;
      }
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 2000 * attempt));
      } else {
        throw err;
      }
    }
  }
}

async function main() {
  const jobs: Array<() => Promise<void>> = [];
  for (const t of TAPES) {
    jobs.push(() => generateOne(t, 'ar'));
    jobs.push(() => generateOne(t, 'en'));
  }

  // Run 2 at a time to stay respectful of API concurrency limits while finishing quickly
  const concurrency = 2;
  let nextIdx = 0;
  const workers = Array.from({ length: concurrency }, async () => {
    while (nextIdx < jobs.length) {
      const idx = nextIdx++;
      await jobs[idx]();
    }
  });
  await Promise.all(workers);
  console.log('ALL 16 EMOTIONAL AUDIO TAPES GENERATED SUCCESSFULLY!');
}

main().catch((err) => {
  console.error('GENERATION FAILED:', err);
  process.exit(1);
});
