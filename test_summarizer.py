"""
Test script for YouTube Summarizer
Run this once your API quota resets to test the application
"""

import requests
import json
import time

# Test YouTube URLs (various types of content)
TEST_URLS = [
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",  # Music video (short)
    "https://www.youtube.com/watch?v=jNQXAC9IVRw",  # "Me at the zoo" - first YouTube video
    "https://www.youtube.com/watch?v=9bZkp7q19f0",  # Gangnam Style
]

API_BASE_URL = "http://localhost:8000"

def test_health():
    """Test if the backend is running"""
    print("\n" + "="*60)
    print("Testing Backend Health...")
    print("="*60)
    
    try:
        response = requests.get(f"{API_BASE_URL}/api/health", timeout=5)
        if response.status_code == 200:
            print("✅ Backend is running!")
            return True
        else:
            print(f"❌ Backend returned status code: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to backend. Make sure it's running on http://localhost:8000")
        return False
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return False

def test_basic_summary(url, format_type="brief"):
    """Test basic summary (1 API call)"""
    print("\n" + "="*60)
    print(f"Testing Basic Summary ({format_type} format)")
    print(f"URL: {url}")
    print("="*60)
    
    try:
        payload = {
            "url": url,
            "format": format_type,
            "include_analysis": False
        }
        
        print("Sending request...")
        start_time = time.time()
        
        response = requests.post(
            f"{API_BASE_URL}/api/summarize",
            json=payload,
            timeout=120
        )
        
        elapsed_time = time.time() - start_time
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Success! (took {elapsed_time:.2f}s)")
            print(f"\n📝 Summary:")
            print("-" * 60)
            print(data.get('summary', 'No summary'))
            print("-" * 60)
            
            if 'metadata' in data:
                meta = data['metadata']
                print(f"\n📊 Metadata:")
                print(f"  - Video ID: {meta.get('video_id', 'N/A')}")
                print(f"  - Duration: {meta.get('duration', 0)}s")
                print(f"  - Word Count: {meta.get('word_count', 0)}")
            
            return True
        else:
            print(f"❌ Failed with status code: {response.status_code}")
            try:
                error_data = response.json()
                print(f"Error: {error_data.get('detail', 'Unknown error')}")
            except:
                print(f"Response: {response.text[:200]}")
            return False
            
    except requests.exceptions.Timeout:
        print("❌ Request timed out (>120s)")
        return False
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return False

def test_full_analysis(url, format_type="detailed"):
    """Test full analysis with all features (2 API calls)"""
    print("\n" + "="*60)
    print(f"Testing Full Analysis ({format_type} format)")
    print(f"URL: {url}")
    print("="*60)
    
    try:
        payload = {
            "url": url,
            "format": format_type,
            "include_analysis": True
        }
        
        print("Sending request...")
        print("⚠️  This uses 2 API calls (Summarizer + Extractor agents)")
        start_time = time.time()
        
        response = requests.post(
            f"{API_BASE_URL}/api/summarize",
            json=payload,
            timeout=180
        )
        
        elapsed_time = time.time() - start_time
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Success! (took {elapsed_time:.2f}s)")
            
            print(f"\n📝 Summary:")
            print("-" * 60)
            print(data.get('summary', 'No summary'))
            print("-" * 60)
            
            if data.get('key_points'):
                print(f"\n🔑 Key Points:")
                for i, point in enumerate(data['key_points'], 1):
                    print(f"  {i}. {point}")
            
            if data.get('sentiment'):
                sent = data['sentiment']
                print(f"\n😊 Sentiment:")
                print(f"  - Sentiment: {sent.get('sentiment', 'N/A')}")
                print(f"  - Tone: {sent.get('tone', 'N/A')}")
                print(f"  - Confidence: {sent.get('confidence', 0):.2f}")
            
            if data.get('topics'):
                print(f"\n🏷️  Topics:")
                print(f"  {', '.join(data['topics'])}")
            
            if data.get('questions'):
                print(f"\n❓ Questions:")
                for i, q in enumerate(data['questions'], 1):
                    print(f"  {i}. {q}")
            
            if 'metadata' in data:
                meta = data['metadata']
                print(f"\n📊 Metadata:")
                print(f"  - Video ID: {meta.get('video_id', 'N/A')}")
                print(f"  - Duration: {meta.get('duration', 0)}s")
                print(f"  - Word Count: {meta.get('word_count', 0)}")
            
            return True
        else:
            print(f"❌ Failed with status code: {response.status_code}")
            try:
                error_data = response.json()
                print(f"Error: {error_data.get('detail', 'Unknown error')}")
            except:
                print(f"Response: {response.text[:200]}")
            return False
            
    except requests.exceptions.Timeout:
        print("❌ Request timed out (>180s)")
        return False
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return False

def run_all_tests():
    """Run all tests"""
    print("\n" + "="*60)
    print("🧪 YouTube Summarizer Test Suite")
    print("="*60)
    
    # Test 1: Health check
    if not test_health():
        print("\n❌ Backend is not running. Please start it first:")
        print("   python -m uvicorn main:app --reload")
        return
    
    # Wait a bit
    time.sleep(2)
    
    # Test 2: Basic summary (uses 1 API call)
    print("\n\n📌 TEST 1: Basic Summary (Brief Format)")
    print("This uses 1 API call")
    success1 = test_basic_summary(TEST_URLS[0], "brief")
    
    if not success1:
        print("\n⚠️  Test failed. Check if API quota is available.")
        print("If you see 'quota exceeded', wait 24 hours or use a paid API key.")
        return
    
    # Wait between tests
    print("\n⏳ Waiting 5 seconds before next test...")
    time.sleep(5)
    
    # Test 3: Full analysis (uses 2 API calls)
    print("\n\n📌 TEST 2: Full Analysis (Detailed Format)")
    print("This uses 2 API calls (Summarizer + Extractor)")
    success2 = test_full_analysis(TEST_URLS[0], "detailed")
    
    # Summary
    print("\n\n" + "="*60)
    print("📊 Test Summary")
    print("="*60)
    print(f"Basic Summary: {'✅ PASSED' if success1 else '❌ FAILED'}")
    print(f"Full Analysis: {'✅ PASSED' if success2 else '❌ FAILED'}")
    
    if success1 and success2:
        print("\n🎉 All tests passed!")
        print("\n💡 API Calls Used: 3 (1 for basic + 2 for full analysis)")
        print("   You have ~17 calls remaining today (if on free tier)")
    else:
        print("\n⚠️  Some tests failed. Check the errors above.")

def quick_test():
    """Quick test with just one URL"""
    print("\n" + "="*60)
    print("🚀 Quick Test - Basic Summary")
    print("="*60)
    
    if not test_health():
        print("\n❌ Backend is not running. Please start it first:")
        print("   python -m uvicorn main:app --reload")
        return
    
    test_basic_summary(TEST_URLS[0], "brief")

if __name__ == "__main__":
    import sys
    
    print("""
╔══════════════════════════════════════════════════════════╗
║       YouTube Summarizer - Test Script                  ║
╚══════════════════════════════════════════════════════════╝

Options:
  1. Run all tests (uses 3 API calls)
  2. Quick test (uses 1 API call)
  3. Exit

⚠️  Make sure the backend is running:
   python -m uvicorn main:app --reload
""")
    
    choice = input("Enter your choice (1-3): ").strip()
    
    if choice == "1":
        run_all_tests()
    elif choice == "2":
        quick_test()
    elif choice == "3":
        print("Goodbye!")
    else:
        print("Invalid choice. Running quick test...")
        quick_test()
