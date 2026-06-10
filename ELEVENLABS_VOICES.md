# 🎙️ ElevenLabs Voice Options

## Available Voices

The app now includes a voice selector when using ElevenLabs TTS. Here are all the available voices:

**Model Used**: `eleven_turbo_v2_5` (Latest, fastest, most efficient)

### Female Voices

| Voice Name | Voice ID | Description |
|------------|----------|-------------|
| **Rachel** | `21m00Tcm4TlvDq8ikWAM` | Clear, professional female voice (Default) |
| **Domi** | `AZnzlk1XvdvUeBnXmlld` | Warm, friendly female voice |
| **Bella** | `EXAVITQu4vr4xnSDxMaL` | Soft, gentle female voice |
| **Elli** | `MF3mGyEYCl7XYWbV9V6O` | Young, energetic female voice |

### Male Voices

| Voice Name | Voice ID | Description |
|------------|----------|-------------|
| **Antoni** | `ErXwobaYiN019PkySvjV` | Deep, authoritative male voice |
| **Josh** | `TxGEqnHWrfWFTfGW9XjX` | Natural, conversational male voice |
| **Arnold** | `VR6AewLTigWG4xSOukaG` | Strong, confident male voice |
| **Adam** | `pNInz6obpgDQGcFmaJgB` | Smooth, professional male voice |
| **Sam** | `yoZ06aMxZJJ28mfd3POQ` | Casual, friendly male voice |
| **Daniel** | `onwK4e9ZLuTAKqWW03F9` | Clear, articulate male voice |

## How to Use

### In the Web Interface

1. **Select TTS Engine**: Choose "ElevenLabs (Premium)" from the TTS Engine dropdown
2. **Select Voice**: A new "Voice" dropdown will appear with all available voices
3. **Generate Summary**: Create a summary as usual
4. **Click Listen**: The selected voice will read the summary

### Voice Selection Persistence

Your voice selection is automatically saved to localStorage, so it will be remembered across sessions.

## Voice Characteristics

### Best for Professional Content
- **Rachel** (Female) - Clear and professional
- **Adam** (Male) - Smooth and professional
- **Daniel** (Male) - Clear and articulate

### Best for Friendly/Casual Content
- **Domi** (Female) - Warm and friendly
- **Sam** (Male) - Casual and friendly
- **Josh** (Male) - Natural and conversational

### Best for Authoritative Content
- **Antoni** (Male) - Deep and authoritative
- **Arnold** (Male) - Strong and confident

### Best for Gentle/Soft Content
- **Bella** (Female) - Soft and gentle
- **Elli** (Female) - Young and energetic

## Testing Voices

To test different voices:

1. Generate a summary (once Gemini API quota resets)
2. Select "ElevenLabs (Premium)" as TTS Engine
3. Choose a voice from the dropdown
4. Click "Listen" to hear the voice
5. Try different voices to find your favorite!

## Requirements

To use ElevenLabs voices, you need:

1. ✅ Valid ElevenLabs API key in `.env` file
2. ✅ Account with `text_to_speech` permission (paid plan)
3. ✅ Active internet connection
4. ✅ Sufficient API credits

## Fallback to Browser TTS

If ElevenLabs fails (permission error, quota exceeded, etc.), the app will:

1. Show a helpful error message
2. Automatically switch to "Browser (Free)" TTS
3. Save the preference for next time

You can always manually switch back to ElevenLabs after resolving the issue.

## Voice Quality Comparison

| Feature | Browser TTS | ElevenLabs |
|---------|-------------|------------|
| Voice Quality | Robotic | Natural AI |
| Voice Options | System-dependent | 10+ voices |
| Cost | Free | Paid ($5+/month) |
| Customization | Limited | High |
| Emotion | None | Natural |
| Pronunciation | Basic | Advanced |
| Latency | Instant | ~1-2 seconds |
| Model | System | Turbo v2.5 |

## Model Information

**Current Model**: `eleven_turbo_v2_5`

### Why Turbo v2.5?
- ✅ Latest generation model (2024)
- ✅ 2x faster than previous models
- ✅ Lower latency for real-time applications
- ✅ Better pronunciation and naturalness
- ✅ Improved emotional range
- ✅ More stable output
- ✅ Replaces deprecated `eleven_monolingual_v1`

### Model Comparison

| Model | Status | Speed | Quality | Use Case |
|-------|--------|-------|---------|----------|
| eleven_monolingual_v1 | ❌ Deprecated | Slow | Good | Legacy |
| eleven_multilingual_v1 | ⚠️ Old | Medium | Good | Multi-language |
| eleven_multilingual_v2 | ✅ Active | Fast | Better | Multi-language |
| eleven_turbo_v2 | ✅ Active | Very Fast | Great | Real-time |
| **eleven_turbo_v2_5** | ✅ **Current** | **Fastest** | **Best** | **Recommended** |

### Voice Settings

The app uses optimized settings for best quality:

```json
{
  "stability": 0.5,           // Balanced consistency
  "similarity_boost": 0.75,   // High voice accuracy
  "style": 0.0,               // Neutral style
  "use_speaker_boost": true   // Enhanced clarity
}
```

**Stability** (0.0 - 1.0):
- Lower = More expressive, variable
- Higher = More consistent, stable
- 0.5 = Balanced (recommended)

**Similarity Boost** (0.0 - 1.0):
- Lower = More creative interpretation
- Higher = Closer to original voice
- 0.75 = High accuracy (recommended)

**Style** (0.0 - 1.0):
- Controls speaking style intensity
- 0.0 = Neutral (recommended for summaries)

**Speaker Boost**:
- Enhances voice clarity
- Reduces artifacts
- Recommended: true

## Adding More Voices

To add more ElevenLabs voices:

1. **Get Voice ID**: Visit https://elevenlabs.io/voice-library
2. **Find a Voice**: Browse and select a voice
3. **Copy Voice ID**: Get the voice ID from the URL or API
4. **Update Code**: Add to the voice selector in `src/App.jsx`:

```jsx
<option value="YOUR_VOICE_ID">Voice Name (Gender)</option>
```

## API Usage

Each TTS request uses:
- ~1,000-5,000 characters per summary
- Counts against your ElevenLabs character quota
- Free tier: 10,000 chars/month
- Paid tiers: 30,000+ chars/month

**Model**: `eleven_turbo_v2_5`
- Latest generation model
- Faster response times
- Better quality
- Lower latency
- Optimized for real-time applications

## Tips

1. **Test voices first**: Try different voices to find the best fit
2. **Match content**: Use professional voices for educational content
3. **Save favorites**: The app remembers your last selection
4. **Monitor usage**: Check your ElevenLabs dashboard for character usage
5. **Use Browser TTS**: For testing, use free Browser TTS to save credits

## Troubleshooting

### Voice selector not showing
- Make sure you selected "ElevenLabs (Premium)" as TTS Engine
- The voice selector only appears when ElevenLabs is selected

### Voice sounds wrong
- Try a different voice from the dropdown
- Some voices work better for certain content types

### Permission error
- Your API key needs `text_to_speech` permission
- Upgrade your ElevenLabs account at https://elevenlabs.io/pricing
- Or use "Browser (Free)" TTS instead

### No sound
- Check your device volume
- Make sure your browser allows audio playback
- Try a different voice
- Check your ElevenLabs API credits

## Quick Reference

**Default Voice**: Rachel (Female)
**Voice ID**: `21m00Tcm4TlvDq8ikWAM`

**To change voice**:
1. Select "ElevenLabs (Premium)"
2. Choose voice from dropdown
3. Click "Listen"

**To use free TTS**:
1. Select "Browser (Free)"
2. Click "Listen"

---

**Enjoy natural AI voices with ElevenLabs!** 🎉
