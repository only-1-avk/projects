// ============================================================
// content.js — Content Script
// ============================================================
// This script is INJECTED into every webpage you visit.
// It can read and modify the page's DOM (HTML structure).
//
// Two jobs:
//   1. extractPageText()  → collect readable text from the page
//   2. highlightSentences() → wrap matched sentences in <mark> tags
//
// It CANNOT call external APIs directly (security restriction).
// That job belongs to background.js.
// ============================================================

// ── LISTEN FOR MESSAGES FROM popup.js ───────────────────────
// popup.js asks content.js for text, then sends highlights back.

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {

  // ── REQUEST: Give me the page text ────────────────────────
  if (request.action === "getPageText") {
    const text = extractPageText();
    sendResponse({ text });
  }

  // ── REQUEST: Highlight these sentences on the page ────────
  if (request.action === "highlightSentences") {
    clearHighlights();                      // Remove old highlights first
    highlightSentences(request.sentences);  // Apply new ones
    sendResponse({ done: true });
  }

  // ── REQUEST: Clear all highlights ─────────────────────────
  if (request.action === "clearHighlights") {
    clearHighlights();
    sendResponse({ done: true });
  }

  return true; // Keep message channel open for async
});

// ── FUNCTION: Extract clean readable text from the page ─────
//
// Strategy: Target the most content-rich elements.
// Avoid nav bars, footers, ads, scripts, and styles.
// Priority: <article> → <main> → <p> tags → fallback to body.
//
function extractPageText() {
  // Try to find the main article content first
  const articleEl = document.querySelector("article, main, [role='main']");
  const container = articleEl || document.body;

  // Collect all paragraph-like elements
  const elements = container.querySelectorAll(
    "p, h1, h2, h3, h4, li, blockquote, td"
  );

  const lines = [];
  elements.forEach(el => {
    const txt = el.innerText?.trim();
    // Filter: skip very short lines (nav items, labels, etc.)
    if (txt && txt.length > 40) {
      lines.push(txt);
    }
  });

  // Join all lines. Limit to 8000 chars for API efficiency.
  return lines.join(" ").slice(0, 8000);
}

// ── FUNCTION: Highlight sentences in the DOM ────────────────
//
// How it works:
//   For each sentence Gemini returns, we search every text node
//   in the page. If the text node contains the sentence, we
//   split the text and wrap the match in a <mark> element.
//
// Why walk text nodes instead of innerHTML replace?
//   Because innerHTML.replace() can break HTML tags mid-string.
//   Walking actual Text nodes is safe and precise.
//
function highlightSentences(sentences) {
  if (!sentences || sentences.length === 0) return;

  // Get all text nodes inside the main content area
  const container = document.querySelector("article, main, [role='main']") || document.body;
  const textNodes  = getTextNodes(container);

  sentences.forEach((sentence, idx) => {
    if (!sentence || sentence.length < 10) return;

    // Try to match a good chunk of the sentence (first 80 chars)
    // Exact full matches often fail due to whitespace differences
    const searchStr = sentence.slice(0, 80).trim();

    textNodes.forEach(node => {
      const content = node.nodeValue;
      const pos     = content.indexOf(searchStr);

      if (pos === -1) return; // Sentence not in this text node

      // ── DOM SURGERY ───────────────────────────────────────
      // We split the text node into 3 parts:
      //   [before text] [<mark>matched text</mark>] [after text]
      // Then replace the original node with these 3 nodes.

      const before = document.createTextNode(content.slice(0, pos));
      const mark   = document.createElement("mark");
      mark.className  = "smartreader-highlight";
      mark.dataset.idx = idx; // So we can remove them later
      mark.textContent = content.slice(pos, pos + searchStr.length);
      const after  = document.createTextNode(content.slice(pos + searchStr.length));

      const parent = node.parentNode;
      parent.insertBefore(before, node);
      parent.insertBefore(mark, node);
      parent.insertBefore(after, node);
      parent.removeChild(node); // Remove original unformatted node
    });
  });
}

// ── FUNCTION: Walk the DOM and collect all text nodes ───────
//
// A "text node" is a raw text chunk inside HTML — not the tags,
// just the words. E.g. <p>Hello world</p> has one text node: "Hello world".
// We use TreeWalker — the browser's built-in DOM traversal API.
//
function getTextNodes(root) {
  const nodes   = [];
  const walker  = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,      // Only text nodes (not element nodes)
    {
      acceptNode(node) {
        const parent = node.parentNode;
        const tag    = parent?.tagName?.toLowerCase();

        // Skip text inside scripts, styles, hidden elements
        if (["script","style","noscript","iframe","head"].includes(tag)) {
          return NodeFilter.FILTER_REJECT;
        }
        // Skip very short text (punctuation, spaces)
        if (node.nodeValue.trim().length < 10) {
          return NodeFilter.FILTER_SKIP;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );

  let node;
  while ((node = walker.nextNode())) {
    nodes.push(node);
  }
  return nodes;
}

// ── FUNCTION: Remove all highlights ─────────────────────────
// Finds every <mark class="smartreader-highlight"> and unwraps it.
// "unwrap" = replace the <mark> with its plain text content.

function clearHighlights() {
  document.querySelectorAll(".smartreader-highlight").forEach(mark => {
    const parent = mark.parentNode;
    // Replace <mark>text</mark> with just the text
    parent.replaceChild(document.createTextNode(mark.textContent), mark);
    // Merge adjacent text nodes (cleanup)
    parent.normalize();
  });
}
