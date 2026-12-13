/* Week 7: 18 Jan - 24 Jan 2027. AI engineering: LLM apps, RAG, agents, evals. */
var B = HUB.B;
HUB.W(7, {
  title: "AI engineering: RAG, agents and evals",
  theme: "Build LedgerAssist: an assistant that answers questions from documents, with citations, tests and guardrails.",
  outcomes: [
    "Call LLM APIs with structured output, tool use and streaming",
    "Build RAG: chunking, embeddings, pgvector, retrieval, citations",
    "Build a small agent with tools and a safe loop",
    "Write an evaluation set and score the system",
    "Add guardrails: input checks, output checks, cost and rate limits",
    "Solve 12 problems: graphs and backtracking"
  ],
  deliverable: "LedgerAssist v1: FastAPI service with a RAG endpoint over PayLedger docs, a 30-question eval set with scores, guardrails, cost logging, and a README with a diagram.",
  proof: ["Answers include source citations", "Eval score is in the README", "Prompt injection test is blocked", "Per-request cost is logged"]
}, [
  ["LLM APIs and prompting",
    B("LLM API basics", [
      "Messages, system prompt, temperature, max tokens, tokens and pricing",
      "Structured output: ask for JSON and validate with Pydantic; retry on bad JSON",
      "Streaming responses from FastAPI to a client"
    ], ["claudedocs", "promptdocs", "gemini", "openaidocs", "pydantic"]),
    B("DSA: graphs (web)", [
      "Number of Islands, Max Area of Island, Clone Graph",
      "Write BFS and DFS templates from the DSA page by heart"
    ], ["leetcode", "neet150", "visualgo"]),
    B("Build: LLM helper module", [
      "A small llm.py with one function to call the model, timeouts, retries and token counting",
      "Unit tests with the API mocked",
      "Read the key from an environment variable; never commit it"
    ], ["httpx", "pytest"]),
    B("Applications", [
      "Send 3 applications",
      "Add AI skills to your resume only for what you build this week"
    ], ["linkedinjobs", "naukri"])],
  ["Embeddings and RAG",
    B("RAG", [
      "Chunking with overlap, embeddings, vector similarity, top-k retrieval, reranking idea",
      "Add pgvector to Postgres in Docker; create a vector column and index",
      "Read the RAG paper abstract and the Lost in the Middle paper abstract"
    ], ["pgvector", "p_rag", "p_lost", "hflearn", "dlai"]),
    B("DSA: graphs (web)", [
      "Course Schedule, Pacific Atlantic Water Flow, Rotting Oranges",
      "Learn topological sort in one sentence"
    ], ["leetcode", "neet150"]),
    B("Index the documents", [
      "Load PayLedger docs, README and design notes; chunk, embed and store",
      "POST /ask: retrieve 4 chunks, send to the model, return the answer plus sources",
      "Program 60 (chunker) lives here"
    ], ["pgvector", "fastapi"]),
    B("Notes", [
      "Write rag.md: chunk size choice, what failed, what you changed",
      "Commit"
    ], [])],
  ["Agents and tools",
    B("Agents", [
      "Tool use: define two tools (get_account_balance, list_transactions) with JSON schemas",
      "ReAct idea: reason, act, observe; set a step limit and a timeout",
      "LangGraph basics; MCP: what a tool server is"
    ], ["p_react", "langgraph", "mcp", "mcpspec", "anthengg"]),
    B("DSA: graphs (web)", [
      "Surrounded Regions, Walls and Gates, Number of Connected Components",
      "Union-Find: read the idea"
    ], ["leetcode", "neet150"]),
    B("Build: read-only agent", [
      "The agent can call two read-only tools; no tool can move money",
      "Log every tool call with arguments and result",
      "Test it on 5 questions"
    ], ["langgraph", "fastapi"]),
    B("Revision", [
      "Explain an agent loop in your own words, aloud",
      "Commit"
    ], [])],
  ["Evals and guardrails",
    B("Evaluation", [
      "Write 30 questions with expected facts and sources; label which are tricky",
      "Score: answer correct, source correct, no made-up facts; try Ragas or your own script",
      "Change one thing (chunk size or prompt) and re-score"
    ], ["ragas", "dlai", "promptguide"]),
    B("DSA: backtracking (web)", [
      "Subsets, Combination Sum, Permutations",
      "Write the choose, explore, un-choose pattern"
    ], ["leetcode", "neet150"]),
    B("Guardrails and cost", [
      "Block prompt injection: instructions inside documents must not run",
      "Check output for secrets and account numbers; limit length",
      "Log tokens and estimated cost per request; add a daily budget stop"
    ], ["owaspllm", "nistai", "anthengg"]),
    B("Notes", [
      "Write evals.md: scores before and after changes",
      "Commit"
    ], [])],
  ["Ship LedgerAssist; design night",
    B("Production concerns for LLM apps", [
      "Caching answers in Redis, timeouts, fallbacks when the model is down",
      "Streaming vs not; logging prompts without personal data",
      "Add the service to docker compose and deploy it with PayLedger"
    ], ["redisdocs", "claudenotes", "geminilog"]),
    B("DSA: backtracking (web)", [
      "Word Search, Palindrome Partitioning, N-Queens: read the idea",
      "Redo Subsets from memory"
    ], ["leetcode", "neet150"]),
    B("System design 9, 10 and 11", [
      "AI chat product with RAG: ingestion, vector store, caching, cost, evals (45 minutes)",
      "Agent platform: queues, tool sandboxing, budgets, observability (45 minutes)",
      "Ride booking: geo search, matching, real-time updates (40 minutes)"
    ], ["sdprimer", "hellosd", "bytebyte", "uber", "excalidraw"]),
    B("Weekly check", [
      "Re-explain the RAG design aloud in 10 minutes",
      "Commit"
    ], [])],
  ["Certification and polish",
    B("Certification block", [
      "Pick one certification you have not finished (Gemini or Google Cloud, AWS Cloud Practitioner, AI-900, or another from the Certifications list)",
      "Study 3 hours using the provider's free path; do the practice questions",
      "Log your progress"
    ], ["gskills", "awscp", "ai900", "anthacad", "mslearn", "dlai"]),
    B("DSA practice", [
      "6 problems on graphs or backtracking not done yet",
      "Log every miss"
    ], ["neet150", "leetcode"]),
    B("Polish LedgerAssist", [
      "README: diagram, setup, example questions and answers, eval table, limits",
      "Add 10 tests; keep CI green",
      "Tag v1.0.0"
    ], ["mermaid", "pytest"]),
    B("Applications", [
      "Send 3 applications and 2 referral messages",
      "Update the tracker"
    ], ["linkedinjobs", "wellfound"])],
  ["Review and mock",
    B("Certification block 2", [
      "Continue the certification path for 3 hours",
      "Take a full practice test and write the topics you missed"
    ], ["gskills", "awscp", "ai900", "anthacad"]),
    B("DSA review", [
      "Redo three problems",
      "Update the solutions log"
    ], ["leetcode"]),
    B("Mock interview 2", [
      "40 minutes DSA plus 30 minutes system design (pick a design from your list)",
      "Write what went wrong and what to practise"
    ], ["hellosd", "techhb"]),
    B("Week review and Week 8 plan", [
      "Tick what you finished; count applications",
      "Read the Week 8 outline",
      "Export your progress backup"
    ], [])]
]);
