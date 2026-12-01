from core.competitive_intelligence import (
    build_competitive_loop,
    evidence_record,
    extract_lessons,
)


def test_competitive_loop_is_bounded():
    result = build_competitive_loop()
    assert result["contract"] == "CI-001"
    assert result["loop"][-1] == "retain_or_reject"
    assert "no_private_training_data" in result["guardrails"]


def test_lessons_require_observation():
    records = [
        evidence_record(
            "public-report",
            "Gemini gains users through distribution inside Android and Workspace.",
            confidence="reported",
        )
    ]
    lessons = extract_lessons(records)
    assert lessons
    assert lessons[0]["provider"] == "gemini"
    assert lessons[0]["status"] == "candidate_lesson"
