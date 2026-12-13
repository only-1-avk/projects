// ============================================================
// popup.js — Extension Popup Controller
// ============================================================
// This is the brain of the UI. It runs when you click the
// extension icon. It:
//   1. Loads/saves the API key from Chrome's local storage
//   2. Asks content.js for the page text
//   3. Sends text to background.js to call Gemini
//   4. Receives results and renders them in the popup
//   5. Tells content.js to highlight sentences on the page
// ============================================================

// ── DOM REFERENCES ──────────────────────────────────────────
const apiKeyInput = document.getElementById("apiKeyInput");
const saveKeyBtn  = document.getElementById("saveKeyBtn");
const toggleKey   = document.getElementById("toggleKey");
const analyzeBtn  = document.getElementById("analyzeBtn");
const statusMsg   = document.getElementById("statusMsg");
const resultsDiv  = document.getElementById("results");
const summaryText = document.getElementById("summaryText");
const keyPtsList  = document.getElementById("keyPointsList");
const hlList      = document.getElementById("highlightsList");
const clearBtn    = document.getElementById("clearBtn");
const footerInfo  = document.getElementById("footerInfo");

// ── ON LOAD: Restore saved API key ──────────────────────────
//
// chrome.storage.local — stores data in the browser, persists
// across sessions, private to this extension only.
// Think of it like localStorage but for extensions.
//
chrome.storage.local.get(["geminiApiKey"], (result) => {
  if (result.geminiApiKey) {
    apiKeyInput.value = result.geminiApiKey;
    showStatus("API key loaded. Ready to analyze!", "success");
    setTimeout(() => hideStatus(), 2000);
  }
});

// ── SAVE API KEY ─────────────────────────────────────────────
saveKeyBtn.addEventListener("click", () => {
  const key = apiKeyInput.value.trim();
  if (!key) { showStatus("Please paste your API key first.", "error"); return; }
  if (!key.startsWith("AIza")) {
    showStatus("Gemini keys start with 'AIza'. Check your key.", "error");
    return;
  }
  // chrome.storage.local.set saves key-value pairs
  chrome.storage.local.set({ geminiApiKey: key }, () => {
    showStatus("✓ API key saved securely!", "success");
    setTimeout(() => hideStatus(), 2000);
  });
});

// ── TOGGLE KEY VISIBILITY ────────────────────────────────────
toggleKey.addEventListener("click", () => {
  apiKeyInput.type = apiKeyInput.type === "password" ? "text" : "password";
});

// ── TAB SWITCHING ────────────────────────────────────────────
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(`${tab.dataset.tab}-tab`).classList.add("active");
  });
});

// ── MAIN: ANALYZE BUTTON CLICK ───────────────────────────────
analyzeBtn.addEventListener("click", async () => {

  // ── Step 1: Get API key ──────────────────────────────────
  const { geminiApiKey } = await chromeStorageGet(["geminiApiKey"]);
  if (!geminiApiKey) {
    showStatus("⚠ Paste and save your Gemini API key first.", "error");
    return;
  }

  // ── Step 2: Set loading state ────────────────────────────
  setLoading(true);
  showStatus("Reading page content...", "info");
  resultsDiv.style.display = "none";

  try {
    // ── Step 3: Get the active browser tab ──────────────────
    // chrome.tabs.query finds the currently open tab.
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // ── Step 4: Ask content.js for page text ────────────────
    // sendMessage sends a message to the content script running
    // on the current page. content.js listens and responds.
    const { text } = await sendMessageToTab(tab.id, { action: "getPageText" });

    if (!text || text.length < 100) {
      throw new Error("Not enough text found on this page. Try a news article or blog post.");
    }

    showStatus(`Analyzing ${text.length} characters... (2-5 sec)`, "info");

    // ── Step 5: Send text to background.js → Gemini API ─────
    // We can't call Gemini directly from popup.js due to CORS.
    // background.js (service worker) handles the API call.
    const response = await chrome.runtime.sendMessage({
      action: "analyze",
      text:   text,
      apiKey: geminiApiKey
    });

    if (!response.success) {
      throw new Error(response.error || "Gemini API call failed.");
    }

    const { highlights, summary, keyPoints } = response.data;

    // ── Step 6: Tell content.js to highlight sentences ───────
    await sendMessageToTab(tab.id, {
      action:    "highlightSentences",
      sentences: highlights
    });

    // ── Step 7: Render results in popup ─────────────────────
    renderResults(summary, keyPoints, highlights);

    showStatus(`✓ Found ${highlights.length} key sentences!`, "success");
    setTimeout(() => hideStatus(), 3000);

  } catch (err) {
    console.error("SmartReader error:", err);
    showStatus(`Error: ${err.message}`, "error");
  } finally {
    setLoading(false);
  }
});

// ── CLEAR HIGHLIGHTS ─────────────────────────────────────────
clearBtn.addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  await sendMessageToTab(tab.id, { action: "clearHighlights" });
  resultsDiv.style.display = "none";
  showStatus("Highlights cleared.", "info");
  setTimeout(() => hideStatus(), 2000);
});

// ── RENDER RESULTS ───────────────────────────────────────────
function renderResults(summary, keyPoints, highlights) {
  // Summary tab
  summaryText.textContent = summary;

  // Key Points tab
  keyPtsList.innerHTML = "";
  (keyPoints || []).forEach((point, i) => {
    keyPtsList.innerHTML += `
      <div class="key-point">
        <div class="kp-num">${i + 1}</div>
        <div class="kp-text">${escapeHtml(point)}</div>
      </div>`;
  });

  // Highlights tab
  hlList.innerHTML = "";
  (highlights || []).forEach((sentence, i) => {
    const div = document.createElement("div");
    div.className = "highlight-item";
    div.innerHTML = `
      <div class="highlight-num">HIGHLIGHT ${i + 1}</div>
      ${escapeHtml(sentence)}`;
    // Click to scroll to that highlight on the page
    div.addEventListener("click", async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: (idx) => {
          const el = document.querySelector(`.smartreader-highlight[data-idx="${idx}"]`);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
        },
        args: [i]
      });
    });
    hlList.appendChild(div);
  });

  footerInfo.textContent = `Powered by Gemini 2.5 Flash Lite · ${highlights.length} highlights`;
  resultsDiv.style.display = "block";
}

// ── HELPERS ──────────────────────────────────────────────────

// Wrap chrome.tabs.sendMessage in a Promise (it's callback-based)
function sendMessageToTab(tabId, message) {
  return new Promise((resolve, reject) => {
    chrome.tabs.sendMessage(tabId, message, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve(response);
      }
    });
  });
}

// Wrap chrome.storage.local.get in a Promise
function chromeStorageGet(keys) {
  return new Promise((resolve) => chrome.storage.local.get(keys, resolve));
}

function setLoading(isLoading) {
  analyzeBtn.disabled = isLoading;
  analyzeBtn.classList.toggle("loading", isLoading);
  analyzeBtn.innerHTML = isLoading
    ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> Analyzing...`
    : `<svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg> Analyze This Page`;
}

function showStatus(msg, type) {
  statusMsg.textContent = msg;
  statusMsg.className   = `status ${type}`;
}
function hideStatus() {
  statusMsg.className = "status";
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
