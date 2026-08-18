# NeuraStudio — A Generative AI Studio for Conversational Assistance and AI-Driven Image Synthesis

> One workspace, two generative capabilities: talk to an AI assistant, or generate images from text — all from a single interface.

---

## Overview

NeuraStudio is a multi-modal generative AI web application that brings together two distinct AI-powered capabilities — conversational assistance and text-to-image synthesis — into a single, unified workspace. Rather than switching between separate tools for chatting with an AI and generating images, users interact with one interface that intelligently routes their request to the appropriate generative pipeline.

The project was built as a semester project to explore how modern LLM and generative-AI APIs can be orchestrated together in a single full-stack application, with careful attention to prompt engineering and responsive UI/UX design.

## Problem Statement

Working with generative AI today typically requires juggling multiple disconnected tools: one platform for conversational AI, another for AI image generation — each with its own interface, learning curve, and context-switching cost. For students, hobbyist developers, and early-stage builders, this fragmentation slows down experimentation and makes it harder to explore ideas quickly.

There was no lightweight, unified workspace where a user could type a plain-language prompt and immediately get back either a conversational answer or a generated image — without leaving a single screen.

## Solution

NeuraStudio addresses this by providing a single chat-style interface with **mode switching**. The user picks a mode (Assistant or Image), types a natural-language prompt, and the system:

- Selects a purpose-built system prompt tailored to that mode,
- Routes the request to the correct backend AI provider,
- Returns and renders the result appropriately — as formatted conversational text, or as a generated image.

This removes the friction of switching tools and gives users a fast, conversational way to go from an idea to a tangible output.

## Key Features

- **Two generative modes in one interface**
  - **Assistant Mode** — conversational, markdown-formatted Q&A responses
  - **Image Mode** — text prompt → AI-generated image
- **Purpose-engineered system prompts** — each mode uses a separately tuned system prompt suited to its task (conversational tone vs. visual-generation instructions)
- **Real-time, streaming-style UI** — assistant responses appear progressively (typewriter effect) for a natural, responsive feel
- **Fully responsive, modern dark UI** — built with Tailwind CSS

## Methodology

The project was developed using an iterative, feature-by-feature build process:

1. **Requirement scoping** — identified two core generative use cases (conversational assistance and image generation) to demonstrate a practical, multi-modal application of generative AI.
2. **System prompt design** — system prompts for each mode were iteratively written and refined by testing real user inputs and adjusting instructions until output quality and consistency were reliable.
3. **API integration** — connected the application to two different generative AI providers (Groq for conversational text generation, xAI for image generation), handling authentication, error states, and response parsing for each.
4. **Frontend development** — built a responsive, chat-style interface in Next.js/React with mode switching and progressive response animation.
5. **Testing & refinement** — tested across prompt variations and screen sizes, refining error handling and UI responsiveness.

## How It Works

1. The user selects a mode (Assistant or Image) and submits a prompt.
2. The prompt is sent to the corresponding API route, which selects a mode-specific system prompt and calls the relevant generative model.
3. **Assistant mode** calls a Groq-hosted LLM (`llama-3.1-8b-instant`) and returns a markdown-formatted conversational response.
4. **Image mode** sends the prompt to an xAI (Grok Imagine) image-generation endpoint and displays the returned image.

## Architecture

```
┌─────────────────────────────┐
│         Client (UI)          │
│  Next.js + React + Tailwind  │
│  Mode selector: Assistant /  │
│  Image                       │
└──────────────┬───────────────┘
               │ POST prompt + mode
               ▼
┌─────────────────────────────┐
│        API Routes (Next.js)  │
│  /api/generate  → conversation │
│  /api/image     → images       │
└──────┬────────────────┬──────┘
       │                │
       ▼                ▼
┌─────────────┐   ┌──────────────┐
│  Groq API     │   │   xAI API     │
│  llama-3.1-   │   │  grok-imagine │
│  8b-instant   │   │  -image       │
└──────┬────────┘   └───────┬───────┘
       │                    │
       ▼                    ▼
 Parsed conversational   Generated image
      response                URL
       │                    │
       ▼                    ▼
┌─────────────────────────────┐
│   Rendered in UI:             │
│   - Markdown chat message     │
│   - Image display             │
└─────────────────────────────┘
```

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Markdown rendering | react-markdown + remark-gfm |
| Conversational generation | Groq API (`llama-3.1-8b-instant`) |
| Image generation | xAI API (`grok-imagine-image`) |

## Getting Started

```bash
# clone the repository
git clone https://github.com/<your-username>/neurastudio.git
cd neurastudio

# install dependencies
npm install

# add your API keys
echo "GROQ_API_KEY=your_key_here" >> .env.local
echo "XAI_API_KEY=your_key_here" >> .env.local

# run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to use the studio.

## Project Structure

```
app/
├── layout.tsx              # Root layout, fonts, metadata
├── page.tsx                 # Main chat + image interface
├── globals.css               # Tailwind + theme tokens
└── api/
    ├── generate/route.js      # Groq-backed conversational generation (Assistant mode)
    └── image/route.js          # xAI-backed image generation (Image mode)
```

## Roadmap

Planned extensions:

- [ ] **Domain-grounded knowledge base** — connect Assistant mode to real, structured data (retrieval-augmented generation) for accurate, source-grounded answers
- [ ] Conversation memory across sessions
- [ ] Style/parameter controls for image generation (aspect ratio, style presets)
- [ ] Multi-turn image refinement (edit a previously generated image via follow-up prompts)

## Team

This project was built collaboratively by a 3-member team, with equal contribution across development:

- **Sikandar Abbas**
- **Ali Hamza**
- **Ali Akbar**

## My Contribution — Team Roles

**Sikandar Abbas** — Led the AI integration layer of the project. Designed and iteratively refined the system prompts for both the Assistant mode (conversational tone, markdown-structured output rules) and the Image mode (prompt formatting for the image-generation request). Implemented the connection to the Groq API (`llama-3.1-8b-instant`) for conversational responses and the xAI API (`grok-imagine-image`) for image generation, including request handling, authentication via environment variables, and error handling for failed API calls.

**Ali Hamza** — Built the core chat interface in Next.js/React, including the message list, input box, and the mode-switch control between Assistant and Image modes. Implemented the progressive "typewriter" text animation for assistant responses and integrated `react-markdown` with `remark-gfm` so formatted responses (headers, lists, bold text) render correctly in the chat.

**Ali Akbar** — Developed the Image mode display component, handling the generated image rendering and loading/error states while a request is in progress. Styled the overall interface using Tailwind CSS (dark theme, responsive layout across screen sizes), and carried out functional testing across both modes — verifying prompt handling, API error cases, and UI behavior on different devices.

## Author / Contact

**Sikandar Abbas**
BS Computer Science, Green International University, Pakistan
[sikandar.info5@gmail.com](mailto:sikandar.info5@gmail.com)
