# YouTube Transcript Summarizer

AI-powered YouTube video summarizer built with FastAPI, React, CrewAI, and Google Gemini. Paste a YouTube URL and get a structured summary, analysis, and optional audio narration.

## Features

- 🎯 Multiple summary formats (Detailed, Brief, Bullet Points)
- 🤖 Specialized CrewAI agents for summarization and content analysis
- 📊 Sentiment analysis with confidence scores
- 🏷️ Automatic topic extraction
- ❓ Thought-provoking question generation
- 📈 Video metadata (duration, word count)
- 🔊 Text-to-speech narration (ElevenLabs API, with free browser TTS fallback)
- 💾 Recent summaries history
- 📱 Responsive modern UI with animations

## Tech Stack

- **Backend**: FastAPI, CrewAI, LangChain, Google Gemini (`gemini-2.5-flash`)
- **Frontend**: React, Vite
- **Transcripts**: `youtube-transcript-api`
- **Text-to-speech**: ElevenLabs API (optional)

## Requirements

- Python 3.8+
- Node.js 16+
- A Google Gemini API key
- (Optional) An ElevenLabs API key for high-quality TTS

## Setup

```bash
# Install Python dependencies
pip install -r requirements.txt

# Install Node dependencies
npm install

# Create a .env file (see .env.example)
```

Example `.env`:

```env
# Required — get a key at https://makersuite.google.com/app/apikey
GEMINI_API_KEY=your_gemini_key_here

# Optional — enables ElevenLabs TTS; without it, browser TTS is used
ELEVENLABS_API_KEY=your_elevenlabs_key_here
```

## Run

### Development (two terminals)

Terminal 1 — Backend:
```bash
python -m uvicorn main:app --reload --port 8000
```

Terminal 2 — Frontend:
```bash
npm run dev
```

### Production

```bash
# Build the frontend
npm run build

# Run the backend (serves both the API and the built static files)
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

## Usage

1. Open http://localhost:5173 (dev) or http://localhost:8000 (prod)
2. Enter a YouTube URL
3. Choose a summary format and options
4. Click **Summarize**
5. (Optional) Use the audio controls to listen to the summary

## CrewAI Agents

The app uses two specialized CrewAI agents, structured to minimize API calls:

- **Video Content Summarizer** — creates structured summaries in the selected format.
- **Content Data Extractor** — extracts key points, sentiment, topics, and questions in a single call.

**API usage per request:**
- Basic summary: 1 API call
- Full analysis (`include_analysis`): 2 API calls

## API Reference

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `POST` | `/api/summarize` | Summarize a video. Body: `{ "url", "format", "include_analysis" }` |
| `POST` | `/api/text-to-speech` | Convert text to speech via ElevenLabs. Body: `{ "text", "voice_id" }` |
| `GET`  | `/api/health` | Health check |

`format` accepts `detailed`, `brief`, or `bullet`.

## Notes on API Quotas

The Gemini free tier has daily request limits that vary by model. If you hit a
`429` / `RESOURCE_EXHAUSTED` error, wait for the quota to reset or upgrade your
plan at https://ai.google.dev/pricing. To conserve quota, leave "Include
Analysis" off for basic summaries and prefer the "Brief" format.
