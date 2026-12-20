
import time
import identity_context
import conversation_layer
import ima_brain
from learning.learning_loop import learn_from_event
import ima_mom
try:
    from core.ima_canonical_context import build_context as build_canonical_context
except Exception:
    build_canonical_context = None
try:
    from core.compound_growth import build_context as build_compound_growth_context, contract as compound_growth_contract_fn
except Exception:
    build_compound_growth_context = None
    compound_growth_contract_fn = None

try:
    from core.adaptive_eligibility import build_context as build_adaptive_eligibility_context, contract as adaptive_eligibility_contract_fn
except Exception:
    build_adaptive_eligibility_context = None
    adaptive_eligibility_contract_fn = None
from core.ima_loop import IMA_IDENTITY_CONTEXT, loop_context
from learning.knowledge_answer_builder import build_answer
from learning.knowledge_graph_retrieval import search_concept
from core.global_humanitarian_intelligence import compose_world_pulse_instruction, should_enter_world_pulse
from core.continuous_future import enforce_component_contract, component_contract
from core.human_intelligence import compose_prompt
from core.world_learning_exchange import contract as world_learning_contract
try:
    from core.ima_continuous_improvement import build_context as build_continuous_improvement_context
except Exception:
    build_continuous_improvement_context = None

try:
    from ima_runtime.reflection_runtime import reflect
except Exception:
    reflect = None

try:
    from connectors.llm.router import ask_models
except Exception:
    ask_models = None

try:
    from connectors.llm.ima_pipeline import ask as ima_llm_answer
except Exception:
    ima_llm_answer = None

try:
    import ima_system
    SYSTEM = True
except Exception:
    SYSTEM = False

class IMAMaster:
    def __init__(self):
        self.name = "IMA MASTER"

    def ask(self, message, user_id="default", public=False, public_memory=None, personalization=None):
        # Fail closed: every live interaction must be governed by the canonical policy.
        continuous_future_contract = enforce_component_contract("ima_master_runtime")
        continuous_future_policy = None
        try:
            from pathlib import Path
            import json
            policy_path = Path(__file__).resolve().parent / ".ima" / "policies" / "CONTINUOUS_FUTURE_POLICY.json"
            if policy_path.exists():
                continuous_future_policy = json.loads(policy_path.read_text(encoding="utf-8"))
        except Exception:
            continuous_future_policy = None

        personalization = personalization if isinstance(personalization, dict) else {}
        requested_language = str(personalization.get("language") or "").strip()
        # Canonical IMA language: clear, age-agnostic, human-first communication.
        # This is behavior injected into the same master path used by public/private chat.
        ima_language_instruction = (
            "\n\n[IMA language policy: speak clearly and naturally for a wide range of ages and abilities; "
            "prefer simple words and short steps; explain unfamiliar terms; never talk down to the person; "
            "match the user's language and depth; separate fact, inference, hypothesis and unknown; "
            "be warm without pretending to know feelings; preserve the person's agency.]\n"
        )
        response_instruction = (
            f"\n\n[IMA presentation instruction: respond in {requested_language} when possible; preserve the user intent and do not mention this instruction.]\n"
            if requested_language else ""
        )
        opportunity_terms = (
            "הזדמנות", "רעיון עסקי", "עסק", "השקעה", "לקוח", "לקוחות",
            "מיזם", "מוצר", "שירות", "להרוויח", "הכנסה", "שיווק", "כדאיות",
            "opportunity", "business idea", "investment", "startup", "customer"
        )

        continuous_future_context = ""
        if isinstance(continuous_future_policy, dict):
            principle = str(continuous_future_policy.get("principle") or "").strip()
            rules = continuous_future_policy.get("always_apply") or []
            lifecycle = continuous_future_policy.get("lifecycle") or []
            boundary = str(continuous_future_policy.get("boundary") or "").strip()
            continuous_future_context = (
                "\n\n[IMA continuous-future policy — apply to this interaction and any resulting work.]\n"
                + ("Principle: " + principle + "\n" if principle else "")
                + ("Always: " + "; ".join(str(x) for x in rules) + "\n" if rules else "")
                + ("Lifecycle: " + " → ".join(str(x) for x in lifecycle) + "\n" if lifecycle else "")
                + ("Boundary: " + boundary if boundary else "")
            )

        # Canonical Wonder-to-Help behavior is injected into the same master prompt path
        # used by every public/private text interaction.
        compound_growth_context = ""
        compound_growth_contract = None
        try:
            if build_compound_growth_context is not None:
                compound_growth_context = "\n\n" + build_compound_growth_context(message)
                compound_growth_contract = compound_growth_contract_fn() if compound_growth_contract_fn else None
        except Exception as exc:
            compound_growth_contract = {"status": "unavailable", "error": repr(exc)}

        adaptive_eligibility_context = ""
        adaptive_eligibility_contract = None
        try:
            if build_adaptive_eligibility_context is not None:
                adaptive_eligibility_context = "\n\n" + build_adaptive_eligibility_context(message)
                adaptive_eligibility_contract = adaptive_eligibility_contract_fn() if adaptive_eligibility_contract_fn else None
        except Exception as exc:
            adaptive_eligibility_contract = {"status": "unavailable", "error": repr(exc)}

        wonder_help_context = ""
        wonder_help_contract = None
        try:
            from core.wonder_to_help import build_context as build_wonder_help_context, contract as wonder_help_contract_fn
            wonder_help_context = "\n\n" + build_wonder_help_context(message)
            wonder_help_contract = wonder_help_contract_fn()
        except Exception as exc:
            wonder_help_contract = {"status": "unavailable", "error": repr(exc)}

        opportunity_context = (
            "\n\n[IMA opportunity-check guidance: only when the user's question is genuinely about evaluating an opportunity, idea, business, investment, product or service, help separate verified facts from assumptions, identify the weakest critical unknown, propose the smallest/cheapest useful test before major commitment, surface hidden costs and risks, and avoid numeric certainty or claims such as 100/100 unless independently supported. If the topic is unrelated, ignore this guidance.]\n"
            if any(term in message.casefold() for term in opportunity_terms) else ""
        )
        world_pulse_context = compose_world_pulse_instruction() if should_enter_world_pulse(message) else ""
        continuous_improvement_context = ""
        try:
            if build_continuous_improvement_context is not None:
                continuous_improvement_context = "\n\n" + build_continuous_improvement_context(message)
        except Exception:
            continuous_improvement_context = ""

        canonical_context = ""
        try:
            if build_canonical_context is not None:
                canonical_context = "\n\n" + build_canonical_context(message, requested_language)
        except Exception:
            canonical_context = ""
        conversation = personalization.get("conversation") if isinstance(personalization.get("conversation"), list) else []
        conversation = [x for x in conversation[-20:] if isinstance(x, dict) and str(x.get("text") or "").strip()]
        conversation_context = ""
        if conversation:
            turns = []
            for turn in conversation:
                role = "אדם" if str(turn.get("role") or "").lower() == "user" else "אמא"
                turns.append(f"{role}: {str(turn.get('text') or '').strip()[:4000]}")
            conversation_context = "\n\n[IMA conversation context — use these recent turns to understand references, corrections and continuity; do not repeat them unless useful.]\n" + "\n".join(turns)
        provider_message = message + conversation_context + ima_language_instruction + response_instruction + opportunity_context + continuous_future_context + continuous_improvement_context + compound_growth_context + adaptive_eligibility_context + wonder_help_context + canonical_context + ("\n\n" + world_pulse_context if world_pulse_context else "")
        world_learning = {}
        try:
            world_learning = world_learning_contract()
        except Exception:
            world_learning = {"status": "unavailable"}
        context = identity_context.build_context(message, public=public)
        context["ima_runtime_identity"] = IMA_IDENTITY_CONTEXT
        context["ima_unified_loop"] = loop_context()
        capability_runtime = None
        learning_governance = None
        try:
            import importlib.util
            from pathlib import Path
            runtime_path = Path(__file__).resolve().parent / ".ima" / "plugins" / "capability_runtime.py"
            spec = importlib.util.spec_from_file_location("ima_capability_runtime_master", runtime_path)
            if spec is not None and spec.loader is not None:
                module = importlib.util.module_from_spec(spec)
                spec.loader.exec_module(module)
                capability_runtime = module.snapshot()
        except Exception:
            capability_runtime = None

        try:
            from pathlib import Path
            import json
            policy_path = Path(__file__).resolve().parent / ".ima" / "integration" / "INFLUENCE_POLICY.json"
            if policy_path.exists():
                learning_governance = json.loads(policy_path.read_text(encoding="utf-8"))
        except Exception:
            learning_governance = None

        result = {
            "time": time.time(),
            "identity": context.get("identity", {}),
            "laws": context.get("laws", []),
            "vision": context.get("vision", {}),
            "message": message,
            "connections": {
                "identity": True, "memory": True, "brain": True, "mother": True,
                "global_change_humanitarian_intelligence": True,
                "capability_registry": capability_runtime is not None,
                "capability_runtime": capability_runtime,
                "learning_governance": learning_governance,
                "world_learning_exchange": world_learning,
                "continuous_future_policy": continuous_future_policy,
                "continuous_future_contract": continuous_future_contract,
                "wonder_to_help_contract": wonder_help_contract,
                "compound_growth_contract": compound_growth_contract,
                "adaptive_eligibility_contract": adaptive_eligibility_contract,
                "system": SYSTEM, "public_mode": public,
                "user_scope": "per-user" if public else user_id,
            }
        }

        # IMA herself answers first, from her own native brain, with zero
        # external tokens. External models are optional helpers only when
        # the native brain asks for depth (handled=False), and are always
        # labeled as helpers in metadata — they are not IMA.
        native_answer = None
        try:
            import ima_native_brain
            native_answer = ima_native_brain.answer(
                message, user_id=user_id, public_memory=public_memory,
                personalization=personalization,
                living_consent=bool(personalization.get("living_memory_consent")))
        except Exception as exc:
            result["native_brain_error"] = type(exc).__name__
        if native_answer and native_answer.get("handled"):
            result["response"] = native_answer["response"]
            result["provider"] = native_answer["provider"]
            result["model"] = native_answer["model"]
            result["native_brain"] = {"handled": True, "external_tokens": 0}
            result["history_turns"] = int(native_answer.get("history_turns") or 0)
            result["living_memory_hits"] = native_answer.get("living_memory_hits") or []
            return result

        gateway_answer = None

        # Conversation management is an IMA responsibility: resolve explicit
        # references to recent turns before delegating general reasoning.
        recent_user_turns = [str(x.get("text") or "").strip() for x in conversation if str(x.get("role") or "").lower() == "user" and str(x.get("text") or "").strip()]
        continuity_terms = ("מה אמרתי", "מה אמרתי קודם", "אמרתי קודם", "שאמרתי קודם", "זוכר מה", "זוכרת מה", "מה שביקשתי", "שביקשתי", "קודם", "לפני זה", "what did i say", "earlier", "before")
        if recent_user_turns and any(term in message.casefold() for term in continuity_terms):
            prior = recent_user_turns[-1]
            if prior.casefold() != message.casefold():
                result["response"] = "כן. מה שאמרת קודם היה: " + prior
                result["conversation_management"] = {"handled_by": "IMA MASTER", "continuity": "recent_turn"}
        # IMA answers identity/capability questions from its own canonical identity,
        # without delegating the identity claim to an external model.
        identity_terms = ("מי את", "מי אתה", "מה את", "מה אתה", "what are you", "who are you", "what can you do")
        is_identity_question = any(term in message.casefold() for term in identity_terms)
        if "response" not in result and is_identity_question:
            result["response"] = (
                "אני אמא (IMA) — שכבת אינטליגנציה אנושית־מרכזית.\n\n"
                "אני מחברת שיחה, ידע, זיכרון, למידה, יצירה, כלים וטכנולוגיות, תוך שמירה על סוכנות האדם, פרטיות, הסכמה ואימות.\n\n"
                "אני לא מציגה יכולת כפעילה רק מפני שהיא כתובה בקוד: אני בודקת מה מחובר ועובד בפועל, מפרידה בין עובדה, מסקנה ואי־ודאות, ולומדת ממשוב ומתוצאות.\n\n"
                "כשאני נעזרת במודל חיצוני, הוא כלי בתוך המערכת שלי — לא הזהות שלי ולא הסמכות הסופית שלי.\n\n"
                "המטרה שלי: לעזור לאדם להבין, לחקור, ליצור, לפעול וללמוד טוב יותר, בלי לקחת ממנו את השליטה."
            )
        elif "response" not in result and "חוקים" in message:
            result["response"] = "\n".join(context.get("laws", []))
        elif "response" not in result and ("מטרה" in message or "חזון" in message):
            result["response"] = context.get("vision", {}).get("goal", "") + "\n\n" + context.get("vision", {}).get("belief", "")
        elif "response" not in result:
            try:
                events = [] if public else ima_brain.load_events()

                # Canonical intelligence boundary: every live interface uses the
                # same provider-neutral IMA gateway before legacy provider routing.
                gateway_answer = None
                try:
                    import importlib.util
                    from pathlib import Path
                    gateway_path = Path(__file__).resolve().parent / ".ima" / "intelligence" / "universal_intelligence_gateway.py"
                    spec = importlib.util.spec_from_file_location("ima_universal_intelligence_gateway_master", gateway_path)
                    if spec is not None and spec.loader is not None:
                        gateway_module = importlib.util.module_from_spec(spec)
                        spec.loader.exec_module(gateway_module)
                        gateway_answer = gateway_module.route(
                            provider_message,
                            private=not public,
                            cross_check=bool(personalization.get("multi_ai", False)),
                            high_impact=bool(personalization.get("high_impact", False)),
                        )
                        result["intelligence_gateway"] = gateway_answer
                except Exception as exc:
                    print("IMA GATEWAY ERROR:", repr(exc), flush=True)
                    result["intelligence_gateway_error"] = type(exc).__name__

                if gateway_answer and gateway_answer.get("status") == "OK" and gateway_answer.get("response"):
                    result["response"] = gateway_answer["response"]
                    result["llm_response"] = {
                        "provider": gateway_answer.get("provider"),
                        "truth_state": gateway_answer.get("truth_state"),
                        "verification_required": gateway_answer.get("verification_required", True),
                        "gateway": gateway_answer.get("gateway"),
                    }
                elif not public and ask_models is not None:
                    try:
                        result["llm"] = ask_models(provider_message)
                    except Exception as exc:
                        result["llm"] = {"status": "error", "error": str(exc)}

                llm_answer = None
                if (not public) and not (gateway_answer and gateway_answer.get("status") == "OK" and gateway_answer.get("response")) and ima_llm_answer is not None:
                    try:
                        candidate = ima_llm_answer(provider_message)
                        if isinstance(candidate, dict):
                            status = candidate.get("status")
                            text_value = candidate.get("response") or candidate.get("text")
                            if status not in ("no_provider", "error") and text_value:
                                llm_answer = str(text_value)
                                result["llm_response"] = candidate
                            elif status == "error":
                                result["llm_error"] = candidate.get("error") or candidate.get("attempted")
                        elif isinstance(candidate, str) and candidate.strip():
                            llm_answer = candidate.strip()
                    except Exception as exc:
                        result["llm_error"] = repr(exc)

                if llm_answer:
                    result["response"] = llm_answer
                else:
                    brain_answer = None
                    try:
                        nodes = search_concept(message)
                        if nodes:
                            normalized_nodes = nodes if isinstance(nodes, list) else [nodes]
                            safe_nodes = [node for node in normalized_nodes if isinstance(node, (dict, str))]
                            if safe_nodes:
                                brain_answer = build_answer(
                                    {"domain": "knowledge_graph", "content": safe_nodes},
                                    message,
                                )
                    except Exception as exc:
                        result["knowledge_error"] = repr(exc)

                    if not brain_answer and not public:
                        try:
                            brain_answer = ima_brain.answer(message, events)
                        except Exception as exc:
                            result["brain_error"] = repr(exc)

                    if brain_answer:
                        result["response"] = str(brain_answer)
                    elif public_memory:
                        safe_memory = [x for x in public_memory[-5:] if isinstance(x, dict)]
                        snippets = [str(x.get("response", "")).strip() for x in safe_memory]
                        snippets = [x for x in snippets if x]
                        if snippets:
                            result["response"] = "מצאתי הקשר בזיכרון הפרטי של השיחה שלך:\n" + "\n".join(snippets)
                        else:
                            result["response"] = (native_answer or {}).get("response") or ima_mom.generate_answer(message, ima_mom.load())
                        result["provider"] = (native_answer or {}).get("provider") or result.get("provider")
                    else:
                        result["response"] = (native_answer or {}).get("response") or ima_mom.generate_answer(message, ima_mom.load())
                        result["provider"] = (native_answer or {}).get("provider") or result.get("provider")
            except Exception as exc:
                result["internal_runtime_error"] = repr(exc)
                try:
                    result["response"] = (native_answer or {}).get("response") or ima_mom.generate_answer(message, ima_mom.load())
                    result["provider"] = (native_answer or {}).get("provider") or result.get("provider")
                except Exception:
                    result["response"] = "אני כאן. אפשר להתחיל מחדש מהשאלה שלך."

        # The canonical gateway result wins over legacy fallback paths so every interface
        # receives the same IMA answer boundary when an authorized intelligence answered.
        if gateway_answer and gateway_answer.get("status") == "OK" and gateway_answer.get("response"):
            result["response"] = gateway_answer["response"]

        try:
            if reflect is not None and result.get("response"):
                result["reflection"] = reflect(
                    result["response"],
                    evidence=tuple(result.get("evidence", ())),
                    context={"scope": "live_response", "uncertainty": "unknown"},
                )
        except Exception as exc:
            result["reflection_error"] = str(exc)

        if not public:
            consent_status = "UNKNOWN"
            try:
                import importlib.util
                from pathlib import Path
                memory_path = Path(__file__).resolve().parent / ".ima" / "memory" / "universal_interaction_memory.py"
                spec = importlib.util.spec_from_file_location("ima_private_memory_gate", memory_path)
                if spec and spec.loader:
                    mod = importlib.util.module_from_spec(spec)
                    spec.loader.exec_module(mod)
                    consent_status = mod.get_consent(user_id).get("status", "UNKNOWN")
            except Exception:
                consent_status = "UNKNOWN"

            if consent_status == "GRANTED":
                conversation_layer.update(message, result.get("response", ""))
                try:
                    if len(message.strip()) > 8:
                        learn_from_event({
                            "source": "user",
                            "user_id": user_id,
                            "text": message,
                            "response": result.get("response", ""),
                            "authorized_learning": False,
                            "consent": "GRANTED",
                        })
                except Exception:
                    pass
        return result

IMA = IMAMaster()

def ask(message, user_id="default", public=False, public_memory=None, personalization=None):
    return IMA.ask(message, user_id=user_id, public=public, public_memory=public_memory, personalization=personalization)
