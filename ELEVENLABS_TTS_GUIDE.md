# 🎙️ ElevenLabs TTS Integration Guide

## What's Been Added

I've integrated ElevenLabs AI voice generation alongside the free browser TTS, giving users a choice between:
- **Browser TTS** (Free, built-in)
- **ElevenLabs** (Premium, AI-powered voices)

## 🎯 Features

### 1. Dual TTS Engines

**Browser TTS (Default)**
- ✅ FREE - No API costs
- ✅ Works offline
- ✅ Instant
- ⚠️ Robotic voice quality
- ⚠️ Limited voice options

**ElevenLabs TTS (Premium)**
- ✅ Natural, human-like voices
- ✅ High quality audio
- ✅ Multiple voice options
- ✅ Professional sound
- ⚠️ Requires API key
- ⚠️ Costs per character (~$0.30/1M chars)

### 2. Voice Selector

Added dropdown in options bar:
- Browser TTS (Free)
- ElevenLabs (Premium)

Preference is saved to localStorage!

### 3. Default Voice

**ElevenLabs Voice**: Rachel (21m00Tcm4TlvDq8ikWAM)
- Natural female voice
- Clear pronunciation
- Professional quality

## 🔧 Setup Instructions

### Step 1: Get ElevenLabs API Key

1. **Sign up**: https://elevenlabs.io/
2. **Free Tier**: 10,000 characters/month
3. **Go to Profile**: Click your profile icon
4. **API Keys**: Generate new API key
5. **Copy the key**

### Step 2: Add to .env File

```bash
ELEVENLABS_API_KEY=your_actual_api_key_here
```

### Step 3: Restart Backend

```bash
# Stop the backend (Ctrl+C)
# Start again
python -m uvicorn main:app --reload
```

### Step 4: Test

1. Generate a summary
2. Select "ElevenLabs (Premium)" from Voice dropdown
3. Click "Listen" button
4. Enjoy natural AI voice!

## 💰 Pricing

### ElevenLabs Free Tier
- **10,000 characters/month** FREE
- ~20-30 summaries per month
- Perfect for testing

### ElevenLabs Paid Plans

**Starter** ($5/month)
- 30,000 characters/month
- ~60-90 summaries

**Creator** ($22/month)
- 100,000 characters/month
- ~200-300 summaries

**Pro** ($99/month)
- 500,000 characters/month
- ~1,000-1,500 summaries

### Cost Calculator
- Average summary: ~300-500 characters
- 1,000 summaries ≈ 400,000 characters
- Cost: ~$0.12 per 1,000 characters

## 🎨 UI Changes

### Options Bar

**Before:**
```
[Format: Detailed ▼] [☑ Include Analysis]
```

**After:**
```
[Format: Detailed ▼] [Voice: Browser TTS ▼] [☑ Include Analysis]
```

### Voice Options
- Browser TTS (Free) - Default
- ElevenLabs (Premium) - Requires API key

## 🔊 Available Voices

### Current Implementation
- **Rachel** (Default) - Natural female voice

### Easy to Add More Voices

Popular ElevenLabs voices:
- Rachel: `21m00Tcm4TlvDq8ikWAM` (Female, American)
- Domi: `AZnzlk1XvdvUeBnXmlld` (Female, American)
- Bella: `EXAVITQu4vr4xnSDxMaL` (Female, American)
- Antoni: `ErXwobaYiN019PkySvjV` (Male, American)
- Elli: `MF3mGyEYCl7XYWbV9V6O` (Female, American)
- Josh: `TxGEqnHWrfWFTfGW9XjX` (Male, American)
- Arnold: `VR6AewLTigWG4xSOukaG` (Male, American)
- Adam: `pNInz6obpgDQGcFmaJgB` (Male, American)
- Sam: `yoZ06aMxZJJ28mfd3POQ` (Male, American)

## 🔧 Technical Details

### Backend Endpoint

```python
POST /api/text-to-speech
{
  "text": "Text to convert to speech",
  "voice_id": "21m00Tcm4TlvDq8ikWAM"
}

Response: audio/mpeg stream
```

### Frontend Implementation

```javascript
// Check which engine to use
if (ttsEngine === 'elevenlabs') {
  // Call backend API
  const response = await fetch('/api/text-to-speech', {
    method: 'POST',
    body: JSON.stringify({ text, voice_id })
  })
  
  // Play audio
  const audioBlob = await response.blob()
  const audio = new Audio(URL.createObjectURL(audioBlob))
  await audio.play()
} else {
  // Use browser TTS
  const utterance = new SpeechSynthesisUtterance(text)
  window.speechSynthesis.speak(utterance)
}
```

### Voice Settings

```python
{
  "stability": 0.5,        # Voice consistency (0-1)
  "similarity_boost": 0.5  # Voice clarity (0-1)
}
```

## 📊 Comparison

| Feature | Browser TTS | ElevenLabs |
|---------|-------------|------------|
| Cost | FREE | ~$0.30/1M chars |
| Quality | Robotic | Natural/Human-like |
| Speed | Instant | ~2-3 seconds |
| Offline | Yes | No |
| Voices | Limited | 100+ voices |
| Languages | Many | 29 languages |
| API Key | Not needed | Required |
| Best For | Testing, Free tier | Production, Premium |

## 🎯 Use Cases

### Use Browser TTS When:
- Testing the app
- No budget for TTS
- Need offline capability
- Quick prototyping
- Personal use

### Use ElevenLabs When:
- Professional presentations
- Public demos
- Production deployment
- High-quality audio needed
- Budget available

## ✅ What Works

1. ✅ Dual TTS engine support
2. ✅ Voice selector dropdown
3. ✅ ElevenLabs API integration
4. ✅ Audio streaming
5. ✅ Error handling
6. ✅ Preference saving
7. ✅ Clean text processing
8. ✅ Stop/pause functionality

## 🚀 Future Enhancements

Possible additions:
- Voice selection dropdown (multiple ElevenLabs voices)
- Speed/pitch controls for ElevenLabs
- Voice preview samples
- Character usage counter
- Download audio file option
- Multiple language support

## 🧪 Testing

### Test Browser TTS (Free)
1. Select "Browser TTS (Free)"
2. Generate summary
3. Click "Listen"
4. Should work immediately

### Test ElevenLabs (Premium)
1. Add API key to `.env`
2. Restart backend
3. Select "ElevenLabs (Premium)"
4. Generate summary
5. Click "Listen"
6. Should hear natural AI voice

## 📝 Error Messages

**"ElevenLabs API key not configured"**
- Solution: Add `ELEVENLABS_API_KEY` to `.env` file

**"ElevenLabs TTS failed"**
- Check API key is valid
- Check you have credits remaining
- Check internet connection

**"Text-to-Speech is not supported"**
- Browser doesn't support Web Speech API
- Try Chrome, Edge, or Safari

## 🔐 Security

- API key stored in `.env` (not in frontend)
- Backend handles all ElevenLabs requests
- No API key exposure to client
- Secure audio streaming

## 📊 Usage Tracking

### Monitor Your Usage

**ElevenLabs Dashboard**: https://elevenlabs.io/usage
- View character usage
- Check remaining quota
- See billing details

### Estimate Usage
```
Average summary: 400 characters
10 summaries/day × 30 days = 12,000 chars/month
Free tier: 10,000 chars/month
Need: Starter plan ($5/month)
```

## 🎉 Result

Your YouTube Summarizer now has:
- ✅ Dual TTS engines (Browser + ElevenLabs)
- ✅ Voice quality options
- ✅ Professional AI voices
- ✅ User preference saving
- ✅ Flexible pricing (free or premium)

Users can choose between FREE robotic voices or PREMIUM natural AI voices! 🎙️

---

**Free Option**: Browser TTS (Built-in)
**Premium Option**: ElevenLabs ($5-99/month)
**Default**: Browser TTS (Free)
**Recommended**: ElevenLabs for production
