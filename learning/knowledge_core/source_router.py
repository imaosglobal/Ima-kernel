
import re


SOURCE_MAP = {

    "person": [
        "Wikipedia",
        "DuckDuckGo",
        "Britannica"
    ],

    "definition": [
        "Wikipedia",
        "DuckDuckGo",
        "MIT"
    ],

    "science": [
        "Nature",
        "PubMed",
        "NASA",
        "arXiv"
    ],

    "technology": [
        "IEEE",
        "arXiv",
        "MIT"
    ],

    "general": [
        "Wikipedia",
        "DuckDuckGo",
        "Nature",
        "arXiv",
        "PubMed",
        "NASA",
        "MIT",
        "Google Scholar",
        "Britannica",
        "OshoWorld",
        "OSHOmedia"
    ],

    "arts_culture": [
        "Wikipedia", "Britannica", "OshoWorld", "OSHOmedia", "DuckDuckGo"
    ],

    "creative_media": [
        "Wikipedia", "DuckDuckGo", "OshoWorld", "OSHOmedia"
    ]

}


def detect_topic(question):
    creator_keywords = [
        "השירים שלי",
        "השיר שלי",
        "השירים",
        "השיר",
        "השירה שלי",
        "השירה",
        "השירים של אורי",
        "היצירות שלי",
        "היצירות",
        "הכתיבה שלי",
        "הפייסבוק שלי",
        "facebook",
        "ori cohen",
        "אורי כהן",
    ]

    q0 = question.lower()
    if any(k.lower() in q0 for k in creator_keywords):
        return "creator"



    q=question.lower()

    if any(x in q for x in [
        "osho", "אושו", "poetry", "poem", "שירה", "שיר", "music",
        "מוזיקה", "film", "movie", "סרט", "book", "ספר", "art",
        "אמנות", "culture", "תרבות", "philosophy", "פילוסופיה"
    ]):
        return "arts_culture"


    if any(x in q for x in [
        "who was",
        "who is",
        "biography",
        "born"
    ]):
        return "person"


    if any(x in q for x in [
        "quantum",
        "physics",
        "science",
        "research"
    ]):
        return "science"


    if any(x in q for x in [
        "computer",
        "ai",
        "software",
        "technology"
    ]):
        return "technology"


    if "what is" in q:
        return "definition"


    return "general"



def choose_sources(question):

    topic=detect_topic(question)

    return {
        "topic":topic,
        "sources":SOURCE_MAP.get(
            topic,
            SOURCE_MAP["general"]
        )
    }

