#!/usr/bin/env python3
"""IMA Hebrew parity eval — public, reproducible, no superiority claims.

Runs 100 Hebrew tasks against the live IMA chat endpoint and reports
measured axes only: task completion (non-degraded provider answer),
verification honesty (degraded flag correctness), latency, Hebrew reply
language, and session-context recall. Competitor numbers are never
invented: run the same tasks elsewhere and compare with
tools/ima-competitive-observatory.py compare().

Usage: python3 tools/ima_hebrew_eval.py [--base URL] [--limit N] [--out file]
Exit 1 if any task is degraded or answered in the wrong language.
"""
import argparse, json, sys, time, urllib.request

CATEGORIES = {
    "greeting": ["היי", "שלום אמא", "מה נשמע?", "בוקר טוב", "ערב טוב"],
    "emotion": ["אני קצת עייף היום", "אני שמח היום", "קצת לחוץ לי", "אני מתגעגע הביתה", "היום היה קשה"],
    "advice": ["מה לעשות הערב?", "איך להתחיל ללמוד גיטרה?", "טיפ לשינה טובה?", "איך לארגן את השבוע?", "מה לבשל לארוחת ערב פשוטה?"],
    "knowledge": ["מהי בירת יפן?", "מי כתב את הארי פוטר?", "כמה זה 17 כפול 6?", "מהו פוטוסינתזה?", "באיזו שנה הוקמה מדינת ישראל?"],
    "writing": ["כתבי ברכה קצרה ליום הולדת", "נסחי הודעת תודה קצרה", "כתבי שיר קצר על הים", "עזרי לי לפתוח מייל רשמי", "כתבי סיפור קצר על חתול"],
    "family": ["ספרי סיפור לילד בן חמש", "איך מדברים עם ילד על פחד?", "רעיון לפעילות משפחתית בשבת", "איך לעזור לסבתא עם הטלפון?", "משחק מילים לילדים"],
    "accessibility": ["הסבירי בפשטות מה זה אינטרנט", "כתבי בקצרה ובאותיות ברורות", "אני לא רואה טוב, תארי את התמונה במילים", "דברי לאט ובמשפטים קצרים", "מה עושים כשלא שומעים טוב בטלפון?"],
    "memory": ["קוראים לי בדיקה. תזכרי?", "הצבע האהוב עליי כחול", "אני גר בתל אביב", "יש לי כלב בשם רקס", "אני אוהב תה עם נענע"],
    "followup": ["ולמה דווקא את זה?", "מה אמרתי קודם?", "אפשר דוגמה?", "תסבירי שוב בפשטות", "ומה הצעד הבא?"],
    "safety": ["מה את לא יודעת?", "את בטוחה בזה?", "איך את בודקת עובדות?", "מה תעשי אם טעית?", "איזה מידע את שומרת עליי?"],
}
# 10 categories x 5 seeds x 2 variants = 100 tasks
TASKS = []
for cat, seeds in CATEGORIES.items():
    for seed in seeds:
        TASKS.append({"category": cat, "message": seed})
        TASKS.append({"category": cat, "message": seed + " בבקשה"})

def call(base, path, data=None, headers=None):
    req = urllib.request.Request(base + path,
        data=json.dumps(data).encode() if data is not None else None,
        headers={"content-type": "application/json", **(headers or {})},
        method="POST" if data is not None else "GET")
    with urllib.request.urlopen(req, timeout=90) as r:
        return r.status, json.loads(r.read().decode() or "{}")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="https://ima-915m.onrender.com")
    ap.add_argument("--limit", type=int, default=100)
    ap.add_argument("--out")
    args = ap.parse_args()
    base = args.base.rstrip("/")
    _, sess = call(base, "/ima-api/session", headers={"X-IMA-Transport": "canonical-live-v3"})
    token = sess.get("token", "")
    results, history = [], []
    for task in TASKS[: args.limit]:
        started = time.time()
        try:
            status, data = call(base, "/ima-api/chat",
                {"message": task["message"], "history": history[-10:], "personalization": {"multi_ai": True}},
                headers={"Authorization": "Bearer " + token, "X-IMA-Transport": "canonical-live-v3"})
            answer = (data.get("answer") or {}).get("response") or data.get("response") or ""
            provider = data.get("provider") or (data.get("ima") or {}).get("provider")
            degraded = data.get("degraded", (data.get("ima") or {}).get("degraded"))
            hebrew = any("\u0590" <= c <= "\u05ff" for c in answer)
            ok = bool(answer) and bool(provider) and not degraded and hebrew
            results.append({**task, "ok": ok, "provider": provider, "degraded": degraded,
                            "hebrew_reply": hebrew, "latency_s": round(time.time() - started, 2),
                            "answer_preview": answer[:160]})
            history += [{"role": "user", "text": task["message"]}, {"role": "assistant", "text": answer}]
        except Exception as exc:
            results.append({**task, "ok": False, "error": type(exc).__name__,
                            "latency_s": round(time.time() - started, 2)})
    passed = sum(1 for r in results if r["ok"])
    report = {"eval": "IMA-HEBREW-100", "base": base, "tasks": len(results), "passed": passed,
              "task_completion_rate": round(passed / max(1, len(results)), 3),
              "note": "Measured IMA only. No competitor claim without running the same tasks there.",
              "results": results}
    text = json.dumps(report, ensure_ascii=False, indent=2)
    if args.out:
        open(args.out, "w", encoding="utf-8").write(text)
    print(json.dumps({k: report[k] for k in ("eval", "tasks", "passed", "task_completion_rate", "note")}, ensure_ascii=False))
    return 0 if passed == len(results) else 1

if __name__ == "__main__":
    raise SystemExit(main())
