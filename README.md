ChatWithVansh – What This Project Really Is

Live Project: https://chatwithvansh.hackthefuture.in

This project didn’t start as a “chatbot idea”.
It started with a simple question: “Can I build an AI that actually talks like us?”

Over the last 3 months, I’ve been building ChatWithVansh as a real, usable AI product — not a demo, not a clone, and not a prompt playground.

It’s a Hinglish AI companion that understands context, switches modes, handles failures gracefully, and feels natural to talk to — whether you’re casually chatting, asking something serious, or just time-passing.

How This AI Actually Works (Simple Explanation)

At the core, this is a hybrid AI system, not just hardcoded replies.

A Large Language Model (Google Gemini) handles real intelligence

Custom-written datasets kick in when needed to keep personality consistent

Edge functions manage logic, retries, and clean responses

External APIs are used only where they genuinely add value

If the AI can answer intelligently → it does
If the model fails or times out → it doesn’t break
If the user is casual → the tone stays casual
If the user is serious → the tone switches

That balance took time to get right.

Personality & Language

The AI speaks the way people actually talk:

Hinglish by default (Hindi + English, Roman script)

Pure Hindi mode for voice / call-style interactions

No robotic formatting

No markdown junk

No over-polished corporate tone

The persona is intentionally grounded — like a 20–22 year old developer from UP, not a “Silicon Valley assistant”.

Features That Were Built Intentionally

This is what’s live today:

Real-time AI chat with context memory

Clean UI focused on conversation, not gimmicks

Image generation (locked behind login)

Image understanding (send an image, get a real explanation)

Voice input & voice replies

Login system + subscriptions

Clean vs savage reply modes

Persistent chat history

Graceful error handling instead of fake replies

Nothing here is accidental. Every feature exists because it was tested, broken, and fixed.

Tech Stack (Used Because It Made Sense)

React + TypeScript for long-term maintainability

Tailwind for fast, consistent UI

Supabase for auth, database, and edge functions

Google Gemini for LLM intelligence

Perplexity for real-time web info when required

ElevenLabs for voice (TTS + STT)

No unnecessary tools. No hype stack.

Why This Project Exists

This project proves one thing clearly:

I can take an AI idea from scratch, design it, build it, break it, fix it, and ship it live.

It’s part of my larger vision under Hack The Future, but it also stands on its own as a serious LLM-based product.

Final Note

This is not a template project.
This is not auto-generated.
This is not built in a weekend.

It’s the result of consistent work over 3 months, real debugging, real decisions, and real deployment.

If you’re reading this as a developer, founder, or recruiter — feel free to open the site and talk to it.
That’s the best documentation.

