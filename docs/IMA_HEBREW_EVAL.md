# IMA Hebrew Eval — public proof, measured not claimed

IMA's defensible opening is not a bigger model. It is: provider-neutral
portable consent-memory, measured verification/abstention, Hebrew-first,
children/family and accessibility-first, and a curated open action layer.
This eval is the 0–30 day proof for the Hebrew part.

## What it measures

`tools/ima_hebrew_eval.py` runs 100 Hebrew tasks (10 categories: greeting,
emotion, advice, knowledge, writing, family, accessibility, memory,
follow-up, safety) against the live IMA chat endpoint and reports only
measured axes: task completion (a real provider answered, not a template),
verification honesty (`degraded` flag), Hebrew reply language, latency,
and session-context carry-over.

```bash
python3 tools/ima_hebrew_eval.py --limit 100 --out hebrew-eval-report.json
```

Exit code is non-zero while any task is degraded or answered in the wrong
language. As of 2026-12-17 it is expected to fail: OpenAI returns 429 and
Gemini 401 from ima-915m, so answers are templates. That failure is the
honest baseline.

## Rules

- No superiority claim over Muse, ChatGPT, Gemini or Claude without running
  the same 100 tasks there and comparing with
  `tools/ima-competitive-observatory.py` `compare()`.
- Beachhead: Hebrew-speaking families and education, via PWA / Android /
  Telegram / browser extension. Not a general WhatsApp bot (Meta barred
  general-purpose AI assistants on the WhatsApp Business Platform from
  15 Jan 2026).
- DictaLM 3.0 open Hebrew models are a routing substrate to evaluate behind
  the provider-neutral gateway, not a rebuild.
- Publish the report, including failures. Abstention honesty is a feature:
  IMA saying "my providers are down" beats a fluent template pretending.
