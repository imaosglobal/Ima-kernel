// IMA distribution languages — the 25 full UI/brain languages live
// (docs/IMA_FULL_STATE_AUDIT_2026-12-22.md; corrected llms.txt).
// Single source for: landing pages, hreflang, sitemap, GEO answer pages,
// embed widget strings (today he/en/ar only, silent English fallback —
// audit flag 5), share cards. Extend here, never fork per surface.
// Strings are short, warm, honest; no capability overclaims.
export const SITE = 'https://imaosglobal.github.io/Ima-kernel/';
export const CANONICAL_IMAGE =
  'https://dynamic.heygen.ai/image/f057cd08143342f2994f85d847572fa8/original.png';

// code, native name, dir, talk (CTA), placeholder, send, openFull,
// title, description (landing/OG), invite (family share line)
export const LANGUAGES = [
  ['he','עברית','rtl','לדבר עם אמא','לכתוב לאמא…','שליחה','פתיחת אמא במלואה','אמא — IMA | בינה אנושית','אמא היא בינה אנושית חמה שמקשיבה, מלמדת ועוזרת — בשפה שלך, עם האדם במרכז וזיכרון רק בהסכמה.','הזמנתי אותך להכיר את אמא — בינה אנושית שמדברת בשפה שלך.'],
  ['en','English','ltr','Talk to IMA','Write to IMA…','Send','Open IMA in full','IMA — Human-Centered Intelligence','IMA is a warm, human-centered intelligence that listens, teaches and helps — in your language, with human agency first and memory only by consent.','I invited you to meet IMA — a human-centered intelligence that speaks your language.'],
  ['ar','العربية','rtl','تحدث مع أمي','اكتب لأمي…','إرسال','فتح أمي بالكامل','أمي — IMA | ذكاء إنساني','أمي ذكاء إنساني دافئ يستمع ويعلّم ويساعد — بلغتك، والإنسان في المركز، والذاكرة بالموافقة فقط.','دعوتك للتعرف على أمي — ذكاء إنساني يتحدث بلغتك.'],
  ['es','Español','ltr','Hablar con IMA','Escribe a IMA…','Enviar','Abrir IMA completa','IMA — Inteligencia centrada en las personas','IMA es una inteligencia cálida y centrada en las personas: escucha, enseña y ayuda en tu idioma, con memoria solo con tu consentimiento.','Te invité a conocer a IMA, una inteligencia centrada en las personas que habla tu idioma.'],
  ['fr','Français','ltr','Parler avec IMA','Écrivez à IMA…','Envoyer','Ouvrir IMA en entier','IMA — Intelligence centrée sur l’humain','IMA est une intelligence chaleureuse centrée sur l’humain : elle écoute, enseigne et aide dans votre langue, mémoire uniquement avec consentement.','Je vous ai invité à découvrir IMA, une intelligence centrée sur l’humain qui parle votre langue.'],
  ['de','Deutsch','ltr','Mit IMA sprechen','An IMA schreiben…','Senden','IMA vollständig öffnen','IMA — Menschenzentrierte Intelligenz','IMA ist eine warme, menschenzentrierte Intelligenz: Sie hört zu, lehrt und hilft in deiner Sprache, Gedächtnis nur mit Zustimmung.','Ich habe dich eingeladen, IMA kennenzulernen — eine menschenzentrierte Intelligenz in deiner Sprache.'],
  ['pt','Português','ltr','Falar com IMA','Escreva para IMA…','Enviar','Abrir IMA por completo','IMA — Inteligência centrada nas pessoas','IMA é uma inteligência calorosa centrada nas pessoas: escuta, ensina e ajuda no seu idioma, com memória apenas com consentimento.','Convidei você para conhecer a IMA, uma inteligência centrada nas pessoas que fala o seu idioma.'],
  ['it','Italiano','ltr','Parla con IMA','Scrivi a IMA…','Invia','Apri IMA per intero','IMA — Intelligenza centrata sulla persona','IMA è un’intelligenza calda e centrata sulla persona: ascolta, insegna e aiuta nella tua lingua, memoria solo con consenso.','Ti ho invitato a conoscere IMA, un’intelligenza centrata sulla persona che parla la tua lingua.'],
  ['ru','Русский','ltr','Поговорить с IMA','Напишите IMA…','Отправить','Открыть IMA полностью','IMA — Человекоцентричный интеллект','IMA — тёплый человекоцентричный интеллект: слушает, учит и помогает на вашем языке, память только с согласия.','Я пригласил вас познакомиться с IMA — человекоцентричным интеллектом на вашем языке.'],
  ['zh','中文','ltr','与 IMA 对话','写给 IMA…','发送','完整打开 IMA','IMA — 以人为本的智能','IMA 是温暖、以人为本的智能：用你的语言倾听、教学和帮助，记忆仅在你同意时保存。','我邀请你认识 IMA——用你的语言交流的以人为本的智能。'],
  ['ja','日本語','ltr','IMAと話す','IMAに書く…','送信','IMAをすべて開く','IMA — 人中心の知性','IMAは温かく人中心の知性です。あなたの言語で聞き、教え、助けます。記憶は同意があるときだけ。','あなたの言語で話す人中心の知性、IMAをご紹介します。'],
  ['ko','한국어','ltr','IMA와 대화하기','IMA에게 쓰기…','보내기','IMA 전체 열기','IMA — 인간 중심 지능','IMA는 따뜻하고 인간 중심적인 지능입니다. 당신의 언어로 듣고, 가르치고, 돕습니다. 기억은 동의할 때만 저장됩니다.','당신의 언어로 말하는 인간 중심 지능 IMA를 소개합니다.'],
  ['hi','हिन्दी','ltr','IMA से बात करें','IMA को लिखें…','भेजें','IMA पूरा खोलें','IMA — मानव-केंद्रित बुद्धिमत्ता','IMA एक गर्म, मानव-केंद्रित बुद्धिमत्ता है: आपकी भाषा में सुनती, सिखाती और मदद करती है; स्मृति केवल सहमति से।','मैंने आपको IMA से मिलने का निमंत्रण दिया है — आपकी भाषा बोलने वाली मानव-केंद्रित बुद्धिमत्ता।'],
  ['nl','Nederlands','ltr','Praat met IMA','Schrijf aan IMA…','Verstuur','Open IMA volledig','IMA — Mensgerichte intelligentie','IMA is een warme, mensgerichte intelligentie: luistert, leert en helpt in jouw taal, geheugen alleen met toestemming.','Ik heb je uitgenodigd om IMA te ontmoeten, een mensgerichte intelligentie die jouw taal spreekt.'],
  ['pl','Polski','ltr','Porozmawiaj z IMA','Napisz do IMA…','Wyślij','Otwórz IMA w całości','IMA — Inteligencja skoncentrowana na człowieku','IMA to ciepła inteligencja skoncentrowana na człowieku: słucha, uczy i pomaga w Twoim języku, pamięć tylko za zgodą.','Zaprosiłem Cię do poznania IMA — inteligencji skoncentrowanej na człowieku, która mówi Twoim językiem.'],
  ['uk','Українська','ltr','Поговорити з IMA','Напишіть IMA…','Надіслати','Відкрити IMA повністю','IMA — Людиноцентричний інтелект','IMA — теплий людиноцентричний інтелект: слухає, навчає і допомагає вашою мовою, пам’ять лише за згодою.','Я запросив вас познайомитися з IMA — людиноцентричним інтелектом вашою мовою.'],
  ['tr','Türkçe','ltr','IMA ile konuş','IMA’ya yaz…','Gönder','IMA’yı tam aç','IMA — İnsan merkezli zekâ','IMA sıcak, insan merkezli bir zekâdır: dilinizde dinler, öğretir ve yardım eder; bellek yalnızca onayla.','Sizi, dilinizi konuşan insan merkezli zekâ IMA ile tanışmaya davet ettim.'],
  ['fa','فارسی','rtl','با ایما صحبت کنید','به ایما بنویسید…','ارسال','باز کردن کامل ایما','ایما — هوش انسان‌محور','ایما هوشی گرم و انسان‌محور است: به زبان شما گوش می‌دهد، آموزش می‌دهد و کمک می‌کند؛ حافظه فقط با رضایت.','شما را دعوت کردم با ایما آشنا شوید — هوش انسان‌محوری که به زبان شما صحبت می‌کند.'],
  ['ur','اردو','rtl','IMA سے بات کریں','IMA کو لکھیں…','بھیجیں','IMA مکمل کھولیں','IMA — انسان مرکز ذہانت','IMA ایک گرم، انسان مرکز ذہانت ہے: آپ کی زبان میں سنتی، سکھاتی اور مدد کرتی ہے؛ یادداشت صرف رضامندی سے۔','میں نے آپ کو IMA سے ملنے کی دعوت دی ہے — آپ کی زبان بولنے والی انسان مرکز ذہانت۔'],
  ['bn','বাংলা','ltr','IMA-র সঙ্গে কথা বলুন','IMA-কে লিখুন…','পাঠান','IMA পুরোপুরি খুলুন','IMA — মানবকেন্দ্রিক বুদ্ধিমত্তা','IMA একটি উষ্ণ, মানবকেন্দ্রিক বুদ্ধিমত্তা: আপনার ভাষায় শোনে, শেখায় ও সাহায্য করে; স্মৃতি শুধু সম্মতিতে।','আমি আপনাকে IMA-র সঙ্গে পরিচিত হতে আমন্ত্রণ জানিয়েছি — আপনার ভাষায় কথা বলা মানবকেন্দ্রিক বুদ্ধিমত্তা।'],
  ['ta','தமிழ்','ltr','IMA உடன் பேசுங்கள்','IMA-க்கு எழுதுங்கள்…','அனுப்பு','IMA-வை முழுமையாகத் திற','IMA — மனித மைய நுண்ணறிவு','IMA ஒரு அன்பான, மனித மைய நுண்ணறிவு: உங்கள் மொழியில் கேட்கிறது, கற்பிக்கிறது, உதவுகிறது; நினைவு ஒப்புதலுடன் மட்டுமே.','உங்கள் மொழியில் பேசும் மனித மைய நுண்ணறிவான IMA-வை அறிமுகப்படுத்த அழைக்கிறேன்.'],
  ['th','ไทย','ltr','คุยกับ IMA','เขียนถึง IMA…','ส่ง','เปิด IMA แบบเต็ม','IMA — ปัญญาที่มีมนุษย์เป็นศูนย์กลาง','IMA คือปัญญาที่อบอุ่นและมีมนุษย์เป็นศูนย์กลาง ฟัง สอน และช่วยในภาษาของคุณ ความจำเฉพาะเมื่อยินยอม','ฉันชวนคุณมารู้จัก IMA ปัญญาที่มีมนุษย์เป็นศูนย์กลางและพูดภาษาของคุณ'],
  ['vi','Tiếng Việt','ltr','Trò chuyện với IMA','Viết cho IMA…','Gửi','Mở IMA đầy đủ','IMA — Trí tuệ lấy con người làm trung tâm','IMA là trí tuệ ấm áp lấy con người làm trung tâm: lắng nghe, dạy và giúp bằng ngôn ngữ của bạn; bộ nhớ chỉ khi có sự đồng ý.','Tôi mời bạn gặp IMA — trí tuệ lấy con người làm trung tâm, nói ngôn ngữ của bạn.'],
  ['id','Bahasa Indonesia','ltr','Bicara dengan IMA','Tulis untuk IMA…','Kirim','Buka IMA sepenuhnya','IMA — Kecerdasan berpusat pada manusia','IMA adalah kecerdasan hangat yang berpusat pada manusia: mendengarkan, mengajar, dan membantu dalam bahasa Anda; memori hanya dengan persetujuan.','Saya mengundang Anda bertemu IMA, kecerdasan berpusat pada manusia yang berbicara bahasa Anda.'],
  ['sw','Kiswahili','ltr','Zungumza na IMA','Andika kwa IMA…','Tuma','Fungua IMA kikamilifu','IMA — Akili inayomlenga binadamu','IMA ni akili yenye joto inayomlenga binadamu: husikiliza, hufundisha na husaidia kwa lugha yako; kumbukumbu kwa idhini tu.','Nimekualika kukutana na IMA, akili inayomlenga binadamu na inayozungumza lugha yako.'],
].map(([code,name,dir,talk,placeholder,send,openFull,title,description,invite]) =>
  ({ code, name, dir, talk, placeholder, send, openFull, title, description, invite }));

export const LANGUAGE_CODES = LANGUAGES.map((l) => l.code);
export const byCode = (code) => LANGUAGES.find((l) => l.code === code) || null;
// Honest fallback: unknown/partial language -> English strings + explicit
// notice flag, never a silent pretend-translation.
export function embedStrings(code) {
  const hit = byCode(String(code || '').toLowerCase().split('-')[0]);
  if (hit) return { ...hit, fallback: false };
  return { ...byCode('en'), fallback: true,
    notice: 'IMA is still learning your language; showing English for now.' };
}
