from dotenv import load_dotenv
import os
load_dotenv()

print("Testing YouTube Summarizer APIs...")
print("=" * 60)

# Test 1: YouTube API
print("\n1. Testing YouTube Transcript API...")
try:
    from youtube_transcript_api import YouTubeTranscriptApi
    api = YouTubeTranscriptApi()
    fetched = api.fetch('SSo_EIwHSd4')
    print(f"   ✓ YouTube API working: {len(fetched.snippets)} snippets fetched")
except Exception as e:
    print(f"   ✗ YouTube API failed: {e}")

# Test 2: Gemini API
print("\n2. Testing Gemini API...")
try:
    from crewai import Agent, Task, Crew, LLM
    
    llm = LLM(
        model='gemini/gemini-2.5-flash',
        api_key=os.getenv('GEMINI_API_KEY')
    )
    
    agent = Agent(
        role='Tester',
        goal='Test API connection',
        backstory='Testing agent',
        llm=llm,
        verbose=False,
        allow_delegation=False
    )
    
    task = Task(
        description='Say "Hello World" in exactly 2 words',
        agent=agent,
        expected_output='A greeting'
    )
    
    crew = Crew(
        agents=[agent],
        tasks=[task],
        verbose=False
    )
    
    result = crew.kickoff()
    output = result.raw if hasattr(result, 'raw') else str(result)
    print(f"   ✓ Gemini API working: {output[:50]}")
    
except Exception as e:
    print(f"   ✗ Gemini API failed: {e}")

# Test 3: Backend Health
print("\n3. Testing Backend Server...")
try:
    import requests
    response = requests.get('http://localhost:8000/api/health', timeout=5)
    if response.status_code == 200:
        print(f"   ✓ Backend server running: {response.json()}")
    else:
        print(f"   ✗ Backend returned status {response.status_code}")
except Exception as e:
    print(f"   ✗ Backend not running: {e}")
    print("   → Start with: python -m uvicorn main:app --reload")

# Test 4: Full Summary Test
print("\n4. Testing Full Summary (Brief)...")
try:
    from agents import summarize_transcript
    
    test_transcript = "Blockchain is a distributed ledger technology. It allows secure transactions without intermediaries. Each block contains data and is linked to previous blocks."
    
    summary = summarize_transcript(test_transcript, "brief")
    print(f"   ✓ Summary generated: {summary[:100]}...")
    
except Exception as e:
    print(f"   ✗ Summary failed: {e}")

print("\n" + "=" * 60)
print("Test complete!")
