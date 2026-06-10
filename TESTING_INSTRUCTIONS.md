# Testing Instructions

## Current Status

❌ **API Quota Exhausted** - You've reached the free tier limit of 20 requests per day.

## When You Can Test

### Option 1: Wait 24 Hours
- Quota resets automatically 24 hours from your first request today
- You'll have 20 new requests

### Option 2: Use Paid API Key
- Enable billing on Google Cloud Console
- Get new API key from billing-enabled project
- Update `.env` file with new key
- Restart backend

## How to Test (Once Quota is Available)

### Method 1: Using the Test Script (Recommended)

1. **Make sure backend is running:**
   ```bash
   python -m uvicorn main:app --reload
   ```

2. **Run the test script:**
   ```bash
   python test_summarizer.py
   ```

3. **Choose an option:**
   - Option 1: Run all tests (uses 3 API calls)
   - Option 2: Quick test (uses 1 API call)

The script will:
- ✅ Test backend health
- ✅ Test basic summary (1 API call)
- ✅ Test full analysis (2 API calls)
- ✅ Show detailed results
- ✅ Display timing information

### Method 2: Using the Web Interface

1. **Make sure both servers are running:**
   ```bash
   # Terminal 1 - Backend
   python -m uvicorn main:app --reload
   
   # Terminal 2 - Frontend
   npm run dev
   ```

2. **Open browser:**
   - Go to http://localhost:5173

3. **Test with any YouTube URL:**
   - Paste a YouTube URL
   - Choose format (Detailed/Brief/Bullet)
   - Check/uncheck "Include Analysis"
   - Click "Summarize"

### Method 3: Using cURL

**Basic Summary (1 API call):**
```bash
curl -X POST http://localhost:8000/api/summarize \
  -H "Content-Type: application/json" \
  -d '{"url":"https://www.youtube.com/watch?v=dQw4w9WgXcQ","format":"brief","include_analysis":false}'
```

**Full Analysis (2 API calls):**
```bash
curl -X POST http://localhost:8000/api/summarize \
  -H "Content-Type: application/json" \
  -d '{"url":"https://www.youtube.com/watch?v=dQw4w9WgXcQ","format":"detailed","include_analysis":true}'
```

## Test URLs

Here are some good YouTube videos to test with:

1. **Short Music Video:**
   - https://www.youtube.com/watch?v=dQw4w9WgXcQ
   - Good for quick testing

2. **First YouTube Video:**
   - https://www.youtube.com/watch?v=jNQXAC9IVRw
   - Very short (18 seconds)

3. **Popular Video:**
   - https://www.youtube.com/watch?v=9bZkp7q19f0
   - Gangnam Style

4. **Educational Content:**
   - Any TED talk or tutorial video
   - Good for testing analysis features

## What to Expect

### Basic Summary (1 API call)
- Processing time: 10-20 seconds
- Returns: Summary + metadata
- API calls used: 1

### Full Analysis (2 API calls)
- Processing time: 20-40 seconds
- Returns:
  - Summary
  - 5 Key Points
  - Sentiment Analysis (sentiment, tone, confidence)
  - 3-5 Topics
  - 3 Questions
  - Metadata (duration, word count)
- API calls used: 2

## Troubleshooting

### "API Rate Limit Reached"
- **Cause**: Daily quota exhausted (20 requests/day on free tier)
- **Solution**: Wait 24 hours or upgrade to paid plan

### "Server returned non-JSON response"
- **Cause**: Backend not running or crashed
- **Solution**: Restart backend: `python -m uvicorn main:app --reload`

### "Connection refused"
- **Cause**: Backend not running
- **Solution**: Start backend on port 8000

### "Timeout"
- **Cause**: Video too long or API slow
- **Solution**: Try a shorter video or increase timeout

## API Usage Tracking

With the optimized 2-agent approach:

| Action | API Calls | Videos per Day (Free Tier) |
|--------|-----------|----------------------------|
| Basic Summary | 1 | 20 videos |
| Full Analysis | 2 | 10 videos |
| Mixed (10 basic + 5 full) | 20 | 15 videos total |

## Next Steps

1. ⏰ Wait for quota reset (or upgrade to paid)
2. 🧪 Run `python test_summarizer.py`
3. 🎉 Enjoy your optimized YouTube summarizer!

The application is fully functional and ready to use once you have API quota available.
