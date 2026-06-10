import os
import json
import re
import time
from dotenv import load_dotenv
from crewai import Agent, Task, Crew, Process, LLM

# Load environment variables
load_dotenv()

# Configure Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    print("⚠ WARNING: GEMINI_API_KEY not set!")
else:
    print("✓ Gemini API key loaded")

# Rate limit handling
def retry_with_backoff(func, max_retries=3, initial_delay=2):
    """Retry a function with exponential backoff for rate limit errors"""
    for attempt in range(max_retries):
        try:
            return func()
        except Exception as e:
            error_msg = str(e)
            if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg or "rate" in error_msg.lower():
                if attempt < max_retries - 1:
                    delay = initial_delay * (2 ** attempt)
                    print(f"⚠ Rate limit hit, retrying in {delay}s... (attempt {attempt + 1}/{max_retries})")
                    time.sleep(delay)
                else:
                    print(f"✗ Max retries reached")
                    raise
            else:
                raise
    return None

def get_llm():
    """Get LLM for CrewAI using CrewAI's LLM class"""
    return LLM(
        model="gemini/gemini-2.5-flash",  # Using 1.5-flash: 1500 requests/day (vs 2.5-flash: 20/day)
        api_key=GEMINI_API_KEY,
        temperature=0.7
    )

# Define TWO main agents only
def create_summarizer_agent():
    """Create a specialized summarizer agent"""
    return Agent(
        role='Video Content Summarizer',
        goal='Create clear, concise, and well-structured summaries of video transcripts',
        backstory="""You are an expert content analyst with years of experience in 
        distilling complex information into digestible summaries. You excel at identifying 
        main themes, key points, and important details while maintaining clarity and coherence.""",
        verbose=False,
        allow_delegation=False,
        llm=get_llm()
    )

def create_extractor_agent():
    """Create a specialized data extractor agent"""
    return Agent(
        role='Content Data Extractor',
        goal='Extract key insights, sentiment, topics, and questions from video content',
        backstory="""You are a skilled data analyst who can quickly identify and extract 
        structured information from content. You excel at recognizing patterns, sentiment, 
        topics, and generating insightful questions.""",
        verbose=False,
        allow_delegation=False,
        llm=get_llm()
    )

def summarize_transcript(transcript: str, format_type: str = "detailed") -> str:
    """Generate a summary using CrewAI summarizer agent (1 API call)"""
    def _summarize():
        print(f"Creating summarizer agent for {format_type} format...")
        agent = create_summarizer_agent()
        
        # Limit transcript to 4000 chars for better context
        truncated_transcript = transcript[:4000]
        
        format_instructions = {
            "detailed": """Provide a comprehensive, well-formatted summary with:

📌 MAIN TOPIC
[Write the main topic/theme in 1-2 sentences]

🔑 KEY POINTS
• [Point 1]
• [Point 2]
• [Point 3]
• [Point 4]
• [Point 5]

📝 IMPORTANT DETAILS
[Write 2-3 sentences about important details]

💡 CONCLUSION
[Write the main takeaway in 1-2 sentences]

Make it clear, well-organized, and easy to read.""",
            "brief": "Provide a brief, engaging 2-3 sentence summary focusing on the core message and main takeaway. Make it clear and concise.",
            "bullet": """Summarize as 5-7 clear, concise bullet points:

• [Main point 1]
• [Main point 2]
• [Main point 3]
• [Main point 4]
• [Main point 5]
• [Main point 6]
• [Main point 7]

Make each point clear and actionable."""
        }
        
        instruction = format_instructions.get(format_type, format_instructions["detailed"])
        
        task = Task(
            description=f"""{instruction}

Transcript to summarize:
{truncated_transcript}""",
            agent=agent,
            expected_output="A well-structured summary of the video content"
        )
        
        print("Executing summarization task...")
        crew = Crew(
            agents=[agent],
            tasks=[task],
            process=Process.sequential,
            verbose=False
        )
        
        result = crew.kickoff()
        print("✓ Summary generated successfully")
        
        # Extract result properly
        if hasattr(result, 'raw'):
            return str(result.raw)
        else:
            return str(result)
    
    try:
        return retry_with_backoff(_summarize, max_retries=3, initial_delay=2)
    except Exception as e:
        print(f"Error in summarize_transcript: {str(e)}")
        import traceback
        traceback.print_exc()
        raise Exception(f"Summarization failed: {str(e)}")

def get_comprehensive_analysis(transcript: str, format_type: str = "detailed") -> dict:
    """Get comprehensive analysis using TWO CrewAI agents (2 API calls total)"""
    try:
        print("=" * 60)
        print("Running comprehensive analysis with 2 agents (2 API calls)")
        print("Agent 1: Summarizer | Agent 2: Extractor")
        print("=" * 60)
        
        # Truncate transcript
        truncated = transcript[:4000]
        
        # Agent 1: Summarizer
        summarizer = create_summarizer_agent()
        
        # Agent 2: Extractor
        extractor = create_extractor_agent()
        
        format_instructions = {
            "detailed": """a comprehensive, beautifully formatted summary with:

📌 MAIN TOPIC
[Main topic in 1-2 sentences]

🔑 KEY POINTS
• [Point 1]
• [Point 2]
• [Point 3]
• [Point 4]
• [Point 5]

📝 IMPORTANT DETAILS
[2-3 sentences about important details]

💡 CONCLUSION
[Main takeaway in 1-2 sentences]""",
            "brief": "a brief, engaging 2-3 sentence summary focusing on the core message",
            "bullet": """5-7 clear, concise bullet points:

• [Point 1]
• [Point 2]
• [Point 3]
• [Point 4]
• [Point 5]
• [Point 6]
• [Point 7]"""
        }
        
        summary_instruction = format_instructions.get(format_type, format_instructions["detailed"])
        
        # Task 1: Get Summary
        summary_task = Task(
            description=f"""Create {summary_instruction} for this video transcript.

Transcript:
{truncated}

Provide a well-structured summary.""",
            agent=summarizer,
            expected_output="A well-structured summary of the video content"
        )
        
        # Task 2: Extract all other data
        extraction_task = Task(
            description=f"""Extract structured data from this video transcript.

Transcript:
{truncated}

Return ONLY a valid JSON object with this EXACT structure (no markdown, no extra text):
{{
    "key_points": ["point 1", "point 2", "point 3", "point 4", "point 5"],
    "sentiment": {{
        "sentiment": "positive/neutral/negative",
        "tone": "brief description of tone",
        "confidence": 0.85
    }},
    "topics": ["topic1", "topic2", "topic3"],
    "questions": ["question 1?", "question 2?", "question 3?"]
}}

Make sure to return valid JSON only.""",
            agent=extractor,
            expected_output="A JSON object with extracted data"
        )
        
        print("Executing 2-agent analysis...")
        crew = Crew(
            agents=[summarizer, extractor],
            tasks=[summary_task, extraction_task],
            process=Process.sequential,
            verbose=False
        )
        
        def _execute():
            result = crew.kickoff()
            return result
        
        result = retry_with_backoff(_execute, max_retries=3, initial_delay=2)
        
        # Parse results
        summary_text = ""
        extracted_data = {
            "key_points": [],
            "sentiment": {"sentiment": "neutral", "tone": "informative", "confidence": 0.5},
            "topics": [],
            "questions": []
        }
        
        try:
            # Get summary from first task
            if hasattr(result, 'tasks_output') and len(result.tasks_output) >= 1:
                summary_text = str(result.tasks_output[0].raw if hasattr(result.tasks_output[0], 'raw') else result.tasks_output[0])
            else:
                summary_text = str(result.raw if hasattr(result, 'raw') else result)
            
            # Get extracted data from second task
            if hasattr(result, 'tasks_output') and len(result.tasks_output) >= 2:
                extraction_text = str(result.tasks_output[1].raw if hasattr(result.tasks_output[1], 'raw') else result.tasks_output[1])
                # Remove markdown code blocks if present
                extraction_text = re.sub(r'```json\s*|\s*```', '', extraction_text).strip()
                
                try:
                    extracted_data = json.loads(extraction_text)
                except json.JSONDecodeError as e:
                    print(f"⚠ JSON parsing failed: {str(e)}")
                    print(f"Extraction text: {extraction_text[:500]}")
            
            print("✓ Comprehensive analysis complete (2 API calls)")
            
            return {
                "summary": summary_text,
                "key_points": list(extracted_data.get("key_points", [])),
                "sentiment": dict(extracted_data.get("sentiment", {
                    "sentiment": "neutral",
                    "tone": "informative",
                    "confidence": 0.5
                })),
                "topics": list(extracted_data.get("topics", [])),
                "questions": list(extracted_data.get("questions", []))
            }
            
        except Exception as e:
            print(f"⚠ Result parsing failed: {str(e)}")
            return {
                "summary": summary_text if summary_text else "Summary not available",
                "key_points": [],
                "sentiment": {"sentiment": "neutral", "tone": "informative", "confidence": 0.5},
                "topics": [],
                "questions": []
            }
        
    except Exception as e:
        error_msg = str(e)
        print(f"Error in comprehensive analysis: {error_msg}")
        
        # Check if it's a quota error
        if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg or "quota" in error_msg.lower():
            return {
                "summary": "⚠ API rate limit reached. Please wait a moment and try again.",
                "key_points": [],
                "sentiment": {"sentiment": "neutral", "tone": "informative", "confidence": 0.5},
                "topics": [],
                "questions": []
            }
        
        # Try basic summary as fallback
        try:
            basic_summary = summarize_transcript(truncated, format_type)
            return {
                "summary": basic_summary,
                "key_points": [],
                "sentiment": {"sentiment": "neutral", "tone": "informative", "confidence": 0.5},
                "topics": [],
                "questions": []
            }
        except:
            return {
                "summary": f"Analysis failed: {error_msg}",
                "key_points": [],
                "sentiment": {"sentiment": "neutral", "tone": "informative", "confidence": 0.5},
                "topics": [],
                "questions": []
            }
