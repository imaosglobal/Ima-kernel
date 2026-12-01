"""IMA Competitive Intelligence — canonical learning contract.

Purpose: turn observable public evidence about leading AI products into
actionable, testable product changes for IMA without copying private data,
training secrets, or unverified claims.

The engine studies five things:
1. distribution — where users encounter the product
2. utility — what jobs users repeatedly complete
3. trust — why users keep or abandon it
4. agency — what the system can safely do for the user
5. learning — how feedback becomes verified product improvement

It explicitly separates observation from inference and inference from decision.
"""

VERSION = "CI-001-v1.0"

LEARNING_DOMAINS = (
    "distribution",
    "utility",
    "trust",
    "agency",
    "learning",
    "monetization",
    "interoperability",
)

LEADING_AI_PATTERNS = {
    "chatgpt": {
        "signals": ("general_assistant", "multimodal", "tools", "agents", "distribution"),
        "lesson": "A general assistant wins by becoming a repeated daily surface, not only by model quality.",
    },
    "gemini": {
        "signals": ("distribution", "search", "android", "workspace", "multimodal"),
        "lesson": "Distribution inside products people already use can remove the discovery barrier.",
    },
    "claude": {
        "signals": ("coding", "long_context", "agentic_workflows", "enterprise"),
        "lesson": "Deep performance in a valuable workflow can create strong adoption even without owning the broadest distribution.",
    },
    "copilot": {
        "signals": ("distribution", "workplace", "coding", "productivity"),
        "lesson": "Embedding AI inside an existing work surface turns capability into habit.",
    },
}

IMA_RESPONSE = {
    "distribution": (
        "Make IMA reachable from the places people already are: public web, "
        "mobile, interoperable AI hosts, and authorized devices."
    ),
    "utility": (
        "Optimize for completed outcomes: situation -> gap -> evidence -> "
        "options -> route -> action -> verification -> outcome -> learning."
    ),
    "trust": (
        "Show provenance, uncertainty, permissions and verification instead of "
        "pretending that an answer or action is complete."
    ),
    "agency": (
        "Let IMA coordinate multiple models and tools while keeping consequential "
        "decisions and permissions with the person."
    ),
    "learning": (
        "Learn from consented real-user feedback and verified outcomes; never "
        "convert raw behavior into an unbounded instruction."
    ),
    "monetization": (
        "Monetize demonstrated utility, not attention: paid outcomes, professional "
        "workflows, integrations and provider-neutral infrastructure."
    ),
    "interoperability": (
        "Treat other AIs as capabilities IMA can consult, compare and orchestrate, "
        "not as enemies or replacements for IMA's identity."
    ),
}


def evidence_record(source, observation, *, date=None, confidence="unverified"):
    """Create a bounded observation suitable for later verification."""
    return {
        "source": str(source),
        "observation": str(observation),
        "date": date,
        "confidence": confidence,
        "status": "observation",
    }


def extract_lessons(records):
    """Convert evidence into candidate lessons without claiming causality."""
    lessons = []
    for record in records or []:
        observation = str(record.get("observation", "")).lower()
        for provider, pattern in LEADING_AI_PATTERNS.items():
            if provider in observation:
                lessons.append({
                    "provider": provider,
                    "lesson": pattern["lesson"],
                    "evidence": record,
                    "status": "candidate_lesson",
                })
    return lessons


def prioritize(domains=LEARNING_DOMAINS):
    """Return bounded IMA responses for observed competitive domains."""
    return [
        {
            "domain": domain,
            "response": IMA_RESPONSE[domain],
            "priority": index + 1,
        }
        for index, domain in enumerate(domains)
        if domain in IMA_RESPONSE
    ]


def build_competitive_loop(records=None):
    """Canonical loop: observe -> verify -> learn -> test -> measure -> retain."""
    records = list(records or [])
    return {
        "contract": "CI-001",
        "version": VERSION,
        "loop": [
            "observe",
            "verify",
            "learn",
            "test",
            "measure",
            "retain_or_reject",
        ],
        "evidence_count": len(records),
        "candidate_lessons": extract_lessons(records),
        "ima_priorities": prioritize(),
        "guardrails": [
            "public_or_authorized_evidence_only",
            "no_private_training_data",
            "no_identity_copying",
            "no_unverified_causal_claims",
            "no_autonomous_permission_escalation",
            "product_changes_require_tests_and_runtime_verification",
        ],
    }
