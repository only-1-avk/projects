# SmartReader – AI Highlighter & Summarizer
### Chrome Extension · Zero Cost · Powered by Gemini 1.5 Flash

---

## SETUP IN 5 MINUTES

### Step 1: Get Your FREE Gemini API Key
1. Go to → https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click **"Create API Key"** → Copy the key (starts with `AIza...`)
4. **Cost:** ₹0 — Free tier: 15 requests/min, 1 million tokens/day

### Step 2: Load Extension in Chrome (Developer Mode)
1. Open Chrome → go to `chrome://extensions/`
2. Toggle **"Developer mode"** ON (top-right corner)
3. Click **"Load unpacked"**
4. Select this folder (`smart-reader-extension/`)
5. Extension appears in toolbar ✓

### Step 3: Pin the Extension
1. Click the puzzle icon (🧩) in Chrome toolbar
2. Click the pin icon next to "SmartReader"
3. "S" icon now appears in your toolbar permanently

### Step 4: Use It
1. Open any news article or blog post
2. Click the "S" icon in toolbar
3. Paste your Gemini API key → click **Save**
4. Click **"Analyze This Page"**
5. Wait 2-5 seconds → sentences highlight on the page + see summary!

---

## HOW IT WORKS (Learning Guide)

### Chrome Extension Architecture
```
You click the icon
      ↓
popup.html loads → popup.js runs
      ↓
popup.js sends message → content.js (running on the webpage)
      ↓
content.js extracts all paragraph text from the DOM
      ↓
popup.js sends text → background.js (service worker)
      ↓
background.js calls Gemini REST API → gets highlights + summary
      ↓
background.js sends results → popup.js
      ↓
popup.js sends highlights → content.js
      ↓
content.js wraps matched sentences in <mark> tags → highlights appear!
```

### The 5 Files and Their Roles

| File | Runs Where | Job |
|------|-----------|-----|
| `manifest.json` | Browser config | Declares permissions, files, extension name |
| `content.js` | ON the webpage | Reads DOM text, applies highlights |
| `background.js` | Browser background | Calls Gemini API (no CORS issues here) |
| `popup.html` | Extension popup | The UI you see when clicking the icon |
| `popup.js` | Extension popup | Orchestrates everything, handles UI |
| `style.css` | Injected on webpage | Styles the yellow highlight marks |

### Gemini API — Configuration Reference
```
Endpoint: https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=YOUR_KEY

Method: POST
Headers: { "Content-Type": "application/json" }

Body:
{
  "contents": [{ "parts": [{ "text": "your prompt" }] }],
  "generationConfig": {
    "temperature": 0.2,       ← 0=robotic/factual, 1=creative/varied
    "maxOutputTokens": 1024   ← max length of response (~750 words)
  }
}

Response:
data.candidates[0].content.parts[0].text  ← the AI's text output
```

### Why These Tech Choices
- **Gemini 1.5 Flash** — Free forever (not a trial), fast, handles long text
- **Manifest V3** — Current Chrome standard (V2 is deprecated)
- **Service Worker** — background.js: can make API calls, can't touch DOM
- **Content Script** — content.js: can touch DOM, can't call external APIs
- **chrome.storage.local** — Saves API key securely, persists across sessions
- **Message Passing** — How different extension parts communicate safely

---

## COMMON ERRORS & FIXES

| Error | Cause | Fix |
|-------|-------|-----|
| "Could not establish connection" | Content script not loaded | Refresh the webpage, then click analyze |
| "Gemini API error 400" | Bad API key format | Key must start with `AIza` |
| "Gemini API error 429" | Rate limit hit | Wait 60 seconds (free tier: 15 req/min) |
| "Not enough text found" | Page is mostly images/JS | Try on a news article or blog post |
| No highlights appear | Text mismatch | Works best on article/blog pages, not SPAs |

---

## WANT TO EXTEND THIS? (Next Steps)

1. **Save highlights to a notes file** — add `chrome.downloads` API
2. **Support PDFs** — use PDF.js library in content.js  
3. **Add more AI models** — swap Gemini for Claude API (same pattern)
4. **Export summary as Markdown** — add a download button in popup
5. **Highlight color by importance** — red=critical, yellow=important, blue=context
6. **Publish to Chrome Web Store** — $5 one-time fee, then free forever

---

## FREE TIER LIMITS (Gemini 1.5 Flash)
- 15 requests per minute
- 1,000,000 tokens per day (~750,000 words)
- Completely free, no credit card required
- Reset: every minute / every midnight UTC
