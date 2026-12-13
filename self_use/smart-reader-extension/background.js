// ============================================================
// background.js — Service Worker
// ============================================================
// This runs in the background (not on any webpage).
// Its ONLY job: receive text from the popup, call Gemini API,
// and send back the AI response.
//
// WHY a service worker?
//   Chrome extensions use "message passing" between files.
//   Content scripts (running on web pages) can't directly call
//   external APIs due to CORS. The background worker can.
// ============================================================

// ── GEMINI API CONFIGURATION ────────────────────────────────
//
//  Model used: gemini-1.5-flash
//  Why Flash?  It's FREE (15 req/min, 1M tokens/day),
//              fast (~1-2 sec), and handles long articles well.
//
//  Endpoint structure:
//  POST https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={API_KEY}
//
//  Request body shape:
//  {
//    "contents": [{ "parts": [{ "text": "your prompt here" }] }],
//    "generationConfig": { "temperature": 0.2, "maxOutputTokens": 1024 }
//  }
//
//  Response shape:
//  {
//    "candidates": [{
//      "content": {
//        "parts": [{ "text": "AI response here" }]
//      }
//    }]
//  }
// ────────────────────────────────────────────────────────────

const GEMINI_MODEL   = "gemini-2.5-flash-lite";
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

// ── MESSAGE LISTENER ────────────────────────────────────────
// popup.js sends a message { action: "analyze", text: "...", apiKey: "..." }
// We respond with { highlights: [...], summary: "..." }

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "analyze") {
    callGeminiAPI(request.text, request.apiKey)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(err  => sendResponse({ success: false, error: err.message }));

    // IMPORTANT: return true so Chrome keeps the message channel open
    // while we await the async API call (otherwise it closes instantly)
    return true;
  }
});

// ── GEMINI API CALL ─────────────────────────────────────────
async function callGeminiAPI(pageText, apiKey) {

  // Trim text to ~8000 chars to stay within free tier limits
  // Gemini Flash free tier: 1,048,576 tokens/day but we keep prompts lean
  const trimmedText = pageText.slice(0, 8000);

  // ── THE PROMPT ─────────────────────────────────────────
  // We ask Gemini to return STRICT JSON — no markdown, no explanation.
  // Why JSON? So we can parse it in JS and use each field separately.
  // "highlights" = array of exact sentences to highlight on the page
  // "summary"    = 3–5 line plain-English summary
  // "keyPoints"  = bullet points for the sidebar panel
  const prompt = `
You are a reading assistant. Analyze the following article/webpage text.

Return ONLY a valid JSON object (no markdown, no code fences, no explanation):
{
  "highlights": ["exact sentence 1", "exact sentence 2", "exact sentence 3", "exact sentence 4", "exact sentence 5"],
  "summary": "3 to 5 sentence plain-English summary of the entire page.",
  "keyPoints": ["Key point 1", "Key point 2", "Key point 3", "Key point 4", "Key point 5"]
}

Rules:
- "highlights" must be EXACT sentences copied from the text below (so we can find and highlight them).
- Pick the 5 most important sentences — definitions, conclusions, statistics, main arguments.
- "summary" should be 3–5 sentences, simple language, no jargon.
- "keyPoints" = 5 takeaways a learner should remember.

TEXT TO ANALYZE:
${trimmedText}
`;

  // ── FETCH CALL ─────────────────────────────────────────
  // This is a standard POST request to Google's REST API.
  // No SDK needed — plain fetch() works perfectly.
  const response = await fetch(`${GEMINI_ENDPOINT}?key=${apiKey}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        temperature: 0.2,       // Low temp = more factual, less creative
        maxOutputTokens: 1024   // Summary + 5 highlights fits in 1024 tokens
      }
    })
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Gemini API error ${response.status}: ${errBody}`);
  }

  const data = await response.json();

  // ── EXTRACT THE TEXT FROM GEMINI'S RESPONSE ────────────
  // Gemini wraps its answer deep inside: data.candidates[0].content.parts[0].text
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error("Empty response from Gemini.");

  // ── PARSE JSON ─────────────────────────────────────────
  // Strip any accidental markdown backticks Gemini might add
  const cleaned = rawText.replace(/```json|```/g, "").trim();
  const parsed  = JSON.parse(cleaned);

  return parsed; // { highlights: [], summary: "", keyPoints: [] }
}
