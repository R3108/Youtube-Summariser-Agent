import { useState, useEffect } from 'react'
import './App.css'
import './animations.css'

function App() {
  const [url, setUrl] = useState('')
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [videoInfo, setVideoInfo] = useState(null)
  const [progress, setProgress] = useState(0)
  const [recentSummaries, setRecentSummaries] = useState([])
  const [showCopied, setShowCopied] = useState(false)
  const [stats, setStats] = useState({ videos: 0, time: 0 })
  const [summaryFormat, setSummaryFormat] = useState('detailed')
  const [includeAnalysis, setIncludeAnalysis] = useState(true)
  const [analysisData, setAnalysisData] = useState(null)
  const [metadata, setMetadata] = useState(null)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(false)
  const [ttsEngine, setTtsEngine] = useState('browser') // 'browser' or 'elevenlabs'
  const [elevenLabsAvailable, setElevenLabsAvailable] = useState(false)
  const [selectedVoice, setSelectedVoice] = useState('21m00Tcm4TlvDq8ikWAM') // Default: Rachel

  useEffect(() => {
    const saved = localStorage.getItem('recentSummaries')
    if (saved) {
      setRecentSummaries(JSON.parse(saved))
    }
    const savedStats = localStorage.getItem('stats')
    if (savedStats) {
      setStats(JSON.parse(savedStats))
    }
    
    // Check if speech synthesis is supported
    if ('speechSynthesis' in window) {
      setSpeechSupported(true)
    }
    
    // Check if ElevenLabs is available
    fetch('/api/health').then(() => {
      // Backend is available, ElevenLabs might be configured
      setElevenLabsAvailable(true)
    }).catch(() => {
      setElevenLabsAvailable(false)
    })
    
    // Load TTS preference
    const savedTts = localStorage.getItem('ttsEngine')
    if (savedTts) {
      setTtsEngine(savedTts)
    }
    
    // Load voice preference
    const savedVoice = localStorage.getItem('selectedVoice')
    if (savedVoice) {
      setSelectedVoice(savedVoice)
    }
  }, [])

  const extractVideoInfo = (videoUrl) => {
    const videoId = videoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)?.[1]
    if (videoId) {
      return {
        id: videoId,
        thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        url: videoUrl
      }
    }
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!url.trim()) return
    
    const info = extractVideoInfo(url)
    setVideoInfo(info)
    setLoading(true)
    setError('')
    setSummary('')
    setProgress(0)

    const progressInterval = setInterval(() => {
      setProgress(prev => Math.min(prev + 10, 90))
    }, 300)

    const startTime = Date.now()

    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          url, 
          format: summaryFormat,
          include_analysis: includeAnalysis 
        }),
        signal: AbortSignal.timeout(180000) // 3 minute timeout
      })

      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text()
        console.error("Non-JSON response:", text)
        throw new Error("Server returned non-JSON response. Please check if the backend is running.")
      }

      if (!response.ok) {
        let errorMessage = 'Failed to summarize'
        try {
          const data = await response.json()
          errorMessage = data.detail || errorMessage
          
          // Special handling for rate limit errors
          if (response.status === 429 || errorMessage.toLowerCase().includes('quota') || errorMessage.toLowerCase().includes('rate limit')) {
            errorMessage = '⚠️ API Rate Limit Reached\n\nPlease wait a moment and try again.\n\nNote: The app now uses only 2 API calls per analysis (optimized from 5 calls), so you can process 10 videos per day with full analysis!'
          }
        } catch {
          errorMessage = `Server error: ${response.status}`
        }
        throw new Error(errorMessage)
      }

      const data = await response.json()
      clearInterval(progressInterval)
      setProgress(100)
      
      const timeTaken = Math.round((Date.now() - startTime) / 1000)
      
      // Check if offline mode was used
      const isOfflineMode = data.summary && data.summary.includes('[Generated using offline mode')
      
      setSummary(data.summary || "No summary available")
      setMetadata(data.metadata || null)
      
      if (includeAnalysis) {
        setAnalysisData({
          keyPoints: data.key_points || [],
          sentiment: data.sentiment || { sentiment: "neutral", tone: "informative", confidence: 0.5 },
          topics: data.topics || [],
          questions: data.questions || []
        })
      } else {
        setAnalysisData(null)
      }
      
      const newSummary = {
        url,
        summary: data.summary.substring(0, 100) + '...',
        timestamp: Date.now(),
        videoId: info?.id
      }
      
      const updated = [newSummary, ...recentSummaries.slice(0, 4)]
      setRecentSummaries(updated)
      localStorage.setItem('recentSummaries', JSON.stringify(updated))
      
      const newStats = {
        videos: stats.videos + 1,
        time: stats.time + timeTaken
      }
      setStats(newStats)
      localStorage.setItem('stats', JSON.stringify(newStats))
      
    } catch (err) {
      clearInterval(progressInterval)
      setError(err.message)
      setProgress(0)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(summary)
    setShowCopied(true)
    setTimeout(() => setShowCopied(false), 2000)
  }

  const speakText = async () => {
    if (!speechSupported && ttsEngine === 'browser') {
      alert('Text-to-Speech is not supported in your browser')
      return
    }

    // Stop if already speaking
    if (isSpeaking) {
      if (ttsEngine === 'browser') {
        window.speechSynthesis.cancel()
      }
      setIsSpeaking(false)
      return
    }

    // Clean the text (remove emojis and special formatting)
    const cleanText = summary
      .replace(/[📌🔑📝💡•✓❓]/g, '') // Remove emojis
      .replace(/\n+/g, '. ') // Replace newlines with periods
      .replace(/\s+/g, ' ') // Normalize spaces
      .trim()

    if (ttsEngine === 'elevenlabs') {
      // Use ElevenLabs API
      try {
        setIsSpeaking(true)
        
        const response = await fetch('/api/text-to-speech', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            text: cleanText,
            voice_id: selectedVoice
          })
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.detail || 'Failed to generate speech')
        }

        const audioBlob = await response.blob()
        const audioUrl = URL.createObjectURL(audioBlob)
        const audio = new Audio(audioUrl)
        
        audio.onended = () => {
          setIsSpeaking(false)
          URL.revokeObjectURL(audioUrl)
        }
        
        audio.onerror = () => {
          setIsSpeaking(false)
          URL.revokeObjectURL(audioUrl)
          alert('Error playing audio')
        }
        
        await audio.play()
        
      } catch (error) {
        setIsSpeaking(false)
        const errorMsg = error.message || 'ElevenLabs TTS failed'
        
        // Check if it's a permission error
        if (errorMsg.includes('permission') || errorMsg.includes('text_to_speech')) {
          alert('⚠️ ElevenLabs Permission Error\n\nYour API key doesn\'t have text-to-speech permission.\n\nSolutions:\n1. Upgrade your ElevenLabs account at https://elevenlabs.io/pricing\n2. Or use "Browser TTS (Free)" instead\n\nSwitching to Browser TTS now...')
          
          // Auto-switch to browser TTS
          setTtsEngine('browser')
          localStorage.setItem('ttsEngine', 'browser')
        } else {
          alert(errorMsg + '\n\nMake sure:\n1. API key is valid\n2. You have credits remaining\n3. Internet connection is working\n\nOr switch to "Browser TTS (Free)"')
        }
      }
    } else {
      // Use browser TTS
      const utterance = new SpeechSynthesisUtterance(cleanText)
      
      // Configure voice settings
      utterance.rate = 1.0 // Speed (0.1 to 10)
      utterance.pitch = 1.0 // Pitch (0 to 2)
      utterance.volume = 1.0 // Volume (0 to 1)
      
      // Try to use a good English voice
      const voices = window.speechSynthesis.getVoices()
      const englishVoice = voices.find(voice => 
        voice.lang.startsWith('en') && voice.name.includes('Google')
      ) || voices.find(voice => voice.lang.startsWith('en'))
      
      if (englishVoice) {
        utterance.voice = englishVoice
      }

      utterance.onstart = () => {
        setIsSpeaking(true)
      }

      utterance.onend = () => {
        setIsSpeaking(false)
      }

      utterance.onerror = () => {
        setIsSpeaking(false)
        alert('Error occurred during speech synthesis')
      }

      window.speechSynthesis.speak(utterance)
    }
  }

  const clearHistory = () => {
    setRecentSummaries([])
    localStorage.removeItem('recentSummaries')
  }

  const loadRecent = (recentUrl) => {
    setUrl(recentUrl)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="app">
      <div className="floating-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>

      <div className="container">
        <header className="header">
          <div className="logo">
            <div className="logo-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                <path d="M23 7.5C23 6.67 22.33 6 21.5 6H2.5C1.67 6 1 6.67 1 7.5V16.5C1 17.33 1.67 18 2.5 18H21.5C22.33 18 23 17.33 23 16.5V7.5Z" fill="#FF0000"/>
                <path d="M10 15L15 12L10 9V15Z" fill="white"/>
              </svg>
            </div>
            <h1>YouTube Summarizer</h1>
          </div>
          <p className="subtitle">Get AI-powered summaries of any YouTube video instantly</p>
          
          {stats.videos > 0 && (
            <div className="stats-bar">
              <div className="stat-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                </svg>
                <span>{stats.videos} videos</span>
              </div>
              <div className="stat-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <circle cx="12" cy="12" r="10" strokeWidth={2}/>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6l4 2" />
                </svg>
                <span>{stats.time}s saved</span>
              </div>
            </div>
          )}
        </header>

        <form onSubmit={handleSubmit} className="form">
          <div className="options-bar">
            <div className="option-group">
              <label>Format:</label>
              <select 
                value={summaryFormat} 
                onChange={(e) => setSummaryFormat(e.target.value)}
                disabled={loading}
                className="select"
              >
                <option value="detailed">Detailed</option>
                <option value="brief">Brief</option>
                <option value="bullet">Bullet Points</option>
              </select>
            </div>
            <div className="option-group">
              <label>TTS Engine:</label>
              <select 
                value={ttsEngine} 
                onChange={(e) => {
                  setTtsEngine(e.target.value)
                  localStorage.setItem('ttsEngine', e.target.value)
                }}
                disabled={loading}
                className="select"
                title="Choose TTS engine"
              >
                <option value="browser">Browser (Free)</option>
                <option value="elevenlabs">ElevenLabs (Premium)</option>
              </select>
            </div>
            {ttsEngine === 'elevenlabs' && (
              <div className="option-group">
                <label>Voice:</label>
                <select 
                  value={selectedVoice} 
                  onChange={(e) => {
                    setSelectedVoice(e.target.value)
                    localStorage.setItem('selectedVoice', e.target.value)
                  }}
                  disabled={loading}
                  className="select"
                  title="Choose ElevenLabs voice"
                >
                  <option value="21m00Tcm4TlvDq8ikWAM">Rachel (Female)</option>
                  <option value="AZnzlk1XvdvUeBnXmlld">Domi (Female)</option>
                  <option value="EXAVITQu4vr4xnSDxMaL">Bella (Female)</option>
                  <option value="ErXwobaYiN019PkySvjV">Antoni (Male)</option>
                  <option value="MF3mGyEYCl7XYWbV9V6O">Elli (Female)</option>
                  <option value="TxGEqnHWrfWFTfGW9XjX">Josh (Male)</option>
                  <option value="VR6AewLTigWG4xSOukaG">Arnold (Male)</option>
                  <option value="pNInz6obpgDQGcFmaJgB">Adam (Male)</option>
                  <option value="yoZ06aMxZJJ28mfd3POQ">Sam (Male)</option>
                  <option value="onwK4e9ZLuTAKqWW03F9">Daniel (Male)</option>
                </select>
              </div>
            )}
            <div className="option-group">
              <label className="checkbox-label">
                <input 
                  type="checkbox" 
                  checked={includeAnalysis}
                  onChange={(e) => setIncludeAnalysis(e.target.checked)}
                  disabled={loading}
                />
                <span>Include Analysis</span>
              </label>
            </div>
          </div>
          
          <div className="input-group">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste YouTube URL here (e.g., https://youtube.com/watch?v=...)"
              className="input"
              disabled={loading}
            />
            <button 
              type="submit" 
              disabled={loading || !url.trim()}
              className="button"
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Summarizing...
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Summarize
                </>
              )}
            </button>
          </div>
          {loading && (
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
          )}
        </form>

        {error && (
          <div className="alert alert-error">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="10" strokeWidth={2}/>
              <line x1="12" y1="8" x2="12" y2="12" strokeWidth={2} strokeLinecap="round"/>
              <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth={2} strokeLinecap="round"/>
            </svg>
            <div>
              <strong>Error</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        {videoInfo && loading && (
          <div className="video-preview">
            <img src={videoInfo.thumbnail} alt="Video thumbnail" />
            <div className="video-overlay">
              <div className="pulse"></div>
              <p>Analyzing video...</p>
            </div>
          </div>
        )}

        {summary && (
          <>
            {/* Quick Stats Box */}
            <div className="info-boxes-grid">
              <div className="info-box info-box-primary">
                <div className="info-box-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="info-box-content">
                  <div className="info-box-label">Analysis Complete</div>
                  <div className="info-box-value">{includeAnalysis ? 'Full Analysis' : 'Basic Summary'}</div>
                </div>
              </div>

              <div className="info-box info-box-success">
                <div className="info-box-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div className="info-box-content">
                  <div className="info-box-label">API Calls Used</div>
                  <div className="info-box-value">{includeAnalysis ? '2 calls' : '1 call'}</div>
                </div>
              </div>

              <div className="info-box info-box-warning">
                <div className="info-box-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="info-box-content">
                  <div className="info-box-label">Processing Time</div>
                  <div className="info-box-value">{Math.round((Date.now() - Date.now()) / 1000)}s</div>
                </div>
              </div>

              <div className="info-box info-box-info">
                <div className="info-box-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                </div>
                <div className="info-box-content">
                  <div className="info-box-label">Format</div>
                  <div className="info-box-value">{summaryFormat.charAt(0).toUpperCase() + summaryFormat.slice(1)}</div>
                </div>
              </div>
            </div>

            {metadata && (
              <div className="metadata-bar">
                <div className="metadata-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <circle cx="12" cy="12" r="10" strokeWidth={2}/>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6l4 2" />
                  </svg>
                  <span>{Math.floor(metadata.duration / 60)}:{(metadata.duration % 60).toString().padStart(2, '0')} min</span>
                </div>
                <div className="metadata-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>{metadata.word_count} words</span>
                </div>
                <div className="metadata-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span>{metadata.transcript_length} chars</span>
                </div>
                <div className="metadata-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>~{Math.ceil(metadata.word_count / 150)} min read</span>
                </div>
              </div>
            )}

            {analysisData && (
              <div className="analysis-grid">
                {analysisData.sentiment && (
                  <div className="analysis-card sentiment-card">
                    <h3>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <circle cx="12" cy="12" r="10" strokeWidth={2}/>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14s1.5 2 4 2 4-2 4-2" />
                        <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth={2} strokeLinecap="round"/>
                        <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth={2} strokeLinecap="round"/>
                      </svg>
                      Sentiment
                    </h3>
                    <div className={`sentiment-badge ${analysisData.sentiment.sentiment}`}>
                      {analysisData.sentiment.sentiment}
                    </div>
                    <p className="sentiment-tone">{analysisData.sentiment.tone}</p>
                  </div>
                )}

                {analysisData.topics && analysisData.topics.length > 0 && (
                  <div className="analysis-card">
                    <h3>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                      Topics
                    </h3>
                    <div className="tags">
                      {analysisData.topics.map((topic, idx) => (
                        <span key={idx} className="tag">{topic}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="summary-card">
              <div className="summary-header">
                <div className="summary-title">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h2>Summary</h2>
                </div>
                <div className="summary-actions">
                  {speechSupported && (
                    <button onClick={speakText} className="action-button" title={isSpeaking ? "Stop reading" : "Read aloud"}>
                      {isSpeaking ? (
                        <>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <rect x="6" y="4" width="4" height="16" strokeWidth={2} fill="currentColor"/>
                            <rect x="14" y="4" width="4" height="16" strokeWidth={2} fill="currentColor"/>
                          </svg>
                          Stop
                        </>
                      ) : (
                        <>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                          </svg>
                          Listen
                        </>
                      )}
                    </button>
                  )}
                  <button onClick={copyToClipboard} className="action-button" title="Copy to clipboard">
                    {showCopied ? (
                      <>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Copied!
                      </>
                    ) : (
                      <>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" strokeWidth={2}/>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                        </svg>
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
              {videoInfo && (
                <div className="video-info">
                  <img src={videoInfo.thumbnail} alt="Video thumbnail" />
                </div>
              )}
              <div className="summary-content">
                {summary.split('\n').map((paragraph, idx) => {
                  // Skip empty lines
                  if (!paragraph.trim()) return null;
                  
                  // Check if it's a header (contains emoji or all caps)
                  const isHeader = /^[📌🔑📝💡•]/.test(paragraph) || 
                                  (paragraph === paragraph.toUpperCase() && paragraph.length < 50);
                  
                  // Check if it's a bullet point
                  const isBullet = /^[•\-\*]/.test(paragraph.trim());
                  
                  if (isHeader) {
                    return <h3 key={idx} style={{marginTop: '1.5rem', marginBottom: '0.5rem', color: '#6366f1', fontSize: '1.1rem', fontWeight: '600'}}>{paragraph}</h3>;
                  } else if (isBullet) {
                    return <p key={idx} style={{marginLeft: '1rem', marginBottom: '0.5rem'}}>{paragraph}</p>;
                  } else {
                    return <p key={idx}>{paragraph}</p>;
                  }
                })}
              </div>
            </div>

            {analysisData && analysisData.keyPoints && analysisData.keyPoints.length > 0 && (
              <div className="summary-card">
                <div className="summary-header">
                  <div className="summary-title">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    <h2>Key Points</h2>
                  </div>
                </div>
                <ul className="key-points-list">
                  {analysisData.keyPoints.map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
              </div>
            )}

            {analysisData && analysisData.questions && analysisData.questions.length > 0 && (
              <div className="summary-card">
                <div className="summary-header">
                  <div className="summary-title">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <circle cx="12" cy="12" r="10" strokeWidth={2}/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
                      <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth={2} strokeLinecap="round"/>
                    </svg>
                    <h2>Questions Answered</h2>
                  </div>
                </div>
                <ul className="questions-list">
                  {analysisData.questions.map((question, idx) => (
                    <li key={idx}>{question}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {!summary && !error && !loading && (
          <>
            <div className="placeholder">
              <div className="placeholder-icon">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <p>Enter a YouTube URL above to get started</p>
            </div>

            {/* Features Grid */}
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon feature-icon-blue">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3>Smart Summaries</h3>
                <p>Get detailed, brief, or bullet-point summaries powered by AI</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon feature-icon-purple">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <h3>Key Points</h3>
                <p>Extract the 5 most important takeaways automatically</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon feature-icon-pink">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3>Sentiment Analysis</h3>
                <p>Understand the tone and emotional context of the video</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon feature-icon-green">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                </div>
                <h3>Topic Tags</h3>
                <p>Identify main topics and categories discussed</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon feature-icon-orange">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3>Smart Questions</h3>
                <p>Generate insightful questions the video answers</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon feature-icon-red">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3>Optimized</h3>
                <p>Only 2 API calls per analysis - 60% more efficient!</p>
              </div>
            </div>
          </>
        )}

        {recentSummaries.length > 0 && (
          <div className="recent-section">
            <div className="recent-header">
              <h3>Recent Summaries</h3>
              <button onClick={clearHistory} className="clear-button">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Clear
              </button>
            </div>
            <div className="recent-list">
              {recentSummaries.map((item, idx) => (
                <div key={idx} className="recent-item" onClick={() => loadRecent(item.url)}>
                  {item.videoId && (
                    <img 
                      src={`https://img.youtube.com/vi/${item.videoId}/default.jpg`} 
                      alt="Thumbnail"
                      className="recent-thumb"
                    />
                  )}
                  <div className="recent-content">
                    <p className="recent-summary">{item.summary}</p>
                    <span className="recent-time">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="recent-arrow">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <footer className="footer">
        <p>Powered by Gemini AI • Built with FastAPI & React</p>
      </footer>
    </div>
  )
}

export default App
