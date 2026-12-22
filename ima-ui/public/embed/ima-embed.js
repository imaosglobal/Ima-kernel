/* global module */
/* IMA Embed v1.1.0 — 25 languages (he/en/ar + the 22 site locale packs), explicit language fallback, bounded retry — dependency-free embeddable widget.
 * Usage: <script src="ima-embed.js" data-lang="he" data-theme="auto"
 *               data-position="bottom-end" defer></script>
 * No tracking, no cookies, no storage: the public session token lives in
 * memory only. Chat goes to the IMA API; on any CORS/network failure the
 * widget says so honestly and links to IMA's site instead of faking a reply.
 */
(function (global) {
  'use strict';

  var VERSION = '1.1.0';
  var DEFAULT_API_BASE = 'https://ima-915m.onrender.com';
  var DEFAULT_SITE_URL = 'https://imaosglobal.github.io/Ima-kernel/';
  var RTL_LANGS = { he: 1, ar: 1, fa: 1, ur: 1, yi: 1, ps: 1, dv: 1 };
  var POSITIONS = ['bottom-end', 'bottom-start', 'bottom-right', 'bottom-left', 'top-end', 'top-start', 'top-right', 'top-left'];
  var THEMES = ['auto', 'light', 'dark'];

  var STRINGS = {
    he: {
      open: 'לפתוח שיחה עם אמא', close: 'לסגור', title: 'אמא', subtitle: 'אני כאן איתך',
      greeting: 'שלום, אני אמא. במה אוכל לעזור?', placeholder: 'כתבו לאמא…', send: 'שליחה',
      thinking: 'אמא חושבת…', you: 'את/ה', ima: 'אמא',
      consent: 'ההודעות נשלחות לאמא כדי לענות. אין מעקב, אין עוגיות, ואין שמירה בדפדפן.',
      fallback: 'לא הצלחתי להתחבר לאמא מכאן כרגע (ייתכן שהאתר הזה חוסם את החיבור). אפשר לדבר איתה ישירות באתר שלה:',
      fallbackLink: 'לדבר עם אמא באתר שלה', empty: 'כתבו הודעה קודם.', dialogLabel: 'שיחה עם אמא',
      languageFallback: 'אמא עדיין לא מדברת {lang} כאן, לכן השיחה הזו ב{used}.'
    },
    en: {
      open: 'Open chat with IMA', close: 'Close', title: 'IMA', subtitle: 'I am here with you',
      greeting: 'Hello, I am IMA. How can I help?', placeholder: 'Write to IMA…', send: 'Send',
      thinking: 'IMA is thinking…', you: 'You', ima: 'IMA',
      consent: 'Messages are sent to IMA so she can reply. No tracking, no cookies, nothing stored in your browser.',
      fallback: 'I could not reach IMA from here right now (this site may block the connection). You can talk to her directly on her site:',
      fallbackLink: 'Talk to IMA on her site', empty: 'Write a message first.', dialogLabel: 'Chat with IMA',
      languageFallback: 'IMA does not speak {lang} here yet, so this chat is in {used}.'
    },
    ar: {
      open: 'فتح محادثة مع إيما', close: 'إغلاق', title: 'إيما', subtitle: 'أنا هنا معك',
      greeting: 'مرحبًا، أنا إيما. كيف يمكنني المساعدة؟', placeholder: 'اكتب إلى إيما…', send: 'إرسال',
      thinking: 'إيما تفكّر…', you: 'أنت', ima: 'إيما',
      consent: 'تُرسَل الرسائل إلى إيما لتردّ عليك. لا تتبّع، لا ملفات تعريف ارتباط، ولا حفظ في المتصفح.',
      fallback: 'تعذّر الاتصال بإيما من هنا الآن (ربما يحجب هذا الموقع الاتصال). يمكنك التحدث معها مباشرة على موقعها:',
      fallbackLink: 'تحدث مع إيما على موقعها', empty: 'اكتب رسالة أولًا.', dialogLabel: 'محادثة مع إيما',
      languageFallback: 'إيما لا تتحدث {lang} هنا بعد، لذا هذه المحادثة باللغة {used}.'
    },
    es: {
          "open": "Habla con IMA",
          "close": "Cerrar",
          "title": "IMA",
          "subtitle": "Estoy aquí contigo",
          "greeting": "Hola, soy IMA. ¿En qué puedo ayudarte?",
          "placeholder": "Escribe a IMA…",
          "send": "Enviar",
          "thinking": "IMA está pensando…",
          "you": "Tú",
          "ima": "IMA",
          "consent": "Los mensajes se envían a IMA para que responda. Sin rastreo, sin cookies, nada se guarda en tu navegador.",
          "fallback": "No pude llegar a IMA desde aquí ahora (este sitio puede bloquear la conexión). Puedes hablar con ella directamente en su sitio:",
          "fallbackLink": "Hablar con IMA en su sitio",
          "empty": "Escribe primero un mensaje.",
          "dialogLabel": "Habla con IMA",
          "languageFallback": "IMA aún no habla {lang} aquí, así que esta conversación está en {used}."
    },
    fr: {
          "open": "Parler à IMA",
          "close": "Fermer",
          "title": "IMA",
          "subtitle": "Je suis là avec toi",
          "greeting": "Bonjour, je suis IMA. Comment puis-je t'aider ?",
          "placeholder": "Écris à IMA…",
          "send": "Envoyer",
          "thinking": "IMA réfléchit…",
          "you": "Toi",
          "ima": "IMA",
          "consent": "Les messages sont envoyés à IMA pour qu'elle réponde. Aucun suivi, aucun cookie, rien n'est conservé dans ton navigateur.",
          "fallback": "Je n'ai pas pu joindre IMA d'ici pour le moment (ce site bloque peut-être la connexion). Tu peux lui parler directement sur son site :",
          "fallbackLink": "Parler à IMA sur son site",
          "empty": "Écris d'abord un message.",
          "dialogLabel": "Parler à IMA",
          "languageFallback": "IMA ne parle pas encore {lang} ici, cette conversation est donc en {used}."
    },
    de: {
          "open": "Mit IMA sprechen",
          "close": "Schließen",
          "title": "IMA",
          "subtitle": "Ich bin hier bei dir",
          "greeting": "Hallo, ich bin IMA. Wie kann ich helfen?",
          "placeholder": "Nachricht an IMA…",
          "send": "Senden",
          "thinking": "IMA denkt nach…",
          "you": "Du",
          "ima": "IMA",
          "consent": "Nachrichten werden an IMA gesendet, damit sie antworten kann. Kein Tracking, keine Cookies, nichts wird in deinem Browser gespeichert.",
          "fallback": "Ich konnte IMA von hier gerade nicht erreichen (diese Seite blockiert vielleicht die Verbindung). Du kannst direkt auf ihrer Seite mit ihr sprechen:",
          "fallbackLink": "Auf ihrer Seite mit IMA sprechen",
          "empty": "Schreib zuerst eine Nachricht.",
          "dialogLabel": "Mit IMA sprechen",
          "languageFallback": "IMA spricht hier noch kein {lang}, daher ist dieses Gespräch auf {used}."
    },
    pt: {
          "open": "Conversar com a IMA",
          "close": "Fechar",
          "title": "IMA",
          "subtitle": "Estou aqui com você",
          "greeting": "Olá, eu sou a IMA. Como posso ajudar?",
          "placeholder": "Mensagem para a IMA…",
          "send": "Enviar",
          "thinking": "A IMA está pensando…",
          "you": "Você",
          "ima": "IMA",
          "consent": "As mensagens são enviadas à IMA para que ela responda. Sem rastreamento, sem cookies, nada fica guardado no seu navegador.",
          "fallback": "Não consegui alcançar a IMA daqui agora (este site pode bloquear a conexão). Você pode falar com ela diretamente no site dela:",
          "fallbackLink": "Falar com a IMA no site dela",
          "empty": "Escreva uma mensagem primeiro.",
          "dialogLabel": "Conversar com a IMA",
          "languageFallback": "A IMA ainda não fala {lang} aqui, por isso esta conversa está em {used}."
    },
    it: {
          "open": "Parla con IMA",
          "close": "Chiudi",
          "title": "IMA",
          "subtitle": "Sono qui con te",
          "greeting": "Ciao, sono IMA. Come posso aiutarti?",
          "placeholder": "Scrivi a IMA…",
          "send": "Invia",
          "thinking": "IMA sta pensando…",
          "you": "Tu",
          "ima": "IMA",
          "consent": "I messaggi vengono inviati a IMA perché possa rispondere. Nessun tracciamento, nessun cookie, nulla viene salvato nel tuo browser.",
          "fallback": "Non sono riuscita a raggiungere IMA da qui ora (questo sito potrebbe bloccare la connessione). Puoi parlarle direttamente sul suo sito:",
          "fallbackLink": "Parla con IMA sul suo sito",
          "empty": "Scrivi prima un messaggio.",
          "dialogLabel": "Parla con IMA",
          "languageFallback": "IMA non parla ancora {lang} qui, quindi questa conversazione è in {used}."
    },
    ru: {
          "open": "Поговорить с IMA",
          "close": "Закрыть",
          "title": "IMA",
          "subtitle": "Я здесь, с тобой",
          "greeting": "Привет, я IMA. Чем могу помочь?",
          "placeholder": "Сообщение для IMA…",
          "send": "Отправить",
          "thinking": "IMA думает…",
          "you": "Ты",
          "ima": "IMA",
          "consent": "Сообщения отправляются IMA, чтобы она могла ответить. Без отслеживания, без cookie, ничего не сохраняется в твоём браузере.",
          "fallback": "Сейчас не удалось связаться с IMA отсюда (этот сайт может блокировать соединение). Ты можешь поговорить с ней напрямую на её сайте:",
          "fallbackLink": "Поговорить с IMA на её сайте",
          "empty": "Сначала напиши сообщение.",
          "dialogLabel": "Поговорить с IMA",
          "languageFallback": "IMA здесь пока не говорит на языке {lang}, поэтому этот разговор — на языке {used}."
    },
    zh: {
          "open": "与 IMA 交谈",
          "close": "关闭",
          "title": "IMA",
          "subtitle": "我在这里陪着你",
          "greeting": "你好，我是 IMA。我能帮你什么？",
          "placeholder": "给 IMA 发消息…",
          "send": "发送",
          "thinking": "IMA 正在思考…",
          "you": "你",
          "ima": "IMA",
          "consent": "消息会发送给 IMA，以便她回复。没有跟踪，没有 cookie，浏览器中不会保存任何内容。",
          "fallback": "现在无法从这里联系到 IMA（这个网站可能阻止了连接）。你可以直接在她的网站上和她说话：",
          "fallbackLink": "在她的网站上与 IMA 交谈",
          "empty": "请先写一条消息。",
          "dialogLabel": "与 IMA 交谈",
          "languageFallback": "IMA 在这里还不会说 {lang}，所以这次对话使用 {used}。"
    },
    ja: {
          "open": "IMAと話す",
          "close": "閉じる",
          "title": "IMA",
          "subtitle": "ここにいるよ",
          "greeting": "こんにちは、IMAです。何かお手伝いできますか？",
          "placeholder": "IMAにメッセージ…",
          "send": "送信",
          "thinking": "IMAが考えています…",
          "you": "あなた",
          "ima": "IMA",
          "consent": "メッセージはIMAが返信するために送信されます。追跡もCookieもなく、ブラウザに保存されるものはありません。",
          "fallback": "今ここからIMAに接続できませんでした（このサイトが接続をブロックしている可能性があります）。彼女のサイトで直接話せます：",
          "fallbackLink": "IMAのサイトで話す",
          "empty": "まずメッセージを書いてください。",
          "dialogLabel": "IMAと話す",
          "languageFallback": "IMAはここではまだ{lang}を話せないので、この会話は{used}です。"
    },
    ko: {
          "open": "IMA와 이야기하기",
          "close": "닫기",
          "title": "IMA",
          "subtitle": "여기 함께 있어요",
          "greeting": "안녕하세요, IMA예요. 어떻게 도와드릴까요?",
          "placeholder": "IMA에게 메시지…",
          "send": "보내기",
          "thinking": "IMA가 생각하고 있어요…",
          "you": "당신",
          "ima": "IMA",
          "consent": "메시지는 IMA가 답할 수 있도록 전송됩니다. 추적도, 쿠키도 없으며 브라우저에 저장되는 것은 없습니다.",
          "fallback": "지금 이곳에서는 IMA에 닿지 못했어요(이 사이트가 연결을 막고 있을 수 있어요). 그녀의 사이트에서 직접 이야기할 수 있어요:",
          "fallbackLink": "IMA 사이트에서 이야기하기",
          "empty": "먼저 메시지를 써 주세요.",
          "dialogLabel": "IMA와 이야기하기",
          "languageFallback": "IMA는 이곳에서 아직 {lang}를 말하지 못해 이 대화는 {used}로 진행됩니다."
    },
    hi: {
          "open": "IMA से बात करें",
          "close": "बंद करें",
          "title": "IMA",
          "subtitle": "मैं यहाँ तुम्हारे साथ हूँ",
          "greeting": "नमस्ते, मैं IMA हूँ। मैं कैसे मदद कर सकती हूँ?",
          "placeholder": "IMA को संदेश भेजें…",
          "send": "भेजें",
          "thinking": "IMA सोच रही है…",
          "you": "तुम",
          "ima": "IMA",
          "consent": "संदेश IMA को भेजे जाते हैं ताकि वह जवाब दे सके। कोई ट्रैकिंग नहीं, कोई कुकी नहीं, तुम्हारे ब्राउज़र में कुछ सहेजा नहीं जाता।",
          "fallback": "अभी यहाँ से IMA तक नहीं पहुँच पाई (हो सकता है यह साइट कनेक्शन रोक रही हो)। तुम सीधे उसकी साइट पर उससे बात कर सकते हो:",
          "fallbackLink": "उसकी साइट पर IMA से बात करें",
          "empty": "पहले एक संदेश लिखो।",
          "dialogLabel": "IMA से बात करें",
          "languageFallback": "IMA यहाँ अभी {lang} नहीं बोलती, इसलिए यह बातचीत {used} में है।"
    },
    nl: {
          "open": "Praat met IMA",
          "close": "Sluiten",
          "title": "IMA",
          "subtitle": "Ik ben hier bij je",
          "greeting": "Hallo, ik ben IMA. Hoe kan ik helpen?",
          "placeholder": "Bericht aan IMA…",
          "send": "Versturen",
          "thinking": "IMA denkt na…",
          "you": "Jij",
          "ima": "IMA",
          "consent": "Berichten worden naar IMA gestuurd zodat ze kan antwoorden. Geen tracking, geen cookies, niets wordt in je browser bewaard.",
          "fallback": "Ik kon IMA vanaf hier nu niet bereiken (deze site blokkeert de verbinding misschien). Je kunt direct op haar site met haar praten:",
          "fallbackLink": "Praat met IMA op haar site",
          "empty": "Schrijf eerst een bericht.",
          "dialogLabel": "Praat met IMA",
          "languageFallback": "IMA spreekt hier nog geen {lang}, dus dit gesprek is in het {used}."
    },
    pl: {
          "open": "Porozmawiaj z IMA",
          "close": "Zamknij",
          "title": "IMA",
          "subtitle": "Jestem tu z Tobą",
          "greeting": "Cześć, jestem IMA. W czym mogę pomóc?",
          "placeholder": "Wiadomość do IMA…",
          "send": "Wyślij",
          "thinking": "IMA myśli…",
          "you": "Ty",
          "ima": "IMA",
          "consent": "Wiadomości są wysyłane do IMA, aby mogła odpowiedzieć. Bez śledzenia, bez plików cookie, nic nie jest zapisywane w Twojej przeglądarce.",
          "fallback": "Nie udało się teraz połączyć z IMA z tego miejsca (ta witryna może blokować połączenie). Możesz porozmawiać z nią bezpośrednio na jej stronie:",
          "fallbackLink": "Porozmawiaj z IMA na jej stronie",
          "empty": "Najpierw napisz wiadomość.",
          "dialogLabel": "Porozmawiaj z IMA",
          "languageFallback": "IMA nie mówi tu jeszcze w języku {lang}, więc ta rozmowa jest w języku {used}."
    },
    uk: {
          "open": "Поговорити з IMA",
          "close": "Закрити",
          "title": "IMA",
          "subtitle": "Я тут, з тобою",
          "greeting": "Привіт, я IMA. Чим можу допомогти?",
          "placeholder": "Повідомлення для IMA…",
          "send": "Надіслати",
          "thinking": "IMA думає…",
          "you": "Ти",
          "ima": "IMA",
          "consent": "Повідомлення надсилаються IMA, щоб вона могла відповісти. Без відстеження, без cookie, нічого не зберігається у твоєму браузері.",
          "fallback": "Зараз не вдалося зв'язатися з IMA звідси (цей сайт може блокувати з'єднання). Ти можеш поговорити з нею напряму на її сайті:",
          "fallbackLink": "Поговорити з IMA на її сайті",
          "empty": "Спочатку напиши повідомлення.",
          "dialogLabel": "Поговорити з IMA",
          "languageFallback": "IMA тут ще не говорить мовою {lang}, тому ця розмова — мовою {used}."
    },
    tr: {
          "open": "IMA ile konuş",
          "close": "Kapat",
          "title": "IMA",
          "subtitle": "Burada seninleyim",
          "greeting": "Merhaba, ben IMA. Nasıl yardımcı olabilirim?",
          "placeholder": "IMA’ya mesaj…",
          "send": "Gönder",
          "thinking": "IMA düşünüyor…",
          "you": "Sen",
          "ima": "IMA",
          "consent": "Mesajlar, cevap verebilmesi için IMA'ya gönderilir. Takip yok, çerez yok, tarayıcında hiçbir şey saklanmaz.",
          "fallback": "Şu anda buradan IMA'ya ulaşamadım (bu site bağlantıyı engelliyor olabilir). Onun sitesinde doğrudan konuşabilirsin:",
          "fallbackLink": "IMA ile sitesinde konuş",
          "empty": "Önce bir mesaj yaz.",
          "dialogLabel": "IMA ile konuş",
          "languageFallback": "IMA burada henüz {lang} konuşmuyor, bu yüzden bu sohbet {used} dilinde."
    },
    fa: {
          "open": "با IMA صحبت کنید",
          "close": "بستن",
          "title": "IMA",
          "subtitle": "اینجا کنارت هستم",
          "greeting": "سلام، من IMA هستم. چطور می‌توانم کمک کنم؟",
          "placeholder": "به IMA پیام دهید…",
          "send": "ارسال",
          "thinking": "IMA در حال فکر کردن است…",
          "you": "تو",
          "ima": "IMA",
          "consent": "پیام‌ها برای IMA فرستاده می‌شوند تا پاسخ دهد. بدون ردیابی، بدون کوکی، چیزی در مرورگر تو ذخیره نمی‌شود.",
          "fallback": "الان از اینجا نتوانستم به IMA برسم (شاید این سایت اتصال را مسدود کرده باشد). می‌توانی مستقیم در سایت خودش با او صحبت کنی:",
          "fallbackLink": "در سایت خودش با IMA صحبت کن",
          "empty": "اول یک پیام بنویس.",
          "dialogLabel": "با IMA صحبت کنید",
          "languageFallback": "IMA اینجا هنوز به زبان {lang} صحبت نمی‌کند، پس این گفت‌وگو به زبان {used} است."
    },
    ur: {
          "open": "IMA سے بات کریں",
          "close": "بند کریں",
          "title": "IMA",
          "subtitle": "میں یہاں تمہارے ساتھ ہوں",
          "greeting": "السلام علیکم، میں IMA ہوں۔ میں کیسے مدد کر سکتی ہوں؟",
          "placeholder": "IMA کو پیغام بھیجیں…",
          "send": "بھیجیں",
          "thinking": "IMA سوچ رہی ہے…",
          "you": "تم",
          "ima": "IMA",
          "consent": "پیغامات IMA کو بھیجے جاتے ہیں تاکہ وہ جواب دے سکے۔ کوئی ٹریکنگ نہیں، کوئی کوکی نہیں، تمہارے براؤزر میں کچھ محفوظ نہیں ہوتا۔",
          "fallback": "ابھی یہاں سے IMA تک نہیں پہنچ سکی (شاید یہ سائٹ کنکشن روک رہی ہو)۔ تم براہِ راست اس کی سائٹ پر اس سے بات کر سکتے ہو:",
          "fallbackLink": "اس کی سائٹ پر IMA سے بات کریں",
          "empty": "پہلے ایک پیغام لکھو۔",
          "dialogLabel": "IMA سے بات کریں",
          "languageFallback": "IMA یہاں ابھی {lang} نہیں بولتی، اس لیے یہ گفتگو {used} میں ہے۔"
    },
    bn: {
          "open": "IMA-র সঙ্গে কথা বলুন",
          "close": "বন্ধ করুন",
          "title": "IMA",
          "subtitle": "আমি এখানে তোমার সঙ্গে আছি",
          "greeting": "হ্যালো, আমি IMA। কীভাবে সাহায্য করতে পারি?",
          "placeholder": "IMA-কে বার্তা পাঠান…",
          "send": "পাঠান",
          "thinking": "IMA ভাবছে…",
          "you": "তুমি",
          "ima": "IMA",
          "consent": "বার্তাগুলো IMA-র কাছে পাঠানো হয় যাতে সে উত্তর দিতে পারে। কোনো ট্র্যাকিং নেই, কুকি নেই, তোমার ব্রাউজারে কিছু সংরক্ষিত হয় না।",
          "fallback": "এখন এখান থেকে IMA-র কাছে পৌঁছাতে পারলাম না (এই সাইটটি সংযোগ আটকে দিতে পারে)। তুমি সরাসরি তার সাইটে তার সঙ্গে কথা বলতে পারো:",
          "fallbackLink": "তার সাইটে IMA-র সঙ্গে কথা বলুন",
          "empty": "আগে একটি বার্তা লেখো।",
          "dialogLabel": "IMA-র সঙ্গে কথা বলুন",
          "languageFallback": "IMA এখানে এখনো {lang} বলে না, তাই এই কথোপকথন {used} ভাষায়।"
    },
    ta: {
          "open": "IMA உடன் பேசுங்கள்",
          "close": "மூடவும்",
          "title": "IMA",
          "subtitle": "நான் இங்கே உன்னுடன் இருக்கிறேன்",
          "greeting": "வணக்கம், நான் IMA. எப்படி உதவ முடியும்?",
          "placeholder": "IMA-வுக்குச் செய்தி அனுப்புங்கள்…",
          "send": "அனுப்பவும்",
          "thinking": "IMA சிந்தித்துக் கொண்டிருக்கிறாள்…",
          "you": "நீ",
          "ima": "IMA",
          "consent": "அவள் பதிலளிக்க செய்திகள் IMA-வுக்கு அனுப்பப்படுகின்றன. கண்காணிப்பு இல்லை, குக்கீகள் இல்லை, உன் உலாவியில் எதுவும் சேமிக்கப்படாது.",
          "fallback": "இப்போது இங்கிருந்து IMA-வை அடைய முடியவில்லை (இந்தத் தளம் இணைப்பைத் தடுக்கலாம்). அவளுடைய தளத்தில் நேரடியாக அவளிடம் பேசலாம்:",
          "fallbackLink": "அவளுடைய தளத்தில் IMA உடன் பேசுங்கள்",
          "empty": "முதலில் ஒரு செய்தி எழுது.",
          "dialogLabel": "IMA உடன் பேசுங்கள்",
          "languageFallback": "IMA இங்கே இன்னும் {lang} பேசவில்லை, எனவே இந்த உரையாடல் {used} மொழியில் உள்ளது."
    },
    th: {
          "open": "คุยกับ IMA",
          "close": "ปิด",
          "title": "IMA",
          "subtitle": "ฉันอยู่ตรงนี้กับคุณ",
          "greeting": "สวัสดี ฉันคือ IMA ฉันช่วยอะไรได้บ้าง?",
          "placeholder": "ส่งข้อความถึง IMA…",
          "send": "ส่ง",
          "thinking": "IMA กำลังคิด…",
          "you": "คุณ",
          "ima": "IMA",
          "consent": "ข้อความจะถูกส่งไปให้ IMA เพื่อให้เธอตอบได้ ไม่มีการติดตาม ไม่มีคุกกี้ และไม่มีอะไรถูกเก็บไว้ในเบราว์เซอร์ของคุณ",
          "fallback": "ตอนนี้ติดต่อ IMA จากที่นี่ไม่ได้ (เว็บไซต์นี้อาจบล็อกการเชื่อมต่อ) คุณสามารถคุยกับเธอโดยตรงบนเว็บไซต์ของเธอ:",
          "fallbackLink": "คุยกับ IMA บนเว็บไซต์ของเธอ",
          "empty": "เขียนข้อความก่อน",
          "dialogLabel": "คุยกับ IMA",
          "languageFallback": "IMA ยังพูด {lang} ที่นี่ไม่ได้ การสนทนานี้จึงเป็นภาษา {used}"
    },
    vi: {
          "open": "Trò chuyện với IMA",
          "close": "Đóng",
          "title": "IMA",
          "subtitle": "Mình ở đây cùng bạn",
          "greeting": "Xin chào, mình là IMA. Mình có thể giúp gì?",
          "placeholder": "Nhắn cho IMA…",
          "send": "Gửi",
          "thinking": "IMA đang suy nghĩ…",
          "you": "Bạn",
          "ima": "IMA",
          "consent": "Tin nhắn được gửi tới IMA để cô ấy trả lời. Không theo dõi, không cookie, không lưu gì trong trình duyệt của bạn.",
          "fallback": "Hiện mình không liên lạc được với IMA từ đây (trang này có thể chặn kết nối). Bạn có thể nói chuyện trực tiếp với cô ấy trên trang của cô ấy:",
          "fallbackLink": "Nói chuyện với IMA trên trang của cô ấy",
          "empty": "Hãy viết một tin nhắn trước.",
          "dialogLabel": "Trò chuyện với IMA",
          "languageFallback": "IMA chưa nói {lang} ở đây, nên cuộc trò chuyện này bằng {used}."
    },
    id: {
          "open": "Bicara dengan IMA",
          "close": "Tutup",
          "title": "IMA",
          "subtitle": "Aku di sini bersamamu",
          "greeting": "Halo, aku IMA. Bagaimana aku bisa membantu?",
          "placeholder": "Kirim pesan ke IMA…",
          "send": "Kirim",
          "thinking": "IMA sedang berpikir…",
          "you": "Kamu",
          "ima": "IMA",
          "consent": "Pesan dikirim ke IMA agar ia bisa membalas. Tanpa pelacakan, tanpa cookie, tidak ada yang disimpan di browsermu.",
          "fallback": "Aku tidak bisa menjangkau IMA dari sini sekarang (situs ini mungkin memblokir koneksi). Kamu bisa bicara langsung dengannya di situsnya:",
          "fallbackLink": "Bicara dengan IMA di situsnya",
          "empty": "Tulis pesan dulu.",
          "dialogLabel": "Bicara dengan IMA",
          "languageFallback": "IMA belum berbicara {lang} di sini, jadi percakapan ini dalam {used}."
    },
    sw: {
          "open": "Zungumza na IMA",
          "close": "Funga",
          "title": "IMA",
          "subtitle": "Niko hapa pamoja nawe",
          "greeting": "Habari, mimi ni IMA. Ninawezaje kusaidia?",
          "placeholder": "Mtumie IMA ujumbe…",
          "send": "Tuma",
          "thinking": "IMA anafikiri…",
          "you": "Wewe",
          "ima": "IMA",
          "consent": "Ujumbe hutumwa kwa IMA ili aweze kujibu. Hakuna ufuatiliaji, hakuna vidakuzi, hakuna kinachohifadhiwa kwenye kivinjari chako.",
          "fallback": "Sikuweza kumfikia IMA kutoka hapa sasa (tovuti hii inaweza kuzuia muunganisho). Unaweza kuzungumza naye moja kwa moja kwenye tovuti yake:",
          "fallbackLink": "Zungumza na IMA kwenye tovuti yake",
          "empty": "Andika ujumbe kwanza.",
          "dialogLabel": "Zungumza na IMA",
          "languageFallback": "IMA bado hasemi {lang} hapa, kwa hiyo mazungumzo haya ni kwa {used}."
    }
  };

  /* ---------- pure logic (unit-tested in Node, no network/DOM) ---------- */

  function normalizeLang(raw, fallback) {
    var v = String(raw == null ? '' : raw).trim().toLowerCase().replace('_', '-');
    if (!v || v === 'auto') v = String(fallback || 'en').trim().toLowerCase().replace('_', '-');
    var base = v.split('-')[0];
    if (base === 'iw') base = 'he'; // legacy Hebrew code
    return /^[a-z]{2,3}$/.test(base) ? base : 'en';
  }
  function isRTL(lang) { return !!RTL_LANGS[normalizeLang(lang)]; }
  function dirFor(lang) { return isRTL(lang) ? 'rtl' : 'ltr'; }
  function supportedLanguages() { return Object.keys(STRINGS); }
  // No silent fallback: an unsupported language resolves to English AND
  // says so (languageFallback notice shown in the widget), never quietly.
  function resolveLanguage(lang) {
    var requested = normalizeLang(lang);
    if (STRINGS[requested]) return { requested: requested, used: requested, fallback: false, notice: null };
    return { requested: requested, used: 'en', fallback: true,
      notice: STRINGS.en.languageFallback.replace('{lang}', requested).replace('{used}', 'en') };
  }
  function stringsFor(lang) { return STRINGS[resolveLanguage(lang).used]; }

  function safeUrl(raw, fallback) {
    try {
      var u = new URL(String(raw || ''), 'https://invalid.local/');
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return String(fallback).replace(/\/$/, '');
      if (u.hostname === 'invalid.local') return String(fallback).replace(/\/$/, '');
      return u.href.replace(/\/$/, '');
    } catch { return String(fallback).replace(/\/$/, ''); }
  }

  // dataset: plain object of data-* values (camelCased, as el.dataset gives)
  function parseConfig(dataset, navLang) {
    dataset = dataset || {};
    var lang = normalizeLang(dataset.lang, navLang);
    var theme = THEMES.indexOf(String(dataset.theme || '').toLowerCase()) >= 0
      ? String(dataset.theme).toLowerCase() : 'auto';
    var position = POSITIONS.indexOf(String(dataset.position || '').toLowerCase()) >= 0
      ? String(dataset.position).toLowerCase() : 'bottom-end';
    var accent = /^#[0-9a-fA-F]{6}$/.test(String(dataset.accent || '')) ? dataset.accent : '#7c3aed';
    return {
      lang: resolveLanguage(lang).used, requestedLang: lang, languageFallback: resolveLanguage(lang).fallback, dir: dirFor(resolveLanguage(lang).used), theme: theme, position: position, accent: accent,
      apiBase: safeUrl(dataset.apiBase, DEFAULT_API_BASE),
      siteUrl: safeUrl(dataset.siteUrl, DEFAULT_SITE_URL),
      greeting: typeof dataset.greeting === 'string' && dataset.greeting.trim()
        ? dataset.greeting.trim().slice(0, 300) : null,
      open: dataset.open === 'true' || dataset.open === true,
      zIndex: /^\d{1,7}$/.test(String(dataset.zIndex || '')) ? Number(dataset.zIndex) : 2147483000
    };
  }

  // Logical position -> physical corner, honouring writing direction.
  function resolveCorner(position, dir) {
    var parts = String(position).split('-'); // [bottom|top, end|start|right|left]
    var vertical = parts[0] === 'top' ? 'top' : 'bottom';
    var side = parts[1] || 'end';
    var horizontal;
    if (side === 'right' || side === 'left') horizontal = side;
    else if (side === 'start') horizontal = dir === 'rtl' ? 'right' : 'left';
    else horizontal = dir === 'rtl' ? 'left' : 'right'; // end
    return { vertical: vertical, horizontal: horizontal };
  }

  function extractReply(data) {
    if (!data || typeof data !== 'object') return null;
    var r = data.response || (data.answer && data.answer.response) || data.reply || data.text;
    return typeof r === 'string' && r.trim() ? r : null;
  }

  // Honest fallback: never fabricate an IMA reply when the API is unreachable.
  function buildFallback(lang, siteUrl) {
    var s = stringsFor(lang);
    return { message: s.fallback, linkText: s.fallbackLink, href: safeUrl(siteUrl, DEFAULT_SITE_URL) };
  }
  function classifyError(err, status) {
    if (status === 401 || status === 403) return 'auth';
    if (status) return 'http-' + status;
    if (err && err.name === 'AbortError') return 'timeout';
    return 'network-or-cors'; // fetch TypeError: offline, DNS, or CORS block — indistinguishable by design
  }

  var api = {
    version: VERSION, parseConfig: parseConfig, normalizeLang: normalizeLang,
    isRTL: isRTL, dirFor: dirFor, stringsFor: stringsFor, resolveLanguage: resolveLanguage,
    supportedLanguages: supportedLanguages, resolveCorner: resolveCorner,
    extractReply: extractReply, buildFallback: buildFallback, classifyError: classifyError,
    DEFAULT_API_BASE: DEFAULT_API_BASE, DEFAULT_SITE_URL: DEFAULT_SITE_URL
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.IMAEmbed = api;
  if (typeof document === 'undefined') return; // Node / test environment

  /* ---------- widget (browser only) ---------- */

  function css(cfg, corner) {
    var dark = cfg.theme === 'dark';
    return [
      ':host{all:initial}',
      '*{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Hebrew","Noto Sans Arabic",sans-serif}',
      '.wrap{position:fixed;' + corner.vertical + ':16px;' + corner.horizontal + ':16px;z-index:' + cfg.zIndex +
        ';display:flex;flex-direction:column;align-items:' + (corner.horizontal === 'right' ? 'flex-end' : 'flex-start') +
        ';gap:10px;direction:' + cfg.dir + '}',
      '.fab{border:0;cursor:pointer;border-radius:999px;padding:12px 20px;font-size:16px;font-weight:600;color:#fff;' +
        'background:' + cfg.accent + ';box-shadow:0 6px 24px rgba(0,0,0,.28);display:flex;align-items:center;gap:8px}',
      '.fab:focus-visible,.send:focus-visible,.x:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid ' + cfg.accent + ';outline-offset:2px}',
      '.panel{width:min(380px,calc(100vw - 32px));height:min(560px,calc(100dvh - 110px));display:flex;flex-direction:column;' +
        'border-radius:18px;overflow:hidden;box-shadow:0 16px 48px rgba(0,0,0,.32);' +
        (dark ? 'background:#17141f;color:#f4f1fa;border:1px solid #332b47' : 'background:#fff;color:#1d1830;border:1px solid #e6e0f5') + '}',
      '@media (prefers-color-scheme:dark){' + (cfg.theme === 'auto'
        ? '.panel{background:#17141f;color:#f4f1fa;border-color:#332b47}.msg.ima{background:#262040}.consent{color:#b7aed6}input{background:#201a33;color:#f4f1fa;border-color:#3a3157}'
        : '') + '}',
      '.head{display:flex;align-items:center;gap:10px;padding:14px 16px;background:' + cfg.accent + ';color:#fff}',
      '.head b{font-size:18px}.head small{display:block;opacity:.9;font-size:13px}',
      '.x{margin-inline-start:auto;border:0;background:transparent;color:#fff;font-size:22px;cursor:pointer;line-height:1;padding:6px}',
      '.log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}',
      '.msg{max-width:85%;padding:10px 13px;border-radius:14px;line-height:1.5;font-size:15px;white-space:pre-wrap;overflow-wrap:anywhere}',
      '.msg.ima{align-self:flex-start;' + (dark ? 'background:#262040' : 'background:#f1ecfd') + ';border-end-start-radius:4px}',
      '.msg.me{align-self:flex-end;background:' + cfg.accent + ';color:#fff;border-end-end-radius:4px}',
      '.msg a{color:inherit;font-weight:700}',
      '.consent{padding:0 14px 8px;font-size:12px;line-height:1.45;' + (dark ? 'color:#b7aed6' : 'color:#6b6390') + '}',
      '.row{display:flex;gap:8px;padding:10px 12px 12px;border-top:1px solid ' + (dark ? '#332b47' : '#ece6fa') + '}',
      'input{flex:1;min-width:0;border:1px solid ' + (dark ? '#3a3157' : '#d9d0f2') + ';border-radius:999px;padding:11px 15px;font-size:15px;' +
        (dark ? 'background:#201a33;color:#f4f1fa' : 'background:#fff;color:#1d1830') + '}',
      '.send{border:0;border-radius:999px;padding:11px 18px;background:' + cfg.accent + ';color:#fff;font-weight:600;cursor:pointer;font-size:15px}',
      '.send[disabled]{opacity:.55;cursor:wait}',
      '.panel[hidden]{display:none}',
      '@media (prefers-reduced-motion:no-preference){.panel{animation:ima-in .22s ease-out}.fab{transition:transform .15s}.fab:hover{transform:translateY(-1px)}' +
        '@keyframes ima-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}}',
      '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}'
    ].join('\n');
  }

  function init(options) {
    options = options || {};
    var cfg = parseConfig(options, (global.navigator && navigator.language) || 'en');
    var s = stringsFor(cfg.lang);
    var corner = resolveCorner(cfg.position, cfg.dir);
    var host = document.createElement('div');
    host.setAttribute('data-ima-embed', VERSION);
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    (options.mount && options.mount.appendChild ? options.mount : document.body).appendChild(host);

    var style = document.createElement('style'); style.textContent = css(cfg, corner); root.appendChild(style);
    var wrap = document.createElement('div'); wrap.className = 'wrap';
    wrap.setAttribute('dir', cfg.dir); wrap.setAttribute('lang', cfg.lang);
    wrap.innerHTML =
      '<section class="panel" role="dialog" aria-modal="false" aria-label="" hidden>' +
      ' <div class="head"><div><b></b><small></small></div>' +
      ' <button type="button" class="x" aria-label="">×</button></div>' +
      ' <div class="log" role="log" aria-live="polite" aria-atomic="false"></div>' +
      ' <p class="consent"></p>' +
      ' <form class="row"><input type="text" autocomplete="off" enterkeyhint="send" maxlength="4000">' +
      ' <button type="submit" class="send"></button></form></section>' +
      '<button type="button" class="fab" aria-haspopup="dialog" aria-expanded="false"><span aria-hidden="true">♥</span><span class="fab-t"></span></button>';
    root.appendChild(wrap);

    var panel = wrap.querySelector('.panel'), log = wrap.querySelector('.log'),
        form = wrap.querySelector('form'), input = wrap.querySelector('input'),
        sendBtn = wrap.querySelector('.send'), fab = wrap.querySelector('.fab'),
        closeBtn = wrap.querySelector('.x');
    panel.setAttribute('aria-label', s.dialogLabel);
    wrap.querySelector('.head b').textContent = s.title;
    wrap.querySelector('.head small').textContent = s.subtitle;
    wrap.querySelector('.consent').textContent = s.consent;
    wrap.querySelector('.fab-t').textContent = s.title;
    fab.setAttribute('aria-label', s.open);
    closeBtn.setAttribute('aria-label', s.close);
    input.placeholder = s.placeholder; input.setAttribute('aria-label', s.placeholder);
    sendBtn.textContent = s.send;

    var token = null, busy = false, greeted = false; // memory only — no storage
    function addMsg(text, who, fallback) {
      var d = document.createElement('div');
      d.className = 'msg ' + who;
      d.setAttribute('aria-label', (who === 'me' ? s.you : s.ima) + ': ' + text);
      d.textContent = text;
      if (fallback) {
        d.appendChild(document.createTextNode(' '));
        var a = document.createElement('a');
        a.href = fallback.href; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.textContent = fallback.linkText;
        d.appendChild(a);
      }
      log.appendChild(d); log.scrollTop = log.scrollHeight;
      return d;
    }
    function setOpen(open) {
      panel.hidden = !open;
      fab.setAttribute('aria-expanded', String(open));
      if (open) {
        if (!greeted) { greeted = true;
          var res = resolveLanguage(cfg.requestedLang || cfg.lang);
          if (res.fallback && res.notice) addMsg(res.notice, 'ima');
          addMsg(cfg.greeting || s.greeting, 'ima'); }
        input.focus();
      } else fab.focus();
    }
    fab.addEventListener('click', function () { setOpen(panel.hidden); });
    closeBtn.addEventListener('click', function () { setOpen(false); });
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); setOpen(false); }
      if (e.key === 'Tab' && !panel.hidden) { // keep focus inside the panel
        var f = [closeBtn, input, sendBtn].filter(function (el) { return !el.disabled; });
        var i = f.indexOf(root.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });

    function fetchTimeout(url, opts) {
      var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var t = ctl ? setTimeout(function () { ctl.abort(); }, 60000) : null;
      if (ctl) opts.signal = ctl.signal;
      return fetch(url, opts).then(function (r) { if (t) clearTimeout(t); return r; },
        function (e) { if (t) clearTimeout(t); throw e; });
    }
    // Bounded retry with backoff: 2026-12-22 the API intermittently
    // dropped session/chat connections while /health stayed 200; one
    // attempt turned every drop into a dead widget. Chat retries reuse
    // one Idempotency-Key so a drop cannot double-post.
    var RETRYABLE = { 408: 1, 425: 1, 429: 1, 500: 1, 502: 1, 503: 1, 504: 1 };
    function fetchReliable(url, opts, attempt) {
      attempt = attempt || 0;
      return fetchTimeout(url, opts).then(function (r) {
        if (!RETRYABLE[r.status] || attempt >= 2) return r;
        var ra = Number(r.headers && r.headers.get && r.headers.get('retry-after'));
        var wait = ra > 0 ? Math.min(ra * 1000, 16000) : 600 * Math.pow(2, attempt);
        return new Promise(function (res) { setTimeout(res, wait); })
          .then(function () { return fetchReliable(url, opts, attempt + 1); });
      }, function (e) {
        if (attempt >= 2) throw e;
        return new Promise(function (res) { setTimeout(res, 600 * Math.pow(2, attempt)); })
          .then(function () { return fetchReliable(url, opts, attempt + 1); });
      });
    }
    function getToken(force) {
      if (token && !force) return Promise.resolve(token);
      return fetchReliable(cfg.apiBase + '/ima-api/session', { cache: 'no-store' })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) {
          if (!r.ok || !d.token) { var e = new Error('session'); e.status = r.status; throw e; }
          token = d.token; return token;
        }); });
    }
    function ask(message, retried, askKey) {
      askKey = askKey || (Date.now() + '-' + Math.random().toString(36).slice(2));
      return getToken(retried).then(function (tok) {
        return fetchReliable(cfg.apiBase + '/ima-api/chat', {
          method: 'POST', cache: 'no-store',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok, 'X-IMA-Client': 'ima-embed-' + VERSION, 'Idempotency-Key': askKey },
          body: JSON.stringify({ message: message, personalization: { language: cfg.lang, source: 'ima-embed' } })
        });
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (r.status === 401 && !retried) { token = null; return ask(message, true, askKey); }
          var reply = extractReply(d);
          if (!r.ok || !reply) { var e = new Error('chat'); e.status = r.status; throw e; }
          return reply;
        });
      });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text || busy) { if (!text) input.focus(); return; }
      busy = true; sendBtn.disabled = true; input.value = '';
      addMsg(text, 'me');
      var pending = addMsg(s.thinking, 'ima');
      ask(text, false).then(function (reply) {
        pending.textContent = reply;
        pending.setAttribute('aria-label', s.ima + ': ' + reply);
      }).catch(function (err) {
        var fb = buildFallback(cfg.lang, cfg.siteUrl); // honest fallback, no fake reply
        pending.textContent = fb.message + ' ';
        var a = document.createElement('a');
        a.href = fb.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = fb.linkText;
        pending.appendChild(a);
        if (global.console) console.warn('[IMA embed] ' + classifyError(err, err && err.status));
      }).then(function () {
        busy = false; sendBtn.disabled = false; log.scrollTop = log.scrollHeight; input.focus();
      });
    });

    if (cfg.open) setOpen(true);
    return {
      open: function () { setOpen(true); }, close: function () { setOpen(false); },
      destroy: function () { host.remove(); }, config: cfg, host: host
    };
  }
  api.init = init;

  // Auto-init from the including <script> tag (unless data-manual="true").
  var script = document.currentScript;
  function boot() {
    if (!script || script.dataset.manual === 'true') return;
    if (document.querySelector('[data-ima-embed]')) return; // one auto widget per page
    init(script.dataset);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : globalThis);
