# IMA — Human-Centered Intelligence

<p align="center">
  <strong>Use IMA. Question IMA. Teach IMA. Build IMA. Test IMA.</strong>
</p>

<p align="center">
  <a href="https://imaosglobal.github.io/Ima-kernel/">Open IMA</a> ·
  <a href="https://github.com/imaosglobal/Ima-kernel/issues">Issues</a> ·
  <a href="https://github.com/imaosglobal/Ima-kernel/discussions">Discussions</a> ·
  <a href="https://github.com/imaosglobal/Ima-kernel/blob/main/CONTRIBUTING.md">Contribute</a>
</p>

IMA is an open, human-centered intelligence project. It brings conversation, learning, creation, tools, memory, accessibility and connected interfaces together around one canonical identity.

**The point is not to claim that IMA already knows everything. The point is to build an intelligence that can discover what it does not know, find evidence, test it, verify it, learn from the result and carry the verified lesson forward.**

## Try it first

**[Open the live IMA experience →](https://imaosglobal.github.io/Ima-kernel/)**

Use IMA before reading the architecture. Then return here when you want to understand, test or build it.

## What makes IMA different

- **Human agency:** people remain in control of consequential decisions and authorized actions.
- **Truth before declaration:** documentation, intention and discovery are not runtime proof.
- **One identity:** models, providers, tools and interfaces can change without becoming IMA itself.
- **Continuous learning:** observe → discover → connect → create → test → verify → teach → carry forward.
- **Global by design:** multilingual, accessibility-aware and intended for many cultures and levels of expertise.
- **Open evidence:** important capabilities keep provenance, limitations and verification state.

## Build

Run the canonical test suite after cloning.

```bash
git clone https://github.com/imaosglobal/Ima-kernel.git
cd Ima-kernel
python -m unittest discover -s tests -t . -p "test_*.py" -v
```

The repository contains the canonical implementation, tests, research, public UI, provider adapters, device/browser integrations and evidence records.

## Architecture at a glance

**Human → IMA identity → reasoning/learning → authorized tools & providers → action → verification → evidence → learning**

External models and services are capability sources. IMA remains the canonical layer that interprets context, applies policy, records provenance and verifies outcomes.

## How to contribute

Start with a real improvement: reproduce a bug, add a test, improve accessibility, teach a language or domain, implement an adapter, improve documentation, or challenge an assumption with evidence.

1. Read the [contribution guide](https://github.com/imaosglobal/Ima-kernel/blob/main/CONTRIBUTING.md).
2. Search existing issues before creating duplicate work.
3. Make a focused, reversible change.
4. Test it.
5. Open a pull request with evidence of what changed and what was verified.

## Security and trust

Do not commit credentials or private data. Security issues should follow the repository security policy. IMA does not treat an advertised integration as a connected or runtime-verified capability.

## Explore the full project

The original detailed project README remains available at [README.md](../README.md).

Key areas:
- [IMA vision and identity](../docs/)
- [Research](../research/)
- [Provider interoperability](../.ima/intelligence/PROVIDER_REGISTRY.json)
- [Universal Action Core](../services/)
- [Public product](https://imaosglobal.github.io/Ima-kernel/)
- [Issues and open collaboration](https://github.com/imaosglobal/Ima-kernel/issues)

## GitHub ecosystem learning

IMA continuously studies successful public projects and fast-growing technical ecosystems for reproducible practices in product clarity, onboarding, contributor experience, releases, security, accessibility, distribution and community health.

The learning rule is simple: **learn from success, reproduce the underlying mechanism, test it on IMA, keep it only when evidence shows improvement.**

---

**IMA — Human-Centered Intelligence**  
Human agency · evidence · learning · creation · cooperation
