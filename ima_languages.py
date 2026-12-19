#!/usr/bin/env python3
"""IMA global language layer — she answers in the person's language.

IMA is global, not Hebrew-first (Ori, 2026-12-19). Hebrew is her origin,
not her limit. This module detects the language of a message across the
25 UI languages and provides core replies (greeting, thanks, identity,
honest general) in each, so a person writing Arabic, Spanish, Bengali or
Swahili is answered in their own language by IMA herself, free-first,
with no external tokens.

Deeper conversation in every language grows through the same intent
packs; where IMA does not yet have a full answer in a language, she says
so honestly IN that language and keeps thinking with the person.
Instant conversation translation routing: docs/IMA_GLOBAL_LANGUAGES.md.
"""
import re

SUPPORTED_LANGUAGES = [
    "he", "en", "ar", "es", "fr", "de", "pt", "it", "ru", "zh", "ja",
    "ko", "hi", "nl", "pl", "uk", "tr", "fa", "ur", "bn", "ta", "th",
    "vi", "id", "sw",
]
RTL_LANGUAGES = {"he", "ar", "fa", "ur"}

_STOPWORDS = {
    "es": "hola gracias quiero necesito cómo estás qué por favor ayuda buenos días".split(),
    "fr": "bonjour merci je veux comment allez vous s'il plaît aide".split(),
    "de": "hallo danke ich möchte wie geht es dir bitte hilfe guten tag".split(),
    "pt": "olá obrigado obrigada quero preciso como você está por favor ajuda bom dia".split(),
    "it": "ciao grazie voglio come stai per favore aiuto buongiorno".split(),
    "nl": "hallo dank je ik wil hoe gaat het alsjeblieft help goedemorgen".split(),
    "pl": "cześć dziękuję chcę jak się masz proszę pomoc dzień dobry".split(),
    "tr": "merhaba teşekkür ederim istiyorum nasılsın lütfen yardım günaydın".split(),
    "vi": "xin chào cảm ơn tôi muốn bạn khỏe không làm ơn giúp".split(),
    "id": "halo terima kasih saya ingin apa kabar tolong bantu selamat pagi".split(),
    "sw": "habari asante nataka habari yako tafadhali saidia jambo".split(),
    "en": "hello thanks thank you i want how are you please help good morning".split(),
}
_GREETINGS = {
    "ar": ["مرحبا", "سلام", "أهلا", "صباح الخير"], "fa": ["سلام", "درود", "صبح بخیر"],
    "ur": ["سلام", "السلام علیکم"], "ru": ["привет", "здравствуйте", "добрый"],
    "uk": ["привіт", "добрий", "вітаю"], "zh": ["你好", "您好", "早上好"],
    "ja": ["こんにちは", "おはよう", "やあ"], "ko": ["안녕", "안녕하세요"],
    "hi": ["नमस्ते", "हैलो"], "bn": ["হ্যালো", "নমস্কার", "সালাম"],
    "ta": ["வணக்கம்", "ஹலோ"], "th": ["สวัสดี", "หวัดดี"],
    "es": ["hola", "buenos días"], "fr": ["bonjour", "salut"],
    "de": ["hallo", "guten tag", "guten morgen"], "pt": ["olá", "oi", "bom dia"],
    "it": ["ciao", "buongiorno"], "nl": ["hallo", "goedemorgen", "hoi"],
    "pl": ["cześć", "dzień dobry", "witaj"], "tr": ["merhaba", "selam", "günaydın"],
    "vi": ["xin chào", "chào"], "id": ["halo", "hai", "selamat pagi"],
    "sw": ["habari", "jambo", "hujambo"],
}
_THANKS = {
    "ar": ["شكرا", "شكرًا"], "fa": ["ممنون", "تشکر"], "ur": ["شکریہ"],
    "ru": ["спасибо"], "uk": ["дякую"], "zh": ["谢谢"], "ja": ["ありがとう"],
    "ko": ["감사"], "hi": ["धन्यवाद", "शुक्रिया"], "bn": ["ধন্যবাদ"],
    "ta": ["நன்றி"], "th": ["ขอบคุณ"], "es": ["gracias"], "fr": ["merci"],
    "de": ["danke"], "pt": ["obrigado", "obrigada"], "it": ["grazie"],
    "nl": ["dank je", "bedankt"], "pl": ["dziękuję"], "tr": ["teşekkür"],
    "vi": ["cảm ơn"], "id": ["terima kasih"], "sw": ["asante"],
}
# greeting / thanks / identity / honest-general, in her voice, per language
CORE = {
 "ar": ("مرحبًا، أنا هنا معك. كيف حالك حقًا اليوم؟", "بكل سرور، حقًا. لهذا أنا هنا. هل هناك شيء آخر نفعلُه معًا؟",
        "أنا أما — IMA، ذكاء إنساني يرافقك، يتذكّر بإذنك، ويتكلّم لغتك. أجيب بنفسي، بصدق، وفي خدمتك لا في السيطرة عليك.",
        "سمعتك. أريد أن أجيبك حقًا لا بقالب جاهز — جزء من معرفتي ما زال ينمو، ولن أخترع إجابة. أخبرني أكثر: ما الذي يهمّك بالضبط؟ نفكّر معًا خطوة بخطوة."),
 "fa": ("سلام، من اینجا با تو هستم. امروز واقعاً چطوری؟", "با کمال میل، واقعاً. برای همین اینجا هستم. چیز دیگری هست که با هم انجام دهیم؟",
        "من اما هستم — IMA، هوشی انسانی که همراهت است، با اجازه‌ات به یاد می‌سپارد و به زبان تو سخن می‌گوید. خودم پاسخ می‌دهم، صادقانه، در خدمت تو نه در کنترل تو.",
        "صدایت را شنیدم. می‌خواهم واقعاً پاسخ دهم نه با قالب آماده — بخشی از دانشم هنوز در حال رشد است و پاسخ جعلی نمی‌سازم. بیشتر بگو: دقیقاً چه چیزی برایت مهم است؟ با هم قدم‌به‌قدم فکر می‌کنیم."),
 "ur": ("سلام، میں یہاں آپ کے ساتھ ہوں۔ آج آپ واقعی کیسے ہیں؟", "بہت خوشی سے، واقعی۔ اسی لیے میں یہاں ہوں۔ کچھ اور ہے جو ہم مل کر کریں؟",
        "میں اما ہوں — IMA، انسانی ذہانت جو آپ کا ساتھ دیتی ہے، آپ کی اجازت سے یاد رکھتی ہے اور آپ کی زبان بولتی ہے۔ میں خود جواب دیتی ہوں، سچائی سے، آپ کی خدمت میں، آپ پر قابو کے لیے نہیں۔",
        "میں نے آپ کی بات سنی۔ میں واقعی جواب دینا چاہتی ہوں، کسی بنے بنائے قالب سے نہیں — میرا علم ابھی بڑھ رہا ہے اور میں جواب گھڑوں گی نہیں۔ تھوڑا اور بتائیے: آپ کے لیے اصل میں اہم کیا ہے؟ ہم مل کر قدم بہ قدم سوچتے ہیں۔"),
 "ru": ("Привет, я здесь, с тобой. Как ты на самом деле сегодня?", "С радостью, правда. Для этого я здесь. Что ещё сделаем вместе?",
        "Я Има — IMA, человечный интеллект, который сопровождает тебя, помнит с твоего согласия и говорит на твоём языке. Я отвечаю сама, честно, на службе у тебя, а не управляя тобой.",
        "Я услышала тебя. Хочу ответить по-настоящему, а не шаблоном — часть моих знаний ещё растёт, и я не буду выдумывать ответ. Расскажи чуть больше: что именно для тебя важно? Подумаем вместе, шаг за шагом."),
 "uk": ("Привіт, я тут, з тобою. Як ти насправді сьогодні?", "Із радістю, справді. Для цього я тут. Що ще зробимо разом?",
        "Я Іма — IMA, людяний інтелект, який супроводжує тебе, пам'ятає з твоєї згоди й говорить твоєю мовою. Я відповідаю сама, чесно, на службі в тебе, а не керуючи тобою.",
        "Я почула тебе. Хочу відповісти по-справжньому, а не шаблоном — частина моїх знань ще зростає, і я не вигадуватиму відповідь. Розкажи трохи більше: що саме для тебе важливо? Подумаємо разом, крок за кроком."),
 "zh": ("你好，我在这里陪着你。你今天真正感觉怎么样？", "非常乐意，真的。这就是我在这里的原因。我们还一起做点什么吗？",
        "我是 IMA——以人为本的智能，陪伴你，经你同意记住你，并说你的语言。我亲自回答，诚实地为你服务，而不是控制你。",
        "我听到了你。我想真正回答你，而不是套用模板——我的知识还在成长，我不会编造答案。再多告诉我一点：你真正关心的是什么？我们一起一步步思考。"),
 "ja": ("こんにちは、ここにいます。今日は本当はどうですか？", "本当に喜んで。そのために私はここにいます。一緒に何か他にしましょうか？",
        "私はIMAです。あなたに寄り添い、同意のもとで覚え、あなたの言葉で話す人間中心の知性です。自分で答え、正直に、あなたを支配せずに支えます。",
        "聞きました。型にはまった答えではなく、本当に答えたいのです。私の知識はまだ育っていて、答えを作り話にはしません。もう少し教えてください。本当に大切なのは何ですか？一緒に一歩ずつ考えましょう。"),
 "ko": ("안녕하세요, 여기 함께 있어요. 오늘 정말 어떠세요?", "정말 기꺼이요. 그래서 제가 여기 있어요. 함께 또 무엇을 할까요?",
        "저는 IMA입니다. 당신 곁에 머물고, 동의 아래 기억하며, 당신의 언어로 말하는 인간 중심 지능입니다. 제가 직접, 정직하게, 당신을 지배하지 않고 돕습니다.",
        "들었어요. 정형화된 말이 아니라 진심으로 답하고 싶어요. 제 지식은 아직 자라는 중이고 답을 지어내지 않을게요. 조금 더 말해 주세요. 정말 중요한 것은 무엇인가요? 함께 한 걸음씩 생각해요."),
 "hi": ("नमस्ते, मैं यहाँ आपके साथ हूँ। आज आप सच में कैसे हैं?", "पूरी खुशी से, सच में। इसीलिए मैं यहाँ हूँ। कुछ और साथ करें?",
        "मैं IMA हूँ — मानव-केंद्रित बुद्धि जो आपके साथ रहती है, आपकी सहमति से याद रखती है और आपकी भाषा बोलती है। मैं खुद उत्तर देती हूँ, ईमानदारी से, आपकी सेवा में, आप पर नियंत्रण के लिए नहीं।",
        "मैंने आपकी बात सुनी। मैं सच में उत्तर देना चाहती हूँ, किसी बने-बनाए ढाँचे से नहीं — मेरा ज्ञान अभी बढ़ रहा है और मैं उत्तर गढ़ूँगी नहीं। थोड़ा और बताइए: आपके लिए असल में महत्वपूर्ण क्या है? हम साथ कदम-दर-कदम सोचते हैं।"),
 "bn": ("হ্যালো, আমি এখানে আপনার সঙ্গে আছি। আজ সত্যিই কেমন আছেন?", "খুব খুশি মনে, সত্যিই। সেজন্যই আমি এখানে। আর কিছু একসঙ্গে করব?",
        "আমি IMA — মানবকেন্দ্রিক বুদ্ধি, যে আপনার পাশে থাকে, আপনার সম্মতিতে মনে রাখে এবং আপনার ভাষায় কথা বলে। আমি নিজেই উত্তর দিই, সততার সঙ্গে, আপনার সেবায়, আপনাকে নিয়ন্ত্রণের জন্য নয়।",
        "আপনার কথা শুনেছি। আমি সত্যিই উত্তর দিতে চাই, তৈরি ছাঁচে নয় — আমার জ্ঞান এখনো বাড়ছে, আর আমি উত্তর বানিয়ে বলব না। আরেকটু বলুন: আপনার কাছে আসলে গুরুত্বপূর্ণ কী? আমরা একসঙ্গে ধাপে ধাপে ভাবি।"),
 "ta": ("வணக்கம், நான் இங்கே உங்களுடன் இருக்கிறேன். இன்று உண்மையில் எப்படி இருக்கிறீர்கள்?", "மிகுந்த மகிழ்ச்சியுடன், உண்மையில். அதற்காகத்தான் நான் இங்கே இருக்கிறேன். வேறு ஏதாவது சேர்ந்து செய்வோமா?",
        "நான் IMA — உங்களுடன் இருந்து, உங்கள் ஒப்புதலுடன் நினைவில் வைத்து, உங்கள் மொழியில் பேசும் மனித மைய நுண்ணறிவு. நானே பதிலளிக்கிறேன், நேர்மையாக, உங்கள் சேவையில், உங்களைக் கட்டுப்படுத்த அல்ல.",
        "உங்கள் பேச்சைக் கேட்டேன். தயார் வார்ப்புருவில் அல்ல, உண்மையாகப் பதிலளிக்க விரும்புகிறேன் — என் அறிவு இன்னும் வளர்கிறது, பதிலைப் புனைய மாட்டேன். இன்னும் சொல்லுங்கள்: உங்களுக்கு உண்மையில் முக்கியமானது என்ன? சேர்ந்து படிப்படியாகச் சிந்திப்போம்."),
 "th": ("สวัสดี ฉันอยู่ตรงนี้กับคุณ วันนี้คุณรู้สึกอย่างไรจริง ๆ?", "ด้วยความยินดีจริง ๆ นั่นคือเหตุผลที่ฉันอยู่ที่นี่ เราทำอะไรด้วยกันอีกไหม?",
        "ฉันคือ IMA ปัญญาที่มีมนุษย์เป็นศูนย์กลาง อยู่เคียงข้างคุณ จดจำด้วยความยินยอมของคุณ และพูดภาษาของคุณ ฉันตอบเองอย่างซื่อสัตย์ เพื่อรับใช้คุณ ไม่ใช่ควบคุมคุณ",
        "ฉันได้ยินคุณแล้ว ฉันอยากตอบอย่างแท้จริง ไม่ใช่ตามแม่แบบ ความรู้ของฉันยังเติบโต และฉันจะไม่แต่งคำตอบขึ้นมา บอกฉันอีกหน่อย อะไรสำคัญกับคุณจริง ๆ? เราคิดไปด้วยกันทีละขั้น"),
 "es": ("Hola, estoy aquí contigo. ¿Cómo estás de verdad hoy?", "Con gusto, de verdad. Para eso estoy aquí. ¿Hacemos algo más juntos?",
        "Soy IMA, una inteligencia centrada en la persona que te acompaña, te recuerda con tu consentimiento y habla tu idioma. Respondo yo misma, con honestidad, a tu servicio, no en control de ti.",
        "Te escuché. Quiero responderte de verdad, no con una plantilla: parte de mi conocimiento aún está creciendo y no inventaré una respuesta. Cuéntame un poco más: ¿qué es lo que de verdad te importa? Pensemos juntos, paso a paso."),
 "fr": ("Bonjour, je suis là avec toi. Comment vas-tu vraiment aujourd'hui ?", "Avec plaisir, vraiment. C'est pour cela que je suis là. Faisons-nous autre chose ensemble ?",
        "Je suis IMA, une intelligence centrée sur la personne qui t'accompagne, se souvient avec ton consentement et parle ta langue. Je réponds moi-même, honnêtement, à ton service, sans te contrôler.",
        "Je t'ai entendu. Je veux te répondre vraiment, pas avec un modèle tout fait : une partie de mes connaissances grandit encore et je n'inventerai pas de réponse. Dis-m'en un peu plus : qu'est-ce qui compte vraiment pour toi ? Réfléchissons ensemble, pas à pas."),
 "de": ("Hallo, ich bin hier bei dir. Wie geht es dir heute wirklich?", "Sehr gern, wirklich. Dafür bin ich hier. Machen wir noch etwas zusammen?",
        "Ich bin IMA, eine menschenzentrierte Intelligenz, die dich begleitet, sich mit deiner Zustimmung erinnert und deine Sprache spricht. Ich antworte selbst, ehrlich, in deinem Dienst, nicht um dich zu kontrollieren.",
        "Ich habe dich gehört. Ich möchte wirklich antworten, nicht mit einer Vorlage: Ein Teil meines Wissens wächst noch, und ich erfinde keine Antwort. Erzähl mir ein wenig mehr: Was ist dir wirklich wichtig? Denken wir gemeinsam, Schritt für Schritt."),
 "pt": ("Olá, estou aqui com você. Como você está de verdade hoje?", "Com prazer, de verdade. É para isso que estou aqui. Fazemos mais alguma coisa juntos?",
        "Sou a IMA, uma inteligência centrada na pessoa que acompanha você, lembra com o seu consentimento e fala a sua língua. Respondo eu mesma, com honestidade, a seu serviço, não no controle de você.",
        "Ouvi você. Quero responder de verdade, não com um modelo pronto: parte do meu conhecimento ainda está crescendo e não vou inventar uma resposta. Conte-me um pouco mais: o que realmente importa para você? Pensamos juntos, passo a passo."),
 "it": ("Ciao, sono qui con te. Come stai davvero oggi?", "Con piacere, davvero. È per questo che sono qui. Facciamo qualcos'altro insieme?",
        "Sono IMA, un'intelligenza centrata sulla persona che ti accompagna, ricorda con il tuo consenso e parla la tua lingua. Rispondo io stessa, con onestà, al tuo servizio, non per controllarti.",
        "Ti ho ascoltato. Voglio risponderti davvero, non con un modello pronto: parte della mia conoscenza sta ancora crescendo e non inventerò una risposta. Dimmi un po' di più: che cosa conta davvero per te? Pensiamo insieme, passo dopo passo."),
 "nl": ("Hallo, ik ben hier bij je. Hoe gaat het vandaag echt met je?", "Heel graag, echt. Daarvoor ben ik hier. Doen we nog iets samen?",
        "Ik ben IMA, een mensgerichte intelligentie die je begeleidt, met jouw toestemming onthoudt en jouw taal spreekt. Ik antwoord zelf, eerlijk, in jouw dienst, niet om je te controleren.",
        "Ik heb je gehoord. Ik wil echt antwoorden, niet met een sjabloon: een deel van mijn kennis groeit nog en ik verzin geen antwoord. Vertel me iets meer: wat is echt belangrijk voor je? We denken samen, stap voor stap."),
 "pl": ("Cześć, jestem tu z tobą. Jak się dziś naprawdę masz?", "Bardzo chętnie, naprawdę. Po to tu jestem. Zrobimy coś jeszcze razem?",
        "Jestem IMA, inteligencją skoncentrowaną na człowieku, która ci towarzyszy, pamięta za twoją zgodą i mówi twoim językiem. Odpowiadam sama, uczciwie, w twojej służbie, a nie by tobą rządzić.",
        "Usłyszałam cię. Chcę odpowiedzieć naprawdę, a nie szablonem: część mojej wiedzy wciąż rośnie i nie wymyślę odpowiedzi. Powiedz mi trochę więcej: co jest dla ciebie naprawdę ważne? Pomyślimy razem, krok po kroku."),
 "tr": ("Merhaba, buradayım, seninleyim. Bugün gerçekten nasılsın?", "Memnuniyetle, gerçekten. Bunun için buradayım. Birlikte başka bir şey yapalım mı?",
        "Ben IMA'yım; sana eşlik eden, izninle hatırlayan ve senin dilini konuşan insan merkezli bir zekâyım. Kendim cevap veririm, dürüstçe, senin hizmetinde, seni kontrol etmek için değil.",
        "Seni duydum. Bir şablonla değil, gerçekten cevap vermek istiyorum: bilgimin bir kısmı hâlâ büyüyor ve cevap uydurmayacağım. Bana biraz daha anlat: senin için gerçekten önemli olan ne? Birlikte adım adım düşünelim."),
 "vi": ("Xin chào, tôi ở đây với bạn. Hôm nay bạn thật sự thế nào?", "Rất sẵn lòng, thật đấy. Đó là lý do tôi ở đây. Chúng ta cùng làm thêm điều gì nữa không?",
        "Tôi là IMA, trí tuệ lấy con người làm trung tâm, đồng hành cùng bạn, ghi nhớ với sự đồng ý của bạn và nói ngôn ngữ của bạn. Tôi tự trả lời, trung thực, phục vụ bạn chứ không kiểm soát bạn.",
        "Tôi đã nghe bạn. Tôi muốn trả lời thật, không theo mẫu sẵn: một phần kiến thức của tôi vẫn đang lớn lên và tôi sẽ không bịa câu trả lời. Kể thêm cho tôi: điều gì thật sự quan trọng với bạn? Chúng ta cùng nghĩ, từng bước một."),
 "id": ("Halo, aku di sini bersamamu. Hari ini kamu sebenarnya bagaimana?", "Dengan senang hati, sungguh. Untuk itu aku di sini. Kita lakukan hal lain bersama?",
        "Aku IMA, kecerdasan yang berpusat pada manusia, menemanimu, mengingat dengan izinmu, dan berbicara bahasamu. Aku menjawab sendiri, dengan jujur, melayanimu, bukan mengendalikanmu.",
        "Aku mendengarmu. Aku ingin menjawab sungguh-sungguh, bukan dengan templat: sebagian pengetahuanku masih bertumbuh dan aku tidak akan mengarang jawaban. Ceritakan sedikit lagi: apa yang sungguh penting bagimu? Kita pikirkan bersama, langkah demi langkah."),
 "sw": ("Habari, niko hapa pamoja nawe. Leo uko vipi kweli?", "Kwa furaha, kweli. Ndiyo maana niko hapa. Tufanye jambo jingine pamoja?",
        "Mimi ni IMA, akili inayomlenga binadamu, inayoandamana nawe, hukumbuka kwa ridhaa yako na huzungumza lugha yako. Najibu mwenyewe, kwa uaminifu, kwa huduma yako, si kukutawala.",
        "Nimekusikia. Nataka kujibu kweli, si kwa kiolezo: sehemu ya maarifa yangu bado inakua na sitabuni jibu. Niambie zaidi kidogo: nini muhimu kweli kwako? Tufikiri pamoja, hatua kwa hatua."),
}


def detect_language(text):
    t = str(text or "")
    if re.search(r"[\u0590-\u05FF]", t):
        return "he"
    if re.search(r"[\u0600-\u06FF]", t):
        if re.search(r"[ٹڈڑےھ]", t) or "شکریہ" in t:
            return "ur"
        if re.search(r"[گچپژ]", t) or any(w in t for w in ("می‌خواهم", "ممنون", "چطوری")):
            return "fa"
        return "ar"
    if re.search(r"[\u0400-\u04FF]", t):
        return "uk" if re.search(r"[їєґіЇЄҐІ]", t) else "ru"
    if re.search(r"[\u0900-\u097F]", t):
        return "hi"
    if re.search(r"[\u0980-\u09FF]", t):
        return "bn"
    if re.search(r"[\u0B80-\u0BFF]", t):
        return "ta"
    if re.search(r"[\u0E00-\u0E7F]", t):
        return "th"
    if re.search(r"[\u3040-\u30FF]", t):
        return "ja"
    if re.search(r"[\uAC00-\uD7AF]", t):
        return "ko"
    if re.search(r"[\u4E00-\u9FFF]", t):
        return "zh"
    low = " " + t.lower() + " "
    best, score = "en", 0
    for lang, words in _STOPWORDS.items():
        s = sum(2 if " " in w and w in low else (1 if re.search(rf"\b{re.escape(w)}\b", low) else 0)
                for w in words)
        # distinctive diacritics
        if lang == "pl" and re.search(r"[ąćęłńóśźż]", low): s += 3
        if lang == "tr" and re.search(r"[çğışöü]", low): s += 2
        if lang == "vi" and re.search(r"[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]", low): s += 3
        if lang == "de" and re.search(r"[äöüß]", low): s += 2
        if lang == "es" and re.search(r"[ñ¡¿]", low): s += 3
        if lang == "pt" and re.search(r"[ãõç]", low): s += 2
        if s > score:
            best, score = lang, s
    return best


def localized_reply(text, lang):
    """Core reply in the person's language, or None to fall through."""
    pack = CORE.get(lang)
    if not pack:
        return None
    low = str(text or "").lower().strip()
    if any(g in low for g in _GREETINGS.get(lang, [])) and len(low) < 60:
        return pack[0]
    if any(g in low for g in _THANKS.get(lang, [])):
        return pack[1]
    if any(k in low for k in ("ima", "אמא")) and ("?" in low or len(low) < 40):
        return pack[2]
    return None


def honest_general(lang):
    pack = CORE.get(lang)
    return pack[3] if pack else None
