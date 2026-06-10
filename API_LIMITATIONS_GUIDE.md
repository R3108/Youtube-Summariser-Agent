# 🚫 API Limitations - Complete Guide

## Current Situation

You're experiencing API rate limitations with the Gemini API. Here's everything you need to know:

## 📊 Gemini API Free Tier Limits

### Daily Quotas
- **Requests per Day**: 20 requests
- **Requests per Minute**: 2 requests
- **Tokens per Minute**: 32,000 tokens
- **Tokens per Day**: Unlimited (but limited by request count)

### What This Means
- You can make 20 API calls per day
- Maximum 2 calls per minute (30-second gap between calls)
- Each video transcript uses ~1,000-3,000 tokens

## 🔢 Your Current Usage

With the optimized 2-agent approach:

| Action | API Calls | Videos per Day |
|--------|-----------|----------------|
| Basic Summary | 1 call | 20 videos |
| Full Analysis | 2 calls | 10 videos |
| Mixed (10 basic + 5 full) | 20 calls | 15 videos total |

## ⚠️ Why You're Getting Rate Limited

1. **Daily Quota Exhausted**: You've used all 20 requests today
2. **Testing & Development**: Multiple test runs consumed the quota
3. **Free Tier Restrictions**: Very limited for development/testing

## ✅ Solutions

### Solution 1: Wait for Reset (Free)

**When**: 24 hours from your first request today
**Cost**: Free
**Quota**: 20 new requests

**How to Check When It Resets**:
- Note the time of your first request today
- Add 24 hours
- Quota resets automatically

**Best For**: 
- Personal projects
- Low-volume testing
- Learning/experimentation

---

### Solution 2: Upgrade to Paid Plan (Recommended)

**Cost**: ~$0.075 per 1 million tokens (very cheap!)
**Quota**: Much higher limits
- 1,000+ requests per day
- 10 requests per minute
- 4 million tokens per minute

**How to Upgrade**:

1. **Go to Google Cloud Console**
   - https://console.cloud.google.com/

2. **Create/Select Project**
   - Click "Select a project" → "New Project"
   - Name it (e.g., "YouTube Summarizer")
   - Click "Create"

3. **Enable Billing**
   - Go to: https://console.cloud.google.com/billing
   - Click "Link a billing account"
   - Add payment method (credit/debit card)
   - You won't be charged unless you exceed free tier

4. **Enable Generative Language API**
   - Go to: https://console.cloud.google.com/apis/library
   - Search for "Generative Language API"
   - Click "Enable"

5. **Create New API Key**
   - Go to: https://aistudio.google.com/apikeys
   - Make sure your billing-enabled project is selected
   - Click "Create API Key"
   - Copy the key

6. **Update Your .env File**
   ```
   GEMINI_API_KEY=your_new_paid_api_key_here
   ```

7. **Restart Backend**
   - Stop the backend (Ctrl+C)
   - Start again: `python -m uvicorn main:app --reload`

**Cost Estimate**:
- Average video: ~2,000 tokens
- Full analysis: 2 API calls = ~4,000 tokens
- 100 videos: ~400,000 tokens = $0.03
- 1,000 videos: ~4,000,000 tokens = $0.30

**Best For**:
- Production use
- Frequent testing
- Multiple users
- Reliable service

---

### Solution 3: Optimize Your Testing

**Use Fewer API Calls**:

1. **Test Basic Summary Only** (1 call instead of 2)
   - Uncheck "Include Analysis"
   - Get just the summary
   - Save 50% of quota

2. **Test with Short Videos**
   - Use videos under 5 minutes
   - Faster processing
   - Less token usage

3. **Batch Your Testing**
   - Plan what you want to test
   - Test once per day
   - Don't repeat tests

4. **Use the Test Script Wisely**
   ```bash
   python test_summarizer.py
   # Choose option 2 (Quick test) instead of option 1
   ```

**Best For**:
- Limited budget
- Occasional testing
- Learning phase

---

### Solution 4: Use Alternative Models (Future)

**Options**:
- OpenAI GPT-3.5/4 (paid)
- Anthropic Claude (paid)
- Local models (Llama, Mistral) - free but requires GPU

**Note**: Would require code changes

---

## 🎯 Recommended Approach

### For Development/Testing
1. **Upgrade to paid plan** ($0.30 for 1,000 videos)
2. **Enable billing** (you get $300 free credits for 90 days!)
3. **Test freely** without worrying about limits

### For Personal Use
1. **Wait for daily reset**
2. **Use basic summaries** (1 call each)
3. **Process 20 videos per day**

### For Production
1. **Must use paid plan**
2. **Set up billing alerts**
3. **Monitor usage** at: https://console.cloud.google.com/apis/api/generativelanguage.googleapis.com/quotas

---

## 📈 Quota Monitoring

### Check Your Current Usage
1. Go to: https://console.cloud.google.com/apis/api/generativelanguage.googleapis.com/quotas
2. View "Requests per day" metric
3. See how many calls you've used

### Set Up Billing Alerts
1. Go to: https://console.cloud.google.com/billing
2. Click "Budgets & alerts"
3. Create alert (e.g., notify at $1, $5, $10)

---

## 🔧 Technical Details

### Current Implementation
- **2 agents**: Summarizer + Extractor
- **2 API calls** per full analysis
- **1 API call** per basic summary
- **Retry logic**: 3 attempts with exponential backoff
- **Rate limit handling**: Automatic retry with delays

### Token Usage
- **Input**: ~1,000-3,000 tokens per video
- **Output**: ~200-500 tokens per response
- **Total per video**: ~1,500-4,000 tokens

### Cost Calculation
```
Cost = (Input tokens × $0.075/1M) + (Output tokens × $0.30/1M)

Example (full analysis):
- Input: 3,000 tokens × 2 calls = 6,000 tokens
- Output: 500 tokens × 2 calls = 1,000 tokens
- Cost: (6,000 × $0.000075) + (1,000 × $0.0003) = $0.00075

1,000 videos = $0.75
```

---

## 🎓 Google Cloud Free Tier

**Good News**: Google Cloud offers:
- **$300 free credits** for 90 days (new accounts)
- **Always free tier** for some services
- **No automatic charges** after trial ends

**How to Get Free Credits**:
1. Sign up at: https://cloud.google.com/free
2. Add payment method (required but won't be charged)
3. Get $300 credits automatically
4. Use for 90 days

**With $300 credits**:
- You can process ~400,000 videos!
- More than enough for development
- No worries about costs

---

## 📝 Summary

### Your Options

| Option | Cost | Quota | Best For |
|--------|------|-------|----------|
| Wait 24h | Free | 20/day | Personal use |
| Paid Plan | ~$0.0007/video | 1000+/day | Production |
| Free Credits | Free ($300) | High | Development |
| Optimize | Free | 20/day | Learning |

### Recommended Action

**Right Now**:
1. Sign up for Google Cloud Free Tier ($300 credits)
2. Enable billing with free credits
3. Create new API key from billing-enabled project
4. Update `.env` file
5. Test freely for 90 days!

**Link**: https://cloud.google.com/free

---

## 🚀 Next Steps

1. **Immediate**: Sign up for free $300 credits
2. **Short-term**: Enable billing and get new API key
3. **Long-term**: Monitor usage and set up alerts

Once you have the new API key, you can:
- Test all educational videos
- Process unlimited videos (within $300)
- Develop without restrictions
- Deploy to production

---

## 📞 Support Links

- **Google Cloud Console**: https://console.cloud.google.com/
- **Free Tier Signup**: https://cloud.google.com/free
- **API Keys**: https://aistudio.google.com/apikeys
- **Billing**: https://console.cloud.google.com/billing
- **Quotas**: https://console.cloud.google.com/apis/api/generativelanguage.googleapis.com/quotas
- **Pricing**: https://ai.google.dev/pricing
- **Documentation**: https://ai.google.dev/gemini-api/docs

---

## ✅ Checklist

- [ ] Sign up for Google Cloud Free Tier ($300 credits)
- [ ] Create new project
- [ ] Enable billing (with free credits)
- [ ] Enable Generative Language API
- [ ] Create new API key
- [ ] Update `.env` file
- [ ] Restart backend
- [ ] Test with educational videos
- [ ] Set up billing alerts
- [ ] Monitor usage

**Once complete, you'll have unlimited testing for 90 days!** 🎉
