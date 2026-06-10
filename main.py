from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from youtube_transcript_api import YouTubeTranscriptApi
from agents import (
    summarize_transcript,
    get_comprehensive_analysis
)
import re
from typing import Optional
from dotenv import load_dotenv
import os
import requests
import io

# Load environment variables from .env file
load_dotenv()

# Verify API key is set
if not os.getenv("GEMINI_API_KEY"):
    print("WARNING: GEMINI_API_KEY not set! Please set it in .env file or environment variables.")

ELEVENLABS_API_KEY = os.getenv("ELEVENLABS_API_KEY")
if ELEVENLABS_API_KEY and ELEVENLABS_API_KEY != "your_elevenlabs_api_key_here":
    print("⚠ ElevenLabs API key found but account may be flagged - Browser TTS recommended")
else:
    print("ℹ ElevenLabs API key not set - using browser TTS only")

app = FastAPI(title="YouTube Summarizer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class VideoRequest(BaseModel):
    url: str
    format: Optional[str] = "detailed"  # detailed, brief, bullet
    include_analysis: Optional[bool] = False

def extract_video_id(url: str) -> str:
    patterns = [
        r'(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)',
        r'youtube\.com\/embed\/([^&\n?#]+)',
    ]
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return match.group(1)
    raise ValueError("Invalid YouTube URL")

@app.post("/api/summarize")
async def summarize_video(request: VideoRequest):
    try:
        print(f"\n{'='*60}")
        print(f"NEW REQUEST RECEIVED")
        print(f"{'='*60}")
        print(f"URL: {request.url}")
        print(f"Format: {request.format}")
        print(f"Include Analysis: {request.include_analysis}")
        
        # Step 1: Extract video ID
        try:
            video_id = extract_video_id(request.url)
            print(f"✓ Video ID extracted: {video_id}")
        except Exception as e:
            print(f"✗ Failed to extract video ID: {str(e)}")
            raise HTTPException(status_code=400, detail=f"Invalid YouTube URL: {str(e)}")
        
        # Step 2: Get transcript
        try:
            print("Fetching transcript...")
            api = YouTubeTranscriptApi()
            fetched = api.fetch(video_id)
            transcript_list = [{"text": snippet.text, "start": snippet.start, "duration": snippet.duration} 
                             for snippet in fetched.snippets]
            transcript = " ".join([item['text'] for item in transcript_list])
            print(f"✓ Transcript fetched: {len(transcript)} characters")
        except Exception as e:
            print(f"✗ Failed to fetch transcript: {str(e)}")
            raise HTTPException(status_code=400, detail=f"Could not fetch transcript: {str(e)}")
        
        # Step 3: Calculate metadata
        try:
            duration = transcript_list[-1]['start'] + transcript_list[-1]['duration'] if transcript_list else 0
            word_count = len(transcript.split())
            
            metadata = {
                "video_id": video_id,
                "duration": round(duration),
                "word_count": word_count,
                "transcript_length": len(transcript)
            }
            print(f"✓ Metadata calculated: {metadata}")
        except Exception as e:
            print(f"⚠ Metadata calculation failed: {str(e)}")
            metadata = {"video_id": video_id, "duration": 0, "word_count": 0}
        
        # Step 4: Generate summary
        try:
            print(f"Starting summarization (format: {request.format}, analysis: {request.include_analysis})...")
            
            if request.include_analysis:
                print("Running comprehensive analysis...")
                analysis = get_comprehensive_analysis(transcript, request.format)
                
                response_data = {
                    "summary": str(analysis.get("summary", "Summary not available")),
                    "key_points": list(analysis.get("key_points", [])),
                    "sentiment": dict(analysis.get("sentiment", {"sentiment": "neutral", "tone": "informative", "confidence": 0.5})),
                    "topics": list(analysis.get("topics", [])),
                    "questions": list(analysis.get("questions", [])),
                    "metadata": metadata
                }
                print("✓ Comprehensive analysis complete")
                
            else:
                print("Running basic summary...")
                summary = summarize_transcript(transcript, request.format)
                
                response_data = {
                    "summary": str(summary),
                    "metadata": metadata
                }
                print("✓ Basic summary complete")
            
            print(f"✓ Returning response with {len(str(response_data))} characters")
            return response_data
            
        except Exception as e:
            error_msg = str(e)
            print(f"✗ Summarization failed: {error_msg}")
            import traceback
            traceback.print_exc()
            
            # Check if it's a quota error
            if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg or "quota" in error_msg.lower():
                raise HTTPException(
                    status_code=429,
                    detail="API rate limit reached. Please wait a moment and try again. If you have credits, this is a temporary rate limit (requests per minute), not a quota issue."
                )
            
            raise HTTPException(
                status_code=500,
                detail=f"Summarization failed: {error_msg}"
            )
                
    except HTTPException:
        raise
    except Exception as e:
        print(f"✗ Unexpected error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"An unexpected error occurred: {str(e)}"
        )

@app.post("/api/text-to-speech")
async def text_to_speech(request: dict):
    """Convert text to speech using ElevenLabs API"""
    try:
        text = request.get("text", "")
        voice_id = request.get("voice_id", "21m00Tcm4TlvDq8ikWAM")  # Default: Rachel voice
        
        if not text:
            raise HTTPException(status_code=400, detail="Text is required")
        
        if not ELEVENLABS_API_KEY or ELEVENLABS_API_KEY == "your_elevenlabs_api_key_here":
            raise HTTPException(
                status_code=400, 
                detail="ElevenLabs API key not configured. Please add ELEVENLABS_API_KEY to .env file"
            )
        
        # Clean text (remove emojis)
        clean_text = re.sub(r'[📌🔑📝💡•✓❓]', '', text)
        
        # ElevenLabs API endpoint
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
        
        headers = {
            "Accept": "audio/mpeg",
            "Content-Type": "application/json",
            "xi-api-key": ELEVENLABS_API_KEY
        }
        
        data = {
            "text": clean_text,
            "model_id": "eleven_turbo_v2_5",
            "voice_settings": {
                "stability": 0.5,
                "similarity_boost": 0.75,
                "style": 0.0,
                "use_speaker_boost": True
            }
        }
        
        print(f"Generating speech with ElevenLabs (voice: {voice_id})...")
        response = requests.post(url, json=data, headers=headers)
        
        if response.status_code != 200:
            error_detail = response.json() if response.headers.get('content-type') == 'application/json' else response.text
            print(f"ElevenLabs API error: {error_detail}")
            
            # Check for specific permission error
            if isinstance(error_detail, dict) and 'message' in error_detail:
                error_msg = error_detail['message']
                if 'permission' in error_msg.lower() or 'text_to_speech' in error_msg.lower():
                    raise HTTPException(
                        status_code=403,
                        detail="Your ElevenLabs API key doesn't have text-to-speech permission. Please upgrade your account at https://elevenlabs.io/pricing or use Browser TTS (free)."
                    )
            
            raise HTTPException(
                status_code=response.status_code,
                detail=f"ElevenLabs API error: {error_detail}"
            )
        
        print("✓ Speech generated successfully")
        
        # Return audio stream
        return StreamingResponse(
            io.BytesIO(response.content),
            media_type="audio/mpeg",
            headers={
                "Content-Disposition": "inline; filename=speech.mp3"
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error in text-to-speech: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/health")
async def health():
    return {"status": "ok"}

# Serve static files
try:
    app.mount("/", StaticFiles(directory="dist", html=True), name="static")
except:
    pass
