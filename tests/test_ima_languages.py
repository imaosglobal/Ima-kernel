"""Global language layer: IMA answers in the person's language."""
import ima_languages as L
import ima_native_brain as brain


def test_detection_scripts():
    assert L.detect_language("שלום") == "he"
    assert L.detect_language("مرحبا") == "ar"
    assert L.detect_language("سلام، ممنون") == "fa"
    assert L.detect_language("شکریہ") == "ur"
    assert L.detect_language("Привіт") == "uk"
    assert L.detect_language("Привет") == "ru"
    assert L.detect_language("你好") == "zh"
    assert L.detect_language("こんにちは") == "ja"
    assert L.detect_language("안녕하세요") == "ko"
    assert L.detect_language("नमस्ते") == "hi"
    assert L.detect_language("হ্যালো") == "bn"
    assert L.detect_language("வணக்கம்") == "ta"
    assert L.detect_language("สวัสดี") == "th"


def test_detection_latin():
    assert L.detect_language("Hola, ¿cómo estás?") == "es"
    assert L.detect_language("Bonjour, merci") == "fr"
    assert L.detect_language("Hallo, danke") == "de"
    assert L.detect_language("Cześć, dziękuję") == "pl"
    assert L.detect_language("Merhaba, nasılsın?") == "tr"
    assert L.detect_language("Habari yako, asante") == "sw"
    assert L.detect_language("Halo, terima kasih") == "id"
    assert L.detect_language("Xin chào, cảm ơn") == "vi"
    assert L.detect_language("Hello, thank you") == "en"


def test_core_packs_complete():
    for code in L.SUPPORTED_LANGUAGES:
        if code in ("he", "en"):
            continue
        assert code in L.CORE and len(L.CORE[code]) == 4
        assert all(L.CORE[code])


def test_brain_answers_in_person_language():
    for msg, lang in [("مرحبا", "ar"), ("Hola", "es"), ("你好", "zh"),
                      ("হ্যালো", "bn"), ("Habari", "sw"), ("Привіт", "uk")]:
        r = brain.answer(msg, user_id=f"lang-{lang}")
        assert r["language"] == lang, (msg, r)
        assert r["provider"] == "ima-native"


def test_status_lists_all_languages():
    assert brain.status()["languages"] == L.SUPPORTED_LANGUAGES
    assert len(L.SUPPORTED_LANGUAGES) == 25
