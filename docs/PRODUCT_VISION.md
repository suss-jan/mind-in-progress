# A Mind in Progress — Product vision

**Status:** Design reference. The actual deployable website source has not yet been imported into this repository.

**Published prototype:** https://a-mind-in-progress.susanliu0213.chatgpt.site

## Purpose
A cinematic, scroll-driven personal digital garden. Invite visitors to discuss ideas, collaborate, and explore how Susan thinks through technology, learning, craft, patterns, and meaning. It is not a conventional résumé or project-card portfolio.

The target mood is approximately **70% intellectual elegance / 30% human warmth**.

## Experience structure
1. **Invitation** — a greeting as a sculptural typographic encounter. Future design exploration includes 3D character shapes assembling into “Hi, shall we have a chat?” followed by a playful dimensional 😄.
2. **Museum exterior and sculptural head** — clean white, graphite, cool/neutral greys; the head is an architectural container, not a constantly recurring navigation icon.
3. **Systems Lab** — enter the head and encounter a curated lab of actual experiments.
4. **Learning Studio** — interactive knowledge replacing static slides.
5. **Craft Atelier** — heritage, tailoring, and thoughtful modernization.
6. **Pattern Observatory** — data, signals, analysis and emerging patterns.
7. **Window pause** — a brief, quiet view outside with one passing bird, immediately before the final room.
8. **Library of Meaning** — literature, philosophy, open questions.
9. **Commons** — pull back to reveal the connected mind, revisit rooms, and invite conversation.

Keep one continuous internal route. Avoid repeatedly zooming out to the entire head between rooms. The final full-head reveal should feel earned.

## Navigation and visual priorities
- **Scroll = guided journey.** The preferred baseline is guided camera movement, not free-roaming or mandatory free-look.
- **Click = optional depth.** Project/study details may open from physical exhibit objects, but should not interrupt the primary narrative.
- **Thought thread = continuity, not sole navigation.** The camera must frame objects and text clearly; the thread must not force awkward angles or crop exhibits.
- **Systems → Learning:** use a direct staircase transition. The window belongs before Library of Meaning.
- **Readable composition:** all critical copy must be visible in the camera's actual screen-space frame, including on portrait mobile.
- **Restraint:** one core belief and one memorable hero moment per room. Empty space is intentional.
- **Neutral lighting:** exterior, Commons and side name-card should be white / grey / graphite, not cream/gold/yellow. Room palettes may shift deliberately, especially Craft.
- **Side name-card:** discreet Susan Liu card without emoji-style external link icons.
- **Performance:** responsive scroll-camera coupling matters as much as visual smoothness. Avoid stacked smoothing and unnecessary movement.

## Room direction

### 01 / Systems Lab
**Editorial direction:** Explore emerging AI capabilities, understand how they work, and make them useful.

The earlier **REASON → MEMORY → ACTION → HUMAN GATE** installation was judged too abstract to sustain as the main room structure. It should not be treated as the finalized exhibit plan.

Emerging exhibit candidates:
- **My AI Lab** — Hermes / local model setup and what lives beneath the chat box.
- **AI memory management** — context, retrieval, persistence, privacy, forgetting.
- **Agentic workflows** — when a prompt becomes a process: tools, orchestration, verification, human approval.
- **Security & ethics** — cross-cutting principles and practical questions; content still to be curated.

Not every exhibit needs an existing complete repo. Distinguish *build*, *study*, *experiment*, *question*, and *work in progress*. Avoid invented case studies and proprietary material.

### 02 / Learning Studio
**Belief:** Knowledge does not have to stay trapped in static formats.

Examples to develop later: interactive quantum learning, accounting concepts, living educational content, and collaborative learning. The primary visual metaphor is a slide releasing its contents into an explorable space.

### 03 / Craft Atelier
**Belief:** Progress need not erase what came before.

Tailoring, craftsmanship, 傳承, and the careful integration of modern tools with inherited practice. Warmer tactile materiality is intentional here.

### 04 / Pattern Observatory
**Belief:** Patterns become visible inside complexity.

Data/analysis/market curiosity and emerging signals. Any demonstration trading/market graphics should be explicitly illustrative or synthetic unless real publishable data is supplied.

### 05 / Library of Meaning
**Belief:** Still to be written in Susan's own words.

A contemplative space for literature, philosophy, Camus, Kafka and open questions. Sparse, conversational, not a dramatic finale full of effects.

## Content & implementation policy
- Preserve existing site assets/source when imported; do not reconstruct from published text and claim equivalence.
- Do not publish employer/client confidential material, secrets, credentials, internal workflows, or sensitive datasets.
- Content is intentionally incomplete; placeholders should look like a digital garden in progress.
- Evaluate the **actual** website stack first. Three.js, R3F, GSAP and scroll libraries are options, not mandated migrations.
- On first real-code import, capture build/run instructions, required environment configuration (without secrets), asset licenses, accessibility and mobile behaviour.

## Working principle
**Default view tells the story. Optional discovery reveals personality. Opening an exhibit provides depth.**

This document records the creative direction, not a claim that the source code is currently present in GitHub.
