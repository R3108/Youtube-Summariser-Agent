# YouTube Transcript Summarizer

AI-powered YouTube video summarizer using FastAPI, React, CrewAI, and Gemini AI.

## Features

- 🎯 Multiple summary formats (Detailed, Brief, Bullet Points)
- 🤖 Specialized CrewAI agents for different analysis tasks
- 📊 Sentiment analysis with confidence scores
- 🏷️ Automatic topic extraction
- ❓ Thought-provoking question generation
- 📈 Video metadata (duration, word count)
- 💾 Recent summaries history
- 📱 Responsive modern UI with animations

## Setup

```bash
# Install Python dependencies
pip install -r requirements.txt

# Install Node dependencies
npm install

# Create .env file and add your Gemini API key
# Get your key from: https://makersuite.google.com/app/apikey
echo "GEMINI_API_KEY=your_key_here" > .env
```

## Important: API Quota Limits

⚠️ **Gemini API Free Tier Limits:**
- **20 requests per day** for gemini-pro model
- Each request with "Include Analysis" now uses **ONLY 2 API calls** (optimized!)
  - 1 call for summary (Summarizer Agent)
  - 1 call for all other data: key points, sentiment, topics, questions (Extractor Agent)
- Basic summary (without analysis) uses **1 API call**

**Optimization:**
- ✅ Reduced from 5 API calls to 2 API calls per comprehensive analysis
- ✅ 60% reduction in API usage!
- ✅ You can now process 10 videos per day with full analysis (instead of 4)

**If you see "API Quota Exceeded" error:**
- The free tier limit of 20 requests/day has been reached
- Wait 24 hours for quota reset
- Or upgrade at https://ai.google.dev/pricing

**Tips to manage quota:**
- ✅ With optimization, you get 10 full analyses per day
- ✅ Uncheck "Include Analysis" for basic summaries (1 call each = 20 videos/day)
- ✅ Use "Brief" format for faster processing
- ✅ Consider upgrading to paid plan for production use (1000+ requests/day)

## Run

### Development (separate terminals)

Terminal 1 - Backend:
```bash
python -m uvicorn main:app --reload --port 8000
```

Terminal 2 - Frontend:
```bash
npm run dev
```

### Production

```bash
# Build frontend
npm run build

# Run backend (serves both API and static files)
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

## Usage

1. Open http://localhost:5173 (dev) or http://localhost:8000 (prod)
2. Enter a YouTube URL
3. Choose format and options
4. Click "Summarize"

## CrewAI Agents

The application uses TWO specialized CrewAI agents (optimized for minimal API calls):

- **Video Content Summarizer**: Creates structured summaries in various formats
- **Content Data Extractor**: Extracts key points, sentiment, topics, and questions in one call

**API Efficiency:**
- Basic Summary: 1 API call
- Full Analysis: 2 API calls (was 5 before optimization)
- 60% reduction in API usage!

## Requirements

- Python 3.8+
- Node.js 16+
- Gemini API key

## Tech Stack

- **Backend**: FastAPI, CrewAI, LangChain, Google Gemini AI
- **Frontend**: React, Vite
- **Styling**: Custom CSS with animations
